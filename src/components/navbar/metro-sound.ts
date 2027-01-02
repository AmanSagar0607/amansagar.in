export const crossingSeconds = 13;
export const crossingInterval = 72;

/** Follow the animation clock, including when a visitor scrolls away mid-pass. */
export function metroSound() {
  let audio: HTMLAudioElement | undefined;
  let enabled = false;
  let blocked = false;
  let position = -1;

  function sync() {
    if (!enabled || position < 0 || position >= crossingSeconds || document.hidden) {
      audio?.pause();
      return;
    }
    if (blocked) return;
    audio ??= new Audio("/audio/delhi-metro.mp3");
    if (audio.paused || Math.abs(audio.currentTime - position) > 0.4) {
      audio.currentTime = position;
    }
    audio.volume = 0.19 * Math.sin(Math.PI * position / crossingSeconds);
    if (audio.paused) {
      void audio.play().catch((error) => {
        if (error.name !== "AbortError") blocked = true;
      });
    }
  }

  function preference() {
    try { enabled = localStorage.getItem("tap-sounds") === "on"; }
    catch { enabled = false; }
    blocked = false;
    sync();
  }
  function unlock() {
    if (!blocked) return;
    blocked = false;
    sync();
  }
  function pause() {
    position = -1;
    audio?.pause();
  }
  preference();
  window.addEventListener("tap-sounds-change", preference);
  window.addEventListener("storage", preference);
  window.addEventListener("pointerup", unlock);
  window.addEventListener("keydown", unlock);
  document.addEventListener("visibilitychange", pause);
  return {
    update(time: number) {
      position = time % crossingInterval;
      sync();
    },
    pause,
    dispose() {
      pause();
      window.removeEventListener("tap-sounds-change", preference);
      window.removeEventListener("storage", preference);
      window.removeEventListener("pointerup", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("visibilitychange", pause);
    },
  };
}
