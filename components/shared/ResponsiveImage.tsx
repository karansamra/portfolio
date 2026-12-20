import Picture, { type PictureProps } from "./Picture";
import { getImageSources } from "@/lib/images";

/**
 * Server component. Static export disables Next's image optimizer, so images are optimised at
 * build time instead: `npm run images` writes `name-640.avif|webp` / `name-1280.avif|webp` next
 * to each JPG/PNG in `public/`, and this component emits a `<picture>` using whichever variants
 * exist. SVGs, external URLs and not-yet-optimised files fall back to a plain `<img>`.
 */
export default function ResponsiveImage(props: Omit<PictureProps, "sources">) {
  return <Picture {...props} sources={getImageSources(props.src)} />;
}
