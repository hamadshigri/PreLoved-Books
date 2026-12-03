import Image from "next/image";
import Link from "next/link";
import { FiTag } from "react-icons/fi";
import SaveBookButton from "@/components/save-book-button";

const coverColors = [
  "bg-[#e8d4b8]",
  "bg-[#d8e1cf]",
  "bg-[#e9c6a6]",
  "bg-[#cbd8db]",
  "bg-[#ead7d1]",
  "bg-[#dfd6bd]",
];

export default function BookCard({ book, index = 0 }) {
  const image = Array.isArray(book.images) ? book.images.find(Boolean) : "";

  const bookUrl = "/books/" + (book.slug || book._id);

  return (
    <article className="min-w-0 bg-transparent transition duration-200 hover:-translate-y-1">
      <div className="relative">
        <Link
          className="block"
          href={bookUrl}
          aria-label={"View " + book.title}
        >
          <div
            className="relative grid h-[clamp(190px,22vw,285px)] place-items-center overflow-hidden bg-white"
          >
            {image ? (
              <div className="flex h-full w-full items-center justify-center">
                <Image
                  className="block object-contain object-center"
                  src={image}
                  alt={"Cover of " + book.title}
                  width={420}
                  height={560}
                  unoptimized
                  style={{
                    width: "auto",
                    height: "auto",
                    maxWidth: "78%",
                    maxHeight: "84%",
                    objectFit: "contain",
                    objectPosition: "center",
                  }}
                />
              </div>
            ) : (
              <div className={"flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_10%,#ffffff57,transparent_65%)] px-3 py-5 text-center text-[#344536] " + coverColors[index % coverColors.length]}>
                <span className="mb-4 h-0.5 w-7 bg-[#576e51a6]" />
                <span className="break-words font-serif text-xl font-semibold leading-tight">
                  {book.title}
                </span>
                <span className="mt-auto text-xs">{book.author}</span>
                <span className="mt-4 text-[8px] tracking-[.18em]">
                  PRELOVED BOOKS EDITION
                </span>
              </div>
            )}
            {book.status === "sold" && (
              <span className="absolute left-2 top-2 rounded-full bg-[#493a32]/90 px-2.5 py-1 text-[10px] font-bold text-white">
                Sold
              </span>
            )}
          </div>
        </Link>
        <div className="absolute right-2 top-2 z-10">
          <SaveBookButton book={book} />
        </div>
      </div>
      <div className="px-0.5 pt-3">
        <Link
          className="block truncate font-display text-lg font-semibold leading-tight text-[#252925] transition hover:text-[#438d3c]"
          href={bookUrl}
        >
          {book.title}
        </Link>
        <p className="my-1 mb-2 truncate text-[11px] text-[#777a73]">
          By {book.author}
        </p>
        <div className="flex flex-wrap items-center justify-between gap-1">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#333a33]">
            <FiTag className="h-3.5 w-3.5" aria-hidden="true" />
            Rs. {Number(book.price).toLocaleString("en-PK")}
          </span>
          <span className="inline-flex items-center gap-1.5 text-[10px] text-[#69756c]">
            <i className="h-1.5 w-1.5 rounded-full bg-[#77946d]" />
            {book.condition}
          </span>
        </div>
      </div>
    </article>
  );
}
