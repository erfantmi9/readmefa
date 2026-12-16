import type { Book } from "@/lib/books";
import Image from "next/image";
import { CoverArt } from "./CoverArt";

type Size = "sm" | "md" | "lg";

const sizes: Record<Size, { w: string }> = {
  sm: { w: "w-28" },
  md: { w: "w-44" },
  lg: { w: "w-64" },
};

/** Flat cover face: generative art + typeset title. */
export function CoverFace({ book, size = "md", priority = false }: { book: Book; size?: Size; priority?: boolean }) {
  if (book.cover) {
    return (
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[3px_8px_8px_3px] bg-surface-2" dir="ltr">
        <Image src={book.cover} alt={book.title} fill sizes={size === "lg" ? "256px" : size === "md" ? "208px" : "112px"} className="object-cover" priority={priority} />
        {/* binding: dark strip + crease highlight, so a flat scan still reads as a book */}
        <div className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
        <div className="absolute inset-y-0 left-[6%] w-px bg-white/30" />
        <div className="absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/15" />
      </div>
    );
  }
  return (
    <div className="@container relative aspect-[3/4] w-full overflow-hidden rounded-[3px_8px_8px_3px]" dir="ltr">
      <CoverArt slug={book.slug} color={book.color} className="absolute inset-0 h-full w-full" />
      {/* binding: dark strip + crease highlight */}
      <div className="absolute inset-y-0 left-0 w-[7%] bg-gradient-to-r from-black/35 via-black/10 to-transparent" />
      <div className="absolute inset-y-0 left-[6%] w-px bg-white/25" />
      <div className="relative flex h-full flex-col justify-end p-[9cqw] pl-[12cqw] text-white">
        <div className="font-black leading-[1.15] tracking-tight" style={{ fontFamily: "var(--font-mono)", fontSize: "8.6cqw" }}>
          {book.title}
        </div>
        {size !== "sm" && <div className="mt-[4cqw] uppercase tracking-[0.14em] opacity-75" style={{ fontSize: "4cqw" }}>{book.author}</div>}
      </div>
    </div>
  );
}

/** A physical-looking book: cover, page edge, and a soft floor shadow. Tilts on hover of a `.group` ancestor. */
export function Book3D({ book, size = "md", className = "", priority = false }: { book: Book; size?: Size; className?: string; priority?: boolean }) {
  return (
    <div className={`book3d ${/(^|\s)w-/.test(className) ? "" : sizes[size].w} ${className}`} style={{ ["--book" as string]: book.color }}>
      <div className="book3d-inner">
        <CoverFace book={book} size={size} priority={priority} />
        <div className="book3d-pages" />
        <div className="book3d-back" />
      </div>
      <div className="book3d-shadow" />
    </div>
  );
}

/** Kept for compatibility with older imports. */
export function BookCover({ book, large = false }: { book: Book; large?: boolean }) {
  return <Book3D book={book} size={large ? "lg" : "md"} />;
}
