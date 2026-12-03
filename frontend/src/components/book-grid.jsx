import BookCard from "@/components/book-card";

export default function BookGrid({ books, columns = 6 }) {
  if (!books.length)
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#d9d9cc] bg-[#fffefa] px-6 py-12 text-center">
        <span
          className="grid h-11 w-11 place-items-center rounded-full bg-[#e7eee5] text-2xl text-[#245d3d]"
          aria-hidden="true"
        >
          ⌕
        </span>
        <h3 className="mb-1 mt-4 font-serif text-xl font-semibold">
          No books found yet
        </h3>
        <p className="mb-0 max-w-sm text-sm text-[#777c73]">
          Try changing your search, or check back soon for new listings.
        </p>
      </div>
    );
  return (
    <div
      className={
        columns === 4
          ? "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
          : "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6"
      }
    >
      {books.map((book, index) => (
        <BookCard key={book._id} book={book} index={index} />
      ))}
    </div>
  );
}
