"""视频文件内嵌字幕轨：列出封装在容器里的字幕流，按需转成 WebVTT。

外挂字幕（同目录 .srt/.ass）走 `subtitles.py`：账本登记、直接读文件。内嵌字幕流只在
视频文件里，只有 ffprobe 列得出来、ffmpeg 拆得开；两条链在
`web_subtitle_tracks.subtitle_tracks` 合成播放器的一份轨道清单。

- **列流**（`EmbeddedSubtitles.streams`）：`ffprobe -select_streams s` 读一次文件头，
  按文件路径、修改时间与大小缓存。打开播放页就要一份清单，网盘上每次探测都是一趟
  网络往返，而同一个文件不会长出新的字幕流。
- **抽字幕**（`extract`）：ffmpeg 把一条文本字幕流写成 WebVTT。位图字幕（PGS/VobSub）
  浏览器没有对应的 text track，只列出来、标成不能播。
"""
from __future__ import annotations

import json
import os
import subprocess
import threading
import time
from collections import OrderedDict
from pathlib import Path

#: 一次探测最多等多久。ffprobe 只读文件头，网盘上实测一两秒。
PROBE_TIMEOUT = 20.0
#: 抽一条字幕流的时限：ffmpeg 解封装一路读过去，长片也就几秒。
EXTRACT_TIMEOUT = 60.0
#: 探测结果缓存多久。文件变了按指纹（mtime、大小）当场作废。
PROBE_TTL = 300.0

#: 文本字幕流：ffmpeg 能写成 WebVTT。
TEXT_CODECS = frozenset({"subrip", "ass", "ssa", "mov_text", "webvtt", "text"})
#: 位图字幕流：浏览器画不了。
GRAPHIC_CODECS = frozenset({"hdmv_pgs_subtitle", "dvd_subtitle", "dvb_subtitle", "xsub",
                            "dvb_teletext"})

#: 字幕流上的语言标签（ISO 639-2，三字母）→ 界面用的语言码。
STREAM_LANGUAGES = {
    "chi": "zh", "zho": "zh", "eng": "en", "jpn": "ja", "kor": "ko", "spa": "es",
    "fre": "fr", "fra": "fr", "ger": "de", "deu": "de", "ita": "it", "por": "pt",
    "rus": "ru", "tha": "th", "vie": "vi", "ind": "id", "may": "ms", "msa": "ms",
    "ara": "ar", "swe": "sv", "nor": "no", "dan": "da", "fin": "fi", "dut": "nl",
    "nld": "nl", "pol": "pl", "tur": "tr", "heb": "he", "hin": "hi", "ukr": "uk",
    "cze": "cs", "ces": "cs", "gre": "el", "ell": "el", "hun": "hu", "rum": "ro",
    "ron": "ro", "bul": "bg",
}


def language(code: str) -> str:
    """字幕流标签上的语言码 → 界面语言码；认不出或未标注（`und`）返回空串。"""
    value = str(code or "").strip().lower().replace("_", "-")
    if not value or value in {"und", "unknown"}:
        return ""
    head = value.split("-", 1)[0]
    if head in STREAM_LANGUAGES:
        return STREAM_LANGUAGES[head]
    if len(head) == 2 and head.isalpha():
        return value
    return ""


def probe(ffprobe: str, path: str | Path, timeout: float = PROBE_TIMEOUT) -> list[dict]:
    """视频文件里的字幕流，按文件内顺序。

    读不到、超时或 ffprobe 报错都抛异常，由调用方决定当作没有字幕流。
    """
    result = subprocess.run(
        [
            ffprobe, "-v", "error", "-select_streams", "s", "-show_entries",
            "stream=index,codec_name:stream_tags=language,title:stream_disposition=default,forced",
            "-of", "json", str(path),
        ],
        capture_output=True, timeout=timeout, check=False,
        creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
    )
    if result.returncode:
        raise OSError((result.stderr or b"").decode("utf-8", "replace")[-500:])
    payload = json.loads(result.stdout or b"{}")
    streams = []
    for stream in payload.get("streams") or []:
        tags = stream.get("tags") or {}
        disposition = stream.get("disposition") or {}
        codec = str(stream.get("codec_name") or "")
        streams.append({
            "stream": int(stream.get("index")),
            "codec": codec,
            "language": language(tags.get("language", "")),
            "title": str(tags.get("title") or "").strip(),
            "default": bool(disposition.get("default")),
            "forced": bool(disposition.get("forced")),
            # 不认识的 codec 也先算不能播：宁可少一条，不要菜单里点下去只得到 404。
            "text": codec in TEXT_CODECS,
        })
    return streams


class EmbeddedSubtitles:
    """内嵌字幕流的探测结果按视频路径与文件指纹缓存一小段时间。"""

    def __init__(self, *, ttl: float = PROBE_TTL, limit: int = 256, clock=time.monotonic):
        self.ttl, self.limit, self.clock = ttl, limit, clock
        self._rows: OrderedDict[str, tuple[float, tuple[int, int], list[dict]]] = OrderedDict()
        self._lock = threading.Lock()

    def streams(self, ffprobe: str, path: Path) -> list[dict]:
        try:
            stat = path.stat()
        except OSError:
            return []
        fingerprint = (stat.st_mtime_ns, stat.st_size)
        key = f"{ffprobe}|{path}"
        now = self.clock()
        with self._lock:
            hit = self._rows.get(key)
            if hit is not None and hit[1] == fingerprint and now - hit[0] < self.ttl:
                self._rows.move_to_end(key)
                return [dict(row) for row in hit[2]]
        try:
            rows = probe(ffprobe, path)
        except (OSError, ValueError, subprocess.TimeoutExpired):
            return []
        with self._lock:
            self._rows[key] = (now, fingerprint, rows)
            self._rows.move_to_end(key)
            while len(self._rows) > self.limit:
                self._rows.popitem(last=False)
        return [dict(row) for row in rows]


def extract(ffmpeg: str, path: str | Path, stream: int, timeout: float = EXTRACT_TIMEOUT) -> str:
    """一条内嵌字幕流 → WebVTT 文本。

    抽不出来（流不在、ffmpeg 报错、输出不是 WebVTT）一律抛异常，由路由换成 404。
    """
    result = subprocess.run(
        [
            ffmpeg, "-v", "error", "-nostdin", "-i", str(path), "-map", f"0:{stream}",
            "-f", "webvtt", "-",
        ],
        capture_output=True, timeout=timeout, check=False,
        creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
    )
    if result.returncode:
        raise OSError((result.stderr or b"").decode("utf-8", "replace")[-500:])
    text = (result.stdout or b"").decode("utf-8", "replace")
    if not text.lstrip("\ufeff \r\n").startswith("WEBVTT"):
        raise ValueError("not a WebVTT output")
    return text
