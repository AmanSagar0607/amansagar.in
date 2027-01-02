const queue: (() => void)[] = [];
let waiting = false;

function next() {
  if (waiting || !queue.length) return;
  waiting = true;
  const run = () => {
    waiting = false;
    queue.shift()?.();
    next();
  };
  // Safari has no idle callback.
  if ("requestIdleCallback" in window) requestIdleCallback(run, { timeout: 2000 });
  else setTimeout(run, 60);
}

/** Runs jobs one at a time in the page's spare moments, so clicks get through between them. Returns a way to cancel. */
export function whenIdle(job: () => void) {
  queue.push(job);
  next();
  return () => {
    const at = queue.indexOf(job);
    if (at >= 0) queue.splice(at, 1);
  };
}
