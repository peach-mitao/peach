"""FlareSolverr 兼容取页协议；不传 Peach 的 Cookie、请求头或代理。"""
from __future__ import annotations

import json
import time
from urllib.parse import urlsplit

import httpx

from .http import HttpRequest, HttpResponse, _bounded_body, _download_chunks
from .coded_text import Said


class SolverUnavailable(httpx.TransportError):
    """服务不可达、响应不符合协议或不能完成请求。"""


class SolverChallengeUnsolved(RuntimeError):
    """兼容服务明确报告验证超时。"""


def valid_endpoint(url: str) -> bool:
    """接受明确的 HTTP(S) 端点，不允许地址内携带凭据或查询参数。"""
    try:
        parts = urlsplit(url)
        return (parts.scheme in {"http", "https"} and bool(parts.hostname)
                and parts.port != 0 and parts.username is None and parts.password is None
                and not parts.query and not parts.fragment and not any(c.isspace() for c in url))
    except ValueError:
        return False


class SolverTransport:
    """向用户配置的完整 API 地址发送 GET 取页请求。"""

    def __init__(self, endpoint: str) -> None:
        if not valid_endpoint(endpoint):
            raise ValueError("Invalid solver endpoint")
        self.endpoint = endpoint

    def __call__(self, request: HttpRequest, timeout: float, max_bytes: int) -> HttpResponse:
        from .processing_traffic import download_route, unobserved
        parts = urlsplit(request.url)
        if request.method != "GET" or parts.scheme != "https" or parts.username is not None or parts.password is not None:
            raise SolverUnavailable("Solver only supports GET")
        unobserved(Said('labels.scrapingAccess.solverTraffic'))
        # JSON 里的 HTML 可能因转义膨胀；有界读取也覆盖不可信服务返回的 Cookie 和其他字段。
        limit = max_bytes * 6 + 256 * 1024
        try:
            payload = {"cmd": "request.get", "url": request.url, "maxTimeout": max(1, int(timeout * 1000))}
            # 这是站点年龄确认按钮设置的固定标记，不是用户保存的 Cookie 或登录凭据。
            if (urlsplit(request.url).hostname or "").lower() in {"fc2ppv-db.com", "www.fc2ppv-db.com"}:
                payload["cookies"] = [{"name": "age-verified", "value": "true"}]
            deadline = time.monotonic() + timeout
            with download_route(False), httpx.Client(trust_env=False, follow_redirects=False, timeout=timeout) as client:
                with client.stream("POST", self.endpoint, json=payload) as res:
                    status_code = res.status_code
                    raw = _bounded_body(self._chunks(res, deadline), limit)
            if len(raw) > limit:
                raise SolverUnavailable("Solver response is too large")
            data = json.loads(raw)
            return self._response(data, status_code, max_bytes)
        except (ValueError, KeyError, TypeError, httpx.HTTPError) as exc:
            if isinstance(exc, SolverUnavailable):
                raise
            raise SolverUnavailable("Solver service failed") from None

    @staticmethod
    def _chunks(response, deadline):
        from .processing_control import checkpoint
        for chunk in _download_chunks(response):
            checkpoint('network')
            if time.monotonic() >= deadline:
                raise SolverUnavailable("Solver request timed out")
            yield chunk

    @staticmethod
    def _response(data, status_code, max_bytes):
        if not isinstance(data, dict):
            raise SolverUnavailable("Invalid solver response")
        if (data.get("status") == "error" and isinstance(data.get("message"), str)
                and "error solving the challenge. timeout after" in data["message"].lower()):
            raise SolverChallengeUnsolved("Solver challenge timed out")
        if data.get("status") != "ok" or status_code != 200:
            raise SolverUnavailable("Solver service failed")
        solution = data["solution"]
        status, final_url, body = solution["status"], solution["url"], solution["response"]
        if (not isinstance(status, int) or isinstance(status, bool) or not 100 <= status <= 599
                or not isinstance(final_url, str) or not isinstance(body, str)):
            raise SolverUnavailable("Invalid solver response")
        final = urlsplit(final_url)
        if final.scheme != "https" or not final.hostname or final.username is not None or final.password is not None:
            raise SolverUnavailable("Invalid solver final URL")
        headers = {"content-type": "text/html; charset=utf-8"}
        supplied_headers = solution.get("headers") or {}
        if not isinstance(supplied_headers, dict):
            raise SolverUnavailable("Invalid solver headers")
        for key, value in supplied_headers.items():
            if key.lower() == "retry-after" and isinstance(value, str):
                headers["retry-after"] = value
        return HttpResponse(status, headers, body.encode("utf-8")[:max_bytes + 1], final_url)
