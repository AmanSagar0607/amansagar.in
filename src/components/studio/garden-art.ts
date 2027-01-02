type Paint = (context: CanvasRenderingContext2D) => void;

/** Stems are drawn live. Keep the recipes for the cached layers so they can be
 * repainted if the browser discards their backing stores while the tab is idle. */
export function gardenArt(redraw: () => void) {
  const layers: (() => void)[] = [];
  const events = new AbortController();

  function sprite(width: number, height: number, paint: Paint) {
    const image = document.createElement("canvas");
    image.width = width;
    image.height = height;
    const context = image.getContext("2d")!;
    function render() {
      context.save();
      context.clearRect(0, 0, width, height);
      paint(context);
      context.restore();
    }
    function restore() {
      render();
      redraw();
    }
    render();
    image.addEventListener("contextrestored", restore, { signal: events.signal });
    layers.push(render);
    return image;
  }

  function resume() {
    if (document.hidden) return;
    layers.forEach(render => render());
    redraw();
  }
  document.addEventListener("visibilitychange", resume);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) resume();
  }, { signal: events.signal });
  return {
    sprite,
    dispose() {
      document.removeEventListener("visibilitychange", resume);
      events.abort();
    },
  };
}

export type GardenSprite = ReturnType<typeof gardenArt>["sprite"];
