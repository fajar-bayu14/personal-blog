import type { Media } from "@/types/api";

export function FeaturedImage({
  media,
  priority = false,
  className = "",
}: {
  media: Media;
  priority?: boolean;
  className?: string;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={media.url_path}
      alt={media.alt_text || media.original_name}
      width={media.width || 1200}
      height={media.height || 675}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      className={`aspect-video w-full object-cover ${className}`.trim()}
    />
  );
}
