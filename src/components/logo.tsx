import Image from "next/image";

/**
 * The Dekavion logo (public/brand/dekavion-logo.png, made from the master in
 * assets/brand/). It always sits beside the word "Dekavion", so the image is
 * decorative (empty alt) and screen readers hear the name once.
 * Size it by height, e.g. className="h-8 w-auto".
 */
export const logoSize = { width: 720, height: 431 };

export function Logo({ className, priority = false }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/brand/dekavion-logo.png"
      alt=""
      width={logoSize.width}
      height={logoSize.height}
      sizes="80px"
      priority={priority}
      className={className}
    />
  );
}
