import Image from "next/image";
import SectionHeading from "@/components/SectionHeading";
import { GALLERY } from "@/lib/photos";

export default function Gallery() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
      <SectionHeading
        eyebrow="Gallery"
        title="Neighbours who showed up"
        description="Cleanups, tree drives, flood rescues and water for rickshaw pullers in the heat. Real moments of community service from across Bangladesh."
      />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {GALLERY.map((photo) => (
          <figure key={photo.src} className="group overflow-hidden rounded-2xl border bg-card shadow-sm">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>
            <figcaption className="p-4">
              <p className="font-medium">{photo.caption}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Photo:{" "}
                <a href={photo.source} target="_blank" rel="noreferrer" className="underline-offset-2 hover:underline">
                  {photo.author}
                </a>
                , {photo.license}
              </p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
