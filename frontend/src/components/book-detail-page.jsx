"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  getAvailableBooks,
  getBookById,
  getBookSellerContact,
  getSessionTokenSnapshot,
  submitBookReport,
  subscribeToSession,
} from "@/services/api";
import {
  FiArrowLeft,
  FiBookOpen,
  FiHome,
  FiLogIn,
  FiPhone,
  FiFlag,
  FiSearch,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import BookCard from "@/components/book-card";
import SaveBookButton from "@/components/save-book-button";

export default function BookDetailPage({ id }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const token = useSyncExternalStore(subscribeToSession, getSessionTokenSnapshot, () => "");
  const [sellerContact, setSellerContact] = useState(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactRevealed, setContactRevealed] = useState(false);
  const [contactError, setContactError] = useState("");
  const [relatedBooks, setRelatedBooks] = useState([]);
  const [relatedBooksLoading, setRelatedBooksLoading] = useState(true);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState("already-sold");
  const [reportDetails, setReportDetails] = useState("");
  const [reportBusy, setReportBusy] = useState(false);
  const [reportError, setReportError] = useState("");
  const [reportSuccess, setReportSuccess] = useState("");

  useEffect(() => {
    getBookById(id)
      .then((data) => setBook(data.book))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!book) return;

    let ignore = false;

    async function loadRelatedBooks() {
      setRelatedBooksLoading(true);
      let matches = [];

      try {
        const data = await getAvailableBooks({ category: book.category });
        matches = (data.books || []).filter((item) => item._id !== book._id);
      } catch {
        // Try the full available-books list below as a fallback.
      }

      if (matches.length < 4) {
        try {
          const data = await getAvailableBooks();
          const existingIds = new Set(matches.map((item) => item._id));
          const moreBooks = (data.books || []).filter(
            (item) => item._id !== book._id && !existingIds.has(item._id),
          );
          matches = [...matches, ...moreBooks];
        } catch {
          // Keep the category matches if the fallback request fails.
        }
      }

      if (!ignore) {
        setRelatedBooks(matches.slice(0, 4));
        setRelatedBooksLoading(false);
      }
    }

    loadRelatedBooks();

    return () => {
      ignore = true;
    };
  }, [book]);

  async function revealSellerContact() {
    if (!token) return;

    setContactLoading(true);
    setContactError("");
    try {
      const { seller: contact } = await getBookSellerContact(token, id);
      setSellerContact(contact);
      setContactRevealed(true);
    } catch (err) {
      setContactError(err.message || "Could not load seller contact details.");
    } finally {
      setContactLoading(false);
    }
  }

  async function submitReport(event) {
    event.preventDefault();
    setReportBusy(true);
    setReportError("");
    try {
      const data = await submitBookReport(token, id, { reason: reportReason, details: reportDetails });
      setReportSuccess(data.message || "Thank you. Your report has been sent for review.");
      setReportOpen(false);
    } catch (err) {
      setReportError(err.message || "Could not submit this report.");
    } finally {
      setReportBusy(false);
    }
  }


  if (loading)
    return (
      <main
        id="main-content"
        className="mx-auto grid min-h-[600px] w-full max-w-[1220px] gap-8 px-4 py-12 sm:px-8 lg:grid-cols-[.8fr_1fr]"
      >
        <div className="min-h-[330px] animate-pulse rounded-xl bg-[#eeece4] lg:min-h-[430px]" />
        <div className="min-h-52 animate-pulse rounded-xl bg-[#eeece4]" />
      </main>
    );
  if (error || !book) {
    const listingMissing =
      !error || /not found|could not be found/i.test(error);

    return (
      <main
        id="main-content"
        className="relative isolate grid min-h-[66vh] place-items-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_#edf2e8_0%,_#fffdf8_48%,_#f8f4eb_100%)] px-4 py-12 sm:px-8 sm:py-16"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 top-14 h-64 w-64 rounded-full border border-[#dce5d7] sm:left-[10%]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-[#e8e0d1]"
        />
        <section className="relative mx-auto grid w-full max-w-[900px] items-center gap-8 rounded-[28px] border border-[#e9e4d9] bg-[#fffdf8]/90 p-6 text-center shadow-[0_24px_80px_-45px_#183c2955] sm:p-10 lg:grid-cols-[.8fr_1.2fr] lg:gap-12 lg:p-14 lg:text-left">
          <div
            aria-hidden="true"
            className="mx-auto grid h-40 w-40 place-items-center rounded-full bg-[#edf1e6] sm:h-48 sm:w-48"
          >
            <div className="grid h-28 w-28 place-items-center rounded-[28px] border border-white bg-[#f8f6ee] text-[#245d3d] shadow-[0_18px_38px_-25px_#183c2966] sm:h-36 sm:w-36">
              <FiBookOpen className="h-16 w-16 sm:h-[76px] sm:w-[76px]" />
            </div>
          </div>

          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dce5d7] bg-[#f1f4ec] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#42664b]">
              <FiBookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              {listingMissing ? "Listing not found" : "A little pause"}
            </span>
            <h1 className="mt-5 font-serif text-3xl font-semibold leading-tight tracking-[-.04em] text-[#1b3023] sm:text-4xl">
              {listingMissing
                ? "This book is no longer on this shelf."
                : "We couldn't load this book."}
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[#617064] lg:mx-0">
              {listingMissing
                ? "The link may be incorrect, or the seller may have removed the listing. Browse the marketplace to find another good read."
                : "There was a problem reaching the marketplace. Please try again in a moment, or browse the other available books."}
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#245d3d] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_#163d29] transition hover:-translate-y-0.5 hover:bg-[#163d29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]"
                href="/books"
              >
                <FiSearch className="h-4 w-4" aria-hidden="true" />
                Browse all books
              </Link>
              <Link
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#d9d8cb] bg-[#fffdf8] px-5 text-sm font-semibold text-[#34463a] transition hover:border-[#a9b9a7] hover:bg-[#f4f6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]"
                href="/"
              >
                <FiHome className="h-4 w-4" aria-hidden="true" />
                Back to home
              </Link>
            </div>
            <Link
              href="/books"
              className="mt-6 inline-flex items-center gap-2 text-xs font-semibold text-[#657468] transition hover:text-[#245d3d]"
            >
              <FiArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Return to the marketplace
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const seller = book.seller || {};
  const phone = (sellerContact?.phone || "").replace(/\D/g, "").replace(/^0/, "92");
  const whatsapp =
    book.status !== "sold" && phone
      ? "https://wa.me/" +
      phone +
      "?text=" +
      encodeURIComponent(
        "Hi, I’m interested in your book “" + book.title + "” on Preloved Books.",
      )
      : "";
  const image = book.images?.find(Boolean);
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[1220px] px-4 pb-16 pt-6 sm:px-8 sm:pt-8"
    >
      <div className="mb-6 flex flex-wrap gap-2 text-xs text-[#727b70]">
        <Link className="hover:text-[#245d3d]" href="/">
          Home
        </Link>
        <span>/</span>
        <Link className="hover:text-[#245d3d]" href="/books">
          Browse books
        </Link>
        <span>/</span>
        <span>{book.title}</span>
      </div>
      <div className="grid items-start gap-7 lg:grid-cols-[minmax(250px,.8fr)_1.2fr] lg:gap-16">
        <div className="grid max-w-[480px] grid-cols-[minmax(0,1fr)_62px] items-start gap-2 lg:block">
          <div className="aspect-[.77] max-h-[560px] overflow-hidden rounded-xl bg-[#e6dfca] shadow-xl">
            {image ? (
              <Image
                className="h-full w-full object-contain p-3"
                src={image}
                alt={"Cover of " + book.title}
                width={600}
                height={780}
                unoptimized
                priority
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-between bg-[linear-gradient(150deg,#d8aa65,#be6a35_55%,#743e2b)] p-8 text-center text-[#fff7e8]">
                <span className="text-[10px] tracking-widest">
                  PRE-LOVED <br /> Books
                </span>
                <strong className="font-serif text-4xl font-medium leading-tight">
                  {book.title}
                </strong>
                <small>{book.author}</small>
              </div>
            )}
          </div>
          {book.images?.length > 1 && (
            <div className="grid grid-cols-1 gap-2 lg:mt-3 lg:flex">
              {book.images.map((src, index) => (
                <Image
                  className="h-[78px] w-[62px] rounded-md border border-[#e6e2d8] object-contain"
                  key={src + index}
                  src={src}
                  alt={"Book photo " + (index + 1)}
                  width={72}
                  height={90}
                  unoptimized
                />
              ))}
            </div>
          )}
        </div>
        <section className="pt-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex min-h-7 items-center rounded-full bg-[#e9efe5] px-3 text-[11px] font-semibold text-[#245d3d]">
              {book.condition}
            </span>
            {book.status === "sold" && (
              <span className="inline-flex min-h-7 items-center rounded-full bg-[#f3e9df] px-3 text-[11px] font-semibold text-[#845e37]">
                Sold
              </span>
            )}
            <span className="text-xs text-[#777c73]">{book.category}</span>
          </div>
          <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
            <h1 className="mb-1 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-[43px]">
              {book.title}
            </h1>
            <SaveBookButton book={book} showLabel />
          </div>
          <p className="m-0 text-sm text-[#536258]">by {book.author}</p>
          <p className="mb-4 mt-5 text-2xl font-bold text-[#245d3d]">
            Rs. {Number(book.price).toLocaleString("en-PK")}
          </p>
          {book.status !== "sold" && (
            <aside className="mb-7 max-w-[650px] rounded-2xl border border-[#dce5d7] bg-[linear-gradient(135deg,#f2f6ee_0%,#fffdf8_75%)] p-4 shadow-[0_14px_35px_-28px_#183c2966] sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
                    Interested in this book?
                  </span>
                  <p className="mb-0 mt-1 text-xs leading-5 text-[#68766a]">
                    {token
                      ? "Reveal the seller's number to call or message them."
                      : "Log in to see the seller's phone number and arrange a hand-off."}
                  </p>
                </div>
                {!token ? (
                  <Link
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245d3d] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163d29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888] sm:w-auto"
                    href={
                      "/login?returnTo=" +
                      encodeURIComponent("/books/" + id)
                    }
                  >
                    <FiLogIn className="h-4 w-4" aria-hidden="true" />
                    Contact Seller
                  </Link>
                ) : contactLoading ? (
                  <button
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#245d3d] px-5 text-sm font-semibold text-white opacity-70 sm:w-auto"
                    type="button"
                    disabled
                  >
                    Loading number...
                  </button>
                ) : contactRevealed && sellerContact?.phone ? (
                  <div className="grid w-full gap-2 sm:w-auto sm:grid-cols-2">
                    <a
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#245d3d] px-4 text-sm font-semibold text-white transition hover:bg-[#163d29]"
                      href={"tel:" + sellerContact.phone}
                    >
                      <FiPhone className="h-4 w-4" aria-hidden="true" />
                      {sellerContact.phone}
                    </a>
                    {whatsapp && (
                      <a
                        className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#c8d8c5] bg-white px-4 text-sm font-semibold text-[#245d3d] transition hover:bg-[#f4f7f1]"
                        href={whatsapp}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                        WhatsApp
                      </a>
                    )}
                  </div>
                ) : contactRevealed ? (
                  <p className="m-0 w-full text-sm font-medium text-[#7c5940] sm:w-auto">
                    Seller hasn’t added a phone number.
                  </p>
                ) : (
                  <button
                    className="inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#245d3d] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163d29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888] sm:w-auto"
                    type="button"
                    onClick={revealSellerContact}
                  >
                    <FiPhone className="h-4 w-4" aria-hidden="true" />
                    Show phone number
                  </button>
                )}
              </div>
              {contactError && (
                <p className="mb-0 mt-3 text-xs text-[#994239]" role="alert">
                  {contactError}
                </p>
              )}
            </aside>
          )}
          <div className="mb-6 max-w-[650px]">
            {reportSuccess ? (
              <p className="m-0 rounded-xl border border-[#dce5d7] bg-[#f2f6ee] p-3 text-sm text-[#245d3d]" role="status">{reportSuccess}</p>
            ) : token ? (
              <button type="button" onClick={() => { setReportOpen((open) => !open); setReportError(""); }} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#e2e0d7] bg-white px-3 text-sm font-semibold text-[#74554a] transition hover:border-[#d97757] hover:text-[#a64f35]">
                <FiFlag className="h-4 w-4" aria-hidden="true" /> Report this listing
              </button>
            ) : (
              <Link className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-[#e2e0d7] bg-white px-3 text-sm font-semibold text-[#74554a] transition hover:border-[#d97757] hover:text-[#a64f35]" href={"/login?returnTo=" + encodeURIComponent("/books/" + id)}>
                <FiFlag className="h-4 w-4" aria-hidden="true" /> Log in to report this listing
              </Link>
            )}
            {reportError && <p className="mb-0 mt-2 text-sm text-[#994239]" role="alert">{reportError}</p>}
            {reportOpen && (
              <form onSubmit={submitReport} className="mt-3 grid gap-3 rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-4 sm:p-5">
                <div>
                  <h2 className="m-0 font-serif text-lg font-semibold text-[#1b3023]">Report this book</h2>
                  <p className="mb-0 mt-1 text-xs leading-5 text-[#68766a]">Your report is private and will be reviewed by the marketplace admin.</p>
                </div>
                <label className="grid gap-1.5 text-xs font-semibold text-[#34463a]">Reason
                  <select className="min-h-11 rounded-lg border border-[#e2e0d7] bg-white px-3 text-sm font-normal" value={reportReason} onChange={(event) => setReportReason(event.target.value)}>
                    <option value="already-sold">The book appears to be already sold</option>
                    <option value="suspected-scam">I suspect a scam or fraud</option>
                    <option value="misleading-listing">The listing is misleading</option>
                    <option value="other">Other concern</option>
                  </select>
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-[#34463a]">Additional details (optional)
                  <textarea className="min-h-24 resize-y rounded-lg border border-[#e2e0d7] bg-white p-3 text-sm font-normal" maxLength={1000} value={reportDetails} onChange={(event) => setReportDetails(event.target.value)} placeholder="Share what happened or why this listing concerns you." />
                  <span className="text-right font-normal text-[#777c73]">{reportDetails.length}/1000</span>
                </label>
                <div className="flex flex-wrap justify-end gap-2">
                  <button className="min-h-10 rounded-lg border border-[#e2e0d7] px-4 text-sm font-semibold text-[#536258]" type="button" onClick={() => setReportOpen(false)}>Cancel</button>
                  <button className="min-h-10 rounded-lg bg-[#d97757] px-4 text-sm font-semibold text-white disabled:opacity-60" type="submit" disabled={reportBusy}>{reportBusy ? "Sending..." : "Submit report"}</button>
                </div>
              </form>
            )}
          </div>
          <p className="max-w-[600px] text-sm leading-7 text-[#536057]">
            {book.description}
          </p>
          <dl className="my-6 max-w-[500px] border-y border-[#e6e2d8] py-3 text-xs">
            <div className="grid grid-cols-[120px_1fr] py-1.5">
              <dt className="text-[#777c73]">Category</dt>
              <dd className="m-0 font-semibold">{book.category}</dd>
            </div>
            <div className="grid grid-cols-[120px_1fr] py-1.5">
              <dt className="text-[#777c73]">Condition</dt>
              <dd className="m-0 font-semibold">{book.condition}</dd>
            </div>
            <div className="grid grid-cols-[120px_1fr] py-1.5">
              <dt className="text-[#777c73]">Listed</dt>
              <dd className="m-0 font-semibold">
                {new Date(book.createdAt).toLocaleDateString("en-PK", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </dd>
            </div>
          </dl>
          <div className="mt-8 max-w-[520px]">
            <article className="rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-4 sm:p-5">
              <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
                The reader behind it
              </span>
              <h2 className="mb-3 mt-1 font-serif text-lg font-semibold">
                Seller information
              </h2>
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-[#d9e3d3] font-serif text-lg font-semibold text-[#245d3d]">
                  {(seller.name || "R").charAt(0).toUpperCase()}
                </div>
                <div>
                  <strong className="text-sm">
                    {seller.name || "Preloved Books seller"}
                  </strong>
                  <p className="my-1 text-xs text-[#777c73]">
                    Sharing a good read with its next owner.
                  </p>
                </div>
              </div>
            </article>
          </div>
        </section>
      </div>

      <section
        className="mt-14 border-t border-[#e6e2d8] pt-10"
        aria-labelledby="related-books-heading"
      >
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
          More to discover
        </p>
        <h2
          id="related-books-heading"
          className="font-serif text-2xl font-semibold tracking-tight sm:text-3xl"
        >
          Related books
        </h2>
        <p className="mt-2 text-sm text-[#68766a]">
          More from {book.category} and other fresh finds.
        </p>

        {relatedBooksLoading ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl border border-[#e8e4d9] bg-[#fffdf8] p-2.5"
              >
                <div className="h-[clamp(175px,20vw,245px)] rounded-md bg-[#eeece4]" />
                <div className="mt-4 h-3 w-3/4 rounded bg-[#eeece4]" />
                <div className="mt-2 h-3 w-1/2 rounded bg-[#eeece4]" />
              </div>
            ))}
          </div>
        ) : relatedBooks.length > 0 ? (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {relatedBooks.map((relatedBook, index) => (
              <BookCard
                key={relatedBook._id}
                book={relatedBook}
                index={index}
              />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-[#d9d9cc] bg-[#fffefa] px-6 py-8 text-center">
            <p className="mb-1 font-serif text-lg font-semibold text-[#1b3023]">
              No other books are available just yet.
            </p>
            <p className="mb-4 text-sm text-[#68766a]">
              Check the marketplace again soon for new listings.
            </p>
            <Link
              className="inline-flex min-h-10 items-center justify-center rounded-lg border border-[#b6b9ae] px-4 text-xs font-semibold text-[#34463a] transition hover:border-[#245d3d] hover:bg-[#f3f6ef]"
              href="/books"
            >
              Browse all books
            </Link>
          </div>
        )}
      </section>
    </main>
  );
}
