/** Sound-wave bars, struck through when the sound is off. */
export function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 10.5v3M8 7.5v9M12 4.5v15M16 7.5v9M20 10.5v3" opacity={on ? 1 : 0.5} />
      {!on && <path d="M4 4l16 16" />}
    </svg>
  );
}
