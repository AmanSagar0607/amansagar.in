// Adapted from Opensource UI Arc Bands. See opensourceui.LICENSE.
export function ArcBandsBackground() {
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#fffcf7] dark:bg-[#101318]">
    <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#fff8f0] dark:to-[#171b24]" />
    <div className="absolute -bottom-[28%] left-1/2 h-[92%] w-[150%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_120%_88%_at_50%_100%,rgba(56,189,248,0.52)_0%,rgba(45,212,191,0.44)_18%,rgba(245,158,11,0.38)_40%,rgba(244,63,94,0.30)_62%,transparent_82%)]" />
    <div className="absolute -bottom-[22%] left-1/2 h-[78%] w-[128%] -translate-x-1/2 rounded-[100%] blur-2xl bg-[radial-gradient(ellipse_at_bottom,rgba(56,189,248,0.28),rgba(45,212,191,0.24)_22%,rgba(251,191,36,0.20)_46%,transparent_86%)]" />
    <div className="absolute inset-0 opacity-[0.03] bg-[radial-gradient(circle,#888_1px,transparent_1px)] bg-size-[4px_4px]" />
  </div>;
}
