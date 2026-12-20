import { cn } from "@/lib/utils";
import type { ImageSources } from "@/lib/images";

export interface PictureProps {
  src: string;
  alt: string;
  /** Intrinsic dimensions — lets the browser reserve space before the image loads (no layout shift). */
  width: number;
  height: number;
  /** Pre-computed AVIF/WebP `srcset`s (see `getImageSources`). */
  sources?: ImageSources;
  sizes?: string;
  /** Above-the-fold image (LCP): eager loading + high fetch priority. */
  priority?: boolean;
  className?: string;
}

/** Presentational `<picture>`: safe to render from both server and client components. */
export default function Picture({ src, alt, width, height, sources, sizes = "100vw", priority = false, className }: PictureProps) {
  return (
    <picture>
      {sources?.avif && <source type="image/avif" srcSet={sources.avif} sizes={sizes} />}
      {sources?.webp && <source type="image/webp" srcSet={sources.webp} sizes={sizes} />}
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        {...(priority ? { fetchPriority: "high" as const } : {})}
        className={cn("h-auto max-w-full", className)}
      />
    </picture>
  );
}
