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
      <div className="mt-12 grid auto-rows-[16rem] gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {GALLERY.map((photo, i) => (
          <figure
            key={photo.src}
            className={`group relative overflow-hidden rounded-2xl bg-muted ${i === 0 ? "sm:col-span-2 sm:row-span-2" : ""}`}
          >
            <Image
              src={photo.src}
              alt={photo.alt}
              fill
              sizes={i === 0 ? "(min-width: 1024px) 66vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"}
              className="object-cover transition duration-700 group-hover:scale-105"
            />
            <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-4 pt-12 text-white">
              <p className={i === 0 ? "font-heading text-2xl font-semibold" : "font-medium"}>{photo.caption}</p>
              <p className="mt-1 text-xs text-white/75">
                Photo:{" "}
                <a href={photo.source} target="_blank" rel="noreferrer" className="relative underline-offset-2 hover:underline">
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
