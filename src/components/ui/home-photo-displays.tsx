// Adapted from OpenSourceUI's Polaroid Image and Film Strip. See opensourceui.LICENSE.
import Image from "next/image";
import type { DisplayPhoto, PhotoGallery } from "@/lib/photo-gallery";

function PolaroidImage({ photo }: { photo: DisplayPhoto }) {
  return (
    <figure id="polaroid" className="mx-auto w-44 -rotate-3 scroll-mt-24 bg-white p-2 pb-3 text-neutral-800 shadow-lg motion-safe:transition-transform hover:rotate-0">
      <a href={photo.url} target="_blank" rel="noreferrer" aria-label="Open Polaroid photo" className="relative block aspect-square overflow-hidden bg-neutral-200">
        <Image src={photo.url} alt={photo.alt} fill sizes="176px" className="object-cover" />
      </a>
      <figcaption className="min-h-5 pt-2 text-center text-xs [overflow-wrap:anywhere]">{photo.alt}</figcaption>
    </figure>
  );
}

function FilmStrip({ label, frames }: NonNullable<PhotoGallery["filmStrip"]>) {
  return (
    <figure id="film-strip" className="min-w-0 scroll-mt-24 font-mono">
      <figcaption className="mb-2 text-center text-xs tracking-widest text-muted-foreground uppercase [overflow-wrap:anywhere]">{label || "Film Strip"}</figcaption>
      <div className="rounded-md bg-neutral-900 px-2 py-1.5 shadow-lg">
        <div aria-hidden="true" className="h-2 bg-[repeating-linear-gradient(to_right,transparent_0_5px,#737373_5px_12px,transparent_12px_20px)]" />
        <ol aria-label="Film Strip frames" className="my-1.5 flex snap-x gap-1 overflow-x-auto">
          {frames.map((frame, index) => (
            <li key={frame.id} className="shrink-0 snap-start">
              <a href={frame.url} target="_blank" rel="noreferrer" aria-label={frame.alt || `Open frame ${index + 1}`} className="relative block h-24 w-20 overflow-hidden border-2 border-neutral-700 focus-visible:outline-offset-[-3px]">
                <Image src={frame.url} alt={frame.alt} fill sizes="80px" className="object-cover" />
                <span aria-hidden="true" className="absolute bottom-0.5 left-0.5 bg-black/70 px-1 text-[9px] text-white">{String(index + 1).padStart(2, "0")}</span>
              </a>
            </li>
          ))}
        </ol>
        <div aria-hidden="true" className="h-2 bg-[repeating-linear-gradient(to_right,transparent_0_5px,#737373_5px_12px,transparent_12px_20px)]" />
      </div>
    </figure>
  );
}

export function HomePhotoDisplays({ gallery }: { gallery?: PhotoGallery }) {
  const polaroid = gallery?.showPolaroid === false ? undefined : gallery?.polaroid;
  const filmStrip = gallery?.showFilmStrip !== false && gallery?.filmStrip?.frames.length ? gallery.filmStrip : undefined;
  if (!polaroid && !filmStrip) return null;

  return (
    <section aria-label="Shared photos" className={`page-section grid items-center gap-8 py-5 ${polaroid && filmStrip ? "sm:grid-cols-[auto_minmax(0,1fr)]" : ""}`}>
      {polaroid && <PolaroidImage photo={polaroid} />}
      {filmStrip && <FilmStrip {...filmStrip} />}
    </section>
  );
}
