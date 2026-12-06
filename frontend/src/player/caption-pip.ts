import { t } from '../i18n';
import captionCss from './subtitles.css?inline';

type CaptureVideo = HTMLVideoElement & { captureStream?: () => MediaStream };
type PipApi = { requestWindow(options: { width: number; height: number }): Promise<Window> };
const sessions = new WeakMap<HTMLVideoElement, Window>();

export function captionPipWindow(video: HTMLVideoElement) { return sessions.get(video) }

export function captionPipAvailable(video: CaptureVideo) {
  const api = (window as Window & { documentPictureInPicture?: PipApi }).documentPictureInPicture;
  return typeof video.captureStream === 'function' && [...video.textTracks].some(track =>
    track.mode === 'showing' && ['subtitles', 'captions'].includes(track.kind)) ? api : undefined;
}

/** 原播放器负责解码、声音和字幕时间轴，小窗只显示同一条视频流与当前字幕。 */
export async function openCaptionPip(video: CaptureVideo, api: PipApi) {
  const root = video.closest<HTMLElement>('.video-js');
  const captions = root?.querySelector<HTMLElement>('.vjs-peach-captions');
  if (!root || !captions || !video.captureStream) throw new DOMException('Caption layer unavailable', 'NotSupportedError');
  const stream = video.captureStream();
  let popup: Window | undefined;
  let observer: MutationObserver | undefined;
  const listeners = new AbortController();
  const close = () => {
    listeners.abort();
    observer?.disconnect();
    stream.getTracks().forEach(track => track.stop());
    if (popup && sessions.get(video) === popup) {
      sessions.delete(video);
      video.dispatchEvent(new Event('peachcaptionpipchange'));
    }
  };
  try {
    if (!stream.getVideoTracks().length) throw new DOMException('Video stream unavailable', 'NotSupportedError');
    popup = await api.requestWindow({ width: 480, height: Math.round(480 * video.videoHeight / video.videoWidth) });
    popup.addEventListener('pagehide', close, { once: true });
    if (!video.isConnected) throw new DOMException('Player closed', 'InvalidStateError');
    const doc = popup.document;
    doc.title = document.title;
    doc.documentElement.lang = document.documentElement.lang;
    const style = doc.createElement('style');
    style.textContent = captionCss + `
      body { margin: 0; background: black; --peach-player-h: 100vh }
      video { display: block; width: 100vw; height: 100vh; object-fit: contain }
      .vjs-peach-captions { bottom: 5% }
      button { position: absolute; left: 8px; top: 8px; opacity: 0 }
      body:hover button, button:focus-visible { opacity: 1 }
    `;
    doc.head.append(style);
    const view = doc.createElement('video');
    view.muted = true;
    view.playsInline = true;
    view.srcObject = stream;
    const button = doc.createElement('button');
    button.type = 'button';
    const syncPlay = () => { button.textContent = t(video.paused ? 'catalog:shared.play' : 'catalog:shared.pause') };
    button.onclick = () => { if (video.paused) void video.play().catch(syncPlay); else video.pause() };
    for (const event of ['play', 'pause']) video.addEventListener(event, syncPlay, { signal: listeners.signal });
    syncPlay();
    const layer = doc.createElement('div');
    const syncCaptions = () => {
      layer.replaceChildren(doc.importNode(captions, true));
      for (const name of root.style) {
        if (name.startsWith('--peach-caption-')) layer.style.setProperty(name, root.style.getPropertyValue(name));
      }
    };
    observer = new MutationObserver(syncCaptions);
    observer.observe(captions, { attributes: true, childList: true, subtree: true });
    observer.observe(root, { attributes: true, attributeFilter: ['style'] });
    syncCaptions();
    doc.body.append(view, layer, button);
    await view.play();
    if (popup.closed || !video.isConnected) throw new DOMException('Player closed', 'InvalidStateError');
    sessions.set(video, popup);
    video.dispatchEvent(new Event('peachcaptionpipchange', { bubbles: true }));
  } catch (error) {
    popup?.close();
    close();
    throw error;
  }
}
