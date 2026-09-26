import Image from "next/image";
import { Package } from "lucide-react";
import { cn } from "@/lib/utils";

/** URL of an item's photo; the version makes browsers fetch a replaced photo. */
export function itemImageUrl(itemId: number, version: string) {
  return `/admin/item-image/${itemId}?v=${encodeURIComponent(version)}`;
}

/**
 * An item's photo, or a quiet placeholder. `size` is the rendered width in
 * pixels. Photos are private (signed-in only), so they skip Next's image
 * optimiser, which fetches images without the visitor's cookies.
 */
export function ItemPhoto({
  itemId,
  version,
  name,
  size,
  className,
}: {
  itemId: number;
  version: string | null;
  name: string;
  size: number;
  className?: string;
}) {
  return (
    <span className={cn("relative block shrink-0 overflow-hidden rounded-md bg-cream", className)} style={{ width: size, height: size }}>
      {version ? (
        <Image src={itemImageUrl(itemId, version)} alt={name} fill unoptimized sizes={`${size}px`} className="object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-line-strong" aria-hidden>
          <Package style={{ width: size * 0.42, height: size * 0.42 }} strokeWidth={1.25} />
        </span>
      )}
    </span>
  );
}
