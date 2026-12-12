import { cn } from "@/lib/utils";

/**
 * Logo-only hero / card image, shown at its natural size and never enlarged.
 * Source logos are small (about 100 to 500px wide), so `fill` + `object-contain`
 * stretched them across wide panels and made them blurry. A plain `<img>` keeps
 * the intrinsic size and only scales down when the box is smaller.
 */
export function StartupLogo({
  src,
  className,
  imgClassName,
  priority = false,
}: {
  src: string;
  /** Box padding / positioning. */
  className?: string;
  imgClassName?: string;
  priority?: boolean;
}) {
  return (
    <span
      className={cn(
        "absolute inset-0 flex items-center justify-center",
        className,
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- intrinsic size on purpose */}
      <img
        src={src}
        alt=""
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className={cn("h-auto max-h-full w-auto max-w-full", imgClassName)}
      />
    </span>
  );
}
