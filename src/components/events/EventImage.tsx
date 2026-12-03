import Image from "next/image";
import { TYPE_META } from "@/lib/event-types";
import type { EventType } from "@/lib/types";
import { cn } from "@/lib/utils";

function localPath(src: string) {
  try {
    const { pathname } = new URL(src);
    return pathname.startsWith("/photos/") || pathname.startsWith("/covers/") ? pathname : src;
  } catch {
    return src;
  }
}

type Props = {
  src: string;
  alt: string;
  type: EventType;
  className?: string;
  sizes?: string;
  priority?: boolean;
};

export default function EventImage({ src, alt, type, className, sizes = "(min-width: 1024px) 33vw, 100vw", priority }: Props) {
  const resolved = localPath(src || TYPE_META[type].cover);
  return (
    <div className={cn("relative overflow-hidden bg-muted", className)}>
      <Image
        src={resolved}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={resolved.endsWith(".svg")}
        className="object-cover"
      />
    </div>
  );
}
