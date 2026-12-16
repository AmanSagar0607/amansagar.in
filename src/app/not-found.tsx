import Link from "next/link";
import { ArrowUpRight, Home } from "@/components/icons";

const blades = Array.from({ length: 27 }, (_, index) => ({
  height: 13 + (index * 29) % 47,
  angle: (index * 17) % 37 - 18,
}));

export default function NotFound() {
  return (
    <main className="page-shell px-4 sm:px-6">
      <section className="mx-auto grid min-h-[60svh] max-w-xl content-center gap-7 py-14 sm:py-20">
        <div aria-hidden="true" className="relative isolate overflow-hidden rounded-xl border border-emerald-900/10 bg-emerald-50 px-5 pt-8 dark:border-emerald-200/15 dark:bg-emerald-950">
          <span className="block text-center font-mono text-[clamp(4rem,15vw,8rem)] leading-none tracking-tighter text-emerald-950 dark:text-emerald-100">404</span>
          <div className="mx-auto mt-3 flex h-16 max-w-sm items-end justify-between overflow-hidden px-2">
            {blades.map(({ height, angle }, index) => (
              <span
                key={index}
                className="w-1 origin-bottom shrink-0 rounded-t-full bg-emerald-700/70 dark:bg-emerald-300/65"
                style={{ height, transform: "rotate(" + angle + "deg)" }}
              />
            ))}
          </div>
        </div>

        <div className="space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">A little off the path</h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            This page is missing or has moved. Take a breather, then pick up somewhere familiar.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link href="/" className="inline-flex min-h-11 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
            <Home aria-hidden="true" className="size-4" />
            Back home
          </Link>
          <Link href="/writing" className="inline-flex min-h-11 items-center gap-2 rounded-md border px-4 text-sm font-medium hover:bg-muted">
            Read the blog <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
