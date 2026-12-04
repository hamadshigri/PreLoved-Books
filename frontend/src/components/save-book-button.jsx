"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { FiHeart } from "react-icons/fi";
import { useSavedBooks } from "@/components/saved-books-provider";

export default function SaveBookButton({ book, showLabel = false }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isSignedIn, isSaved, loadingSaved, busyBookIds, toggleSavedBook } =
    useSavedBooks();
  const [error, setError] = useState("");
  const saved = isSaved(book._id);
  const busy = busyBookIds.includes(book._id);

  async function handleClick() {
    setError("");
    if (!isSignedIn) {
      router.push(
        "/login?returnTo=" + encodeURIComponent(pathname || "/books"),
      );
      return;
    }

    try {
      await toggleSavedBook(book);
    } catch (requestError) {
      setError(requestError.message || "Could not update saved books.");
    }
  }

  return (
    <span className="relative inline-flex">
      <button
        className={
          "inline-flex min-h-10 items-center cursor-pointer justify-center gap-2 rounded-full border border-[#e7e1d8] bg-white text-[#493a32] shadow-sm transition hover:border-[#d97757] hover:text-[#b85235] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d97757] disabled:cursor-wait disabled:opacity-60 " +
          (showLabel ? "px-4 text-sm font-semibold" : "h-10 w-10")
        }
        type="button"
        onClick={handleClick}
        disabled={busy || (isSignedIn && loadingSaved)}
        aria-label={
          isSignedIn
            ? saved
              ? "Remove from saved books"
              : "Save book for later"
            : "Sign in to save this book"
        }
        aria-pressed={saved}
        title={error || (saved ? "Remove from saved books" : "Save for later")}
      >
        <FiHeart
          className="h-4 w-4"
          fill={saved ? "currentColor" : "none"}
          aria-hidden="true"
        />
        {showLabel && (busy ? "Saving..." : saved ? "Saved" : "Save for later")}
      </button>
      {error && (
        <span
          className="absolute right-0 top-[calc(100%+6px)] z-20 w-52 rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-2 text-xs text-[#8d332a] shadow-sm"
          role="alert"
        >
          {error}
        </span>
      )}
    </span>
  );
}
