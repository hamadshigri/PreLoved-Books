"use client";

import Link from "next/link";
import { FiArrowRight, FiHeart } from "react-icons/fi";
import BookGrid from "@/components/book-grid";
import { useSavedBooks } from "@/components/saved-books-provider";

export default function SavedBooksPage() {
  const {
    savedBooks,
    loadingSaved,
    savedLoadError,
    isSignedIn,
    hydrated,
    retrySavedBooks,
  } = useSavedBooks();

  return (
    <main
      id="main-content"
      className="mx-auto min-h-[65vh] w-full max-w-[1220px] px-4 py-10 sm:px-8 sm:py-14"
    >
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.13em] text-[#a84f35]">
            <FiHeart className="h-3.5 w-3.5" aria-hidden="true" /> Your reading list
          </span>
          <h1 className="mb-2 mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-[39px]">
            Saved books
          </h1>
          <p className="m-0 text-sm text-[#536258]">
            Keep the books you’re considering in one easy-to-find place.
          </p>
        </div>
        <Link
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start rounded-lg border border-[#ded8ce] bg-white px-4 text-sm font-semibold text-[#493a32] transition hover:border-[#d97757] hover:text-[#a84f35] sm:self-auto"
          href="/books"
        >
          Browse books <FiArrowRight aria-hidden="true" />
        </Link>
      </div>

      {!hydrated || (isSignedIn && loadingSaved) ? (
        <div className="grid min-h-64 place-items-center text-sm text-[#68746a]" role="status">
          Loading your saved books...
        </div>
      ) : !isSignedIn ? (
        <section className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-[#ded8ce] bg-[#fffaf6] px-6 py-12 text-center">
          <div className="max-w-md">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f9e9e2] text-[#b85235]">
              <FiHeart className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mb-2 mt-4 font-serif text-2xl font-semibold">
              Sign in to see your saved books
            </h2>
            <p className="mb-5 text-sm leading-6 text-[#68746a]">
              Save books while browsing and come back to them whenever you’re ready.
            </p>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#d97757] px-5 text-sm font-semibold text-white transition hover:bg-[#bd6144]"
              href="/login?returnTo=%2Fsaved-books"
            >
              Log in
            </Link>
          </div>
        </section>
      ) : savedLoadError ? (
        <section className="grid min-h-64 place-items-center rounded-2xl border border-[#ebcac5] bg-[#fff8f6] px-6 py-12 text-center">
          <div>
            <h2 className="font-serif text-xl font-semibold">We couldn’t load your saved books</h2>
            <p className="my-3 text-sm text-[#8d332a]" role="alert">{savedLoadError}</p>
            <button
              className="min-h-10 rounded-lg bg-[#d97757] px-4 text-sm font-semibold text-white hover:bg-[#bd6144]"
              type="button"
              onClick={retrySavedBooks}
            >
              Try again
            </button>
          </div>
        </section>
      ) : savedBooks.length ? (
        <BookGrid books={savedBooks} />
      ) : (
        <section className="grid min-h-72 place-items-center rounded-2xl border border-dashed border-[#ded8ce] bg-[#fffaf6] px-6 py-12 text-center">
          <div className="max-w-md">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#f9e9e2] text-[#b85235]">
              <FiHeart className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mb-2 mt-4 font-serif text-2xl font-semibold">
              Your saved shelf is empty
            </h2>
            <p className="mb-5 text-sm leading-6 text-[#68746a]">
              Tap the heart on a book that catches your eye and it’ll show up here.
            </p>
            <Link
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[#d97757] px-5 text-sm font-semibold text-white transition hover:bg-[#bd6144]"
              href="/books"
            >
              Find a book
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
