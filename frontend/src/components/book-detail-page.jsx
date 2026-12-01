"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { getBookById, getBookSellerContact, getSessionTokenSnapshot, subscribeToSession, } from "@/services/api";
import { FiArrowLeft, FiEye, FiPhone } from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";

export default function BookDetailPage({ id }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const token = useSyncExternalStore(subscribeToSession, getSessionTokenSnapshot, () => "");
  const [sellerContact, setSellerContact] = useState(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactRevealed, setContactRevealed] = useState(false);
  const [contactError, setContactError] = useState("");

  useEffect(() => {
    getBookById(id)
      .then((data) => setBook(data.book))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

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
  if (error || !book)
    return (
      <main
        id="main-content"
        className="mx-auto min-h-[500px] w-full max-w-[1220px] px-4 py-20 sm:px-8"
      >
        <p className="rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-4 text-sm text-[#8d332a]">
          {error || "This book could not be found."}
        </p>
        <Link
          className="inline-flex min-h-11 items-center rounded-lg border border-[#b6b9ae] px-5 text-sm font-semibold hover:bg-[#f3f6ef]"
          href="/books"
        >
          Back to browsing
        </Link>
      </main>
    );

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
          <h1 className="mb-1 mt-4 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-[43px]">
            {book.title}
          </h1>
          <p className="m-0 text-sm text-[#536258]">by {book.author}</p>
          <p className="mb-4 mt-5 text-2xl font-bold text-[#245d3d]">
            Rs. {Number(book.price).toLocaleString("en-PK")}
          </p>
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
          <div className="grid gap-3 sm:grid-cols-2">
            <article className="min-h-[205px] rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-4">
              <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
                The reader behind it
              </span>
              <h2 className="mb-3 mt-1 font-serif text-base font-semibold">
                Seller information
              </h2>
              <div className="mb-2 grid h-9 w-9 place-items-center rounded-full bg-[#d9e3d3] font-serif text-lg font-semibold text-[#245d3d]">
                {(seller.name || "R").charAt(0).toUpperCase()}
              </div>
              <strong className="text-xs">
                {seller.name || "Preloved Books seller"}
              </strong>
              <p className="my-1 text-xs text-[#777c73]">
                Sharing a good read with its next owner.
              </p>
            </article>
            <article className="min-h-[205px] rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-4">
              <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
                Make the connection
              </span>
              <h2 className="mb-2 mt-1 font-serif text-base font-semibold">
                Interested in this book?
              </h2>
              <p className="my-1 text-xs text-[#777c73]">
                Contact the seller directly and arrange a hand-off.
              </p>
              {book.status === "sold" ? (
                <p className="text-xs text-[#994239]">
                  This book has already been sold.
                </p>
              ) : !token ? (
                <p className="text-xs text-[#777c73]">
                  <Link className="font-semibold text-[#245d3d]" href="/login">
                    Log in
                  </Link>{" "}
                  to view seller contact details.
                </p>
              ) : contactLoading ? (
                <p className="text-xs text-[#777c73]">Loading seller contact...</p>
              ) : contactError ? (
                <p className="text-xs text-[#994239]" role="alert">
                  {contactError}
                </p>
              ) : contactRevealed && sellerContact?.phone ? (
                <div className="my-3 grid gap-2">
                  <a
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#d8e2d5] bg-[#f6f8f3] px-3 text-sm font-semibold text-[#245d3d]"
                    href={"tel:" + sellerContact.phone}
                  >
                    <FiPhone className="h-4 w-4" aria-hidden="true" />
                    {sellerContact.phone}
                  </a>
                  {whatsapp && (
                    <a
                      className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#245d3d] px-3 text-xs font-semibold text-white hover:bg-[#163d29]"
                      href={whatsapp}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <FaWhatsapp className="h-5 w-5" aria-hidden="true" />
                      Chat on WhatsApp
                    </a>
                  )}
                </div>
              ) : contactRevealed ? (
                <p className="text-xs text-[#994239]">
                  Seller has not added a phone number.
                </p>
              ) : token ? (
                <button
                  className="my-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#245d3d] px-3 text-sm font-semibold text-white hover:bg-[#163d29] disabled:opacity-60"
                  type="button"
                  onClick={revealSellerContact}
                  disabled={contactLoading}
                >
                  <FiEye className="h-4 w-4" aria-hidden="true" />
                  Show phone number
                </button>
              ) : (
                <p className="text-xs text-[#994239]">
                  Seller has not added a phone number.
                </p>
              )}
              <Link
                href="/books"
                className="inline-flex items-center gap-2 py-2 text-xs font-bold text-[#245d3d]"
              >
                <FiArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to
                all books
              </Link>
            </article>
          </div>
        </section>
      </div>
    </main>
  );
}
