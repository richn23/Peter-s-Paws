import { catFaceSvg } from "@/components/map/cat-face";
import { coatInfo, type Cat } from "@/lib/cats";

const softBackground: Record<string, string> = {
  ginger: "#FBE6D3",
  black: "#E6E8EA",
  white: "#EEF1EC",
  "black-white": "#EEF1EC",
  "ginger-white": "#FBE6D3",
  grey: "#ECEFF1",
  tabby: "#F1E7DB",
  cream: "#F7EEDF",
};

type Props = {
  cat: Pick<Cat, "coat" | "pattern" | "photo_url" | "status">;
  size: number;
  /** Show a red or amber ring for an injured or missing cat. */
  ring?: boolean;
  className?: string;
};

// The cat's photo in a circle, or a drawn face in its coat colour.
export function CatFace({ cat, size, ring = false, className = "" }: Props) {
  const border =
    ring && cat.status === "injured"
      ? "3px solid #B3261E"
      : ring && cat.status === "missing"
        ? "3px solid #8A5A00"
        : undefined;

  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        border,
        background: softBackground[coatInfo(cat.coat).value] ?? "#F1EDE4",
      }}
    >
      {cat.photo_url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={cat.photo_url} alt="" className="size-full object-cover" />
      ) : (
        <span
          className="flex"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: catFaceSvg(coatInfo(cat.coat).value, Math.round(size * 0.71), cat.pattern) }}
        />
      )}
    </span>
  );
}
