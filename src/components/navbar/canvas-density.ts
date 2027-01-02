// Browser zoom changes the device ratio, pinch zoom changes the visual viewport.
// Bound the pixel buffer by its actual area so small high-DPI displays stay sharp.
export function canvasDensity(width: number, height: number) {
  const scale = (window.devicePixelRatio || 1) * Math.max(1, window.visualViewport?.scale ?? 1);
  return Math.min(scale, 8192 / Math.max(width, height), Math.sqrt(5_000_000 / (width * height)));
}

export function watchZoom(resize: () => void) {
  let query: MediaQueryList;
  function listen() {
    query = window.matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    query.addEventListener("change", changed, { once: true });
  }
  function changed() {
    listen();
    resize();
  }
  listen();
  window.visualViewport?.addEventListener("resize", resize);
  return () => {
    query.removeEventListener("change", changed);
    window.visualViewport?.removeEventListener("resize", resize);
  };
}
