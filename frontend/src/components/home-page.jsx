"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import BookGrid from "@/components/book-grid";
import { getAvailableBooks } from "@/services/api";
import {
  FiBookOpen,
  FiHeart,
  FiTag,
  FiUsers,
  FiArrowRight,
  FiSearch,
  FiPhone,
  FiCamera,
  FiMessageCircle,
} from "react-icons/fi";

const categories = [
  ["Fiction", "Stories for every kind of reader", "01"],
  ["Academic", "Study, learn, and keep growing", "02"],
  ["Business", "Ideas to take you further", "03"],
  ["Self Help", "Small steps, new perspectives", "04"],
  ["Comics", "Visual stories and graphic adventures", "06"],
  ["Horror", "Chilling tales and supernatural suspense", "07"],
  ["History", "True events and stories from the past", "08"],
  ["Politics", "Power, governance, and global affairs", "09"],
  ["Philosophy", "Deep questions on life, truth, and existence", "10"]
];

const marketplacePaths = [
  {
    title: "Buying a book",
    description: "Find a good read and connect with its owner.",
    action: "Browse books",
    href: "/books",
    steps: [
      [FiSearch, "Find your next read", "Search by title, author, category, or price."],
      [FiBookOpen, "Check the details", "Review its photos, condition, price, and seller."],
      [FiPhone, "Contact the seller", "Sign in to reveal their number and arrange the handover."],
    ],
  },
  {
    title: "Selling a book",
    description: "Give a book you love a new reader.",
    action: "List a book",
    href: "/dashboard/books/new",
    steps: [
      [FiCamera, "Create a listing", "Add the book's details, condition, and photos."],
      [FiTag, "Set your price", "Choose your price and publish your listing."],
      [FiMessageCircle, "Connect with readers", "Interested buyers contact you directly."],
    ],
  },
];

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    getAvailableBooks()
      .then((data) => setBooks(data.books.slice(0, 6)))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main id="main-content">
      <section className="mx-auto grid min-h-[520px] w-full max-w-[1220px] items-center gap-8 px-4 py-10 sm:px-8 lg:grid-cols-[1fr_.95fr]">
        <div className="max-w-xl py-2">
          <span className="inline-flex items-center gap-2 rounded-full bg-[#edf0e7] px-3 py-2 text-[10px] font-bold uppercase tracking-[.09em] text-[#4e7058]">
            <i className="h-1.5 w-1.5 rounded-full bg-[#73926e]" /> A
            marketplace for well-loved books
          </span>
          <h1 className="mb-4 mt-5 font-serif text-[clamp(42px,5.4vw,68px)] font-semibold leading-[1.02] tracking-[-.055em]">
            Buy. Sell. Share.
            <br />
            <em className="text-[#245d3d]">Books you love.</em>
          </h1>
          <p className="max-w-[405px] text-sm leading-7 text-[#536258]">
            Good books deserve another reader. Find your next favorite or pass a
            story along.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              className="inline-flex min-h-12 items-center gap-2 rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#163d29]"
              href="/books"
            >
              Browse books{" "}
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              className="inline-flex min-h-12 items-center rounded-lg border border-[#b6b9ae] px-5 text-sm font-semibold hover:border-[#245d3d] hover:bg-[#f3f6ef]"
              href="/dashboard/books/new"
            >
              Sell your books
            </Link>
          </div>
          <div className="mt-8 flex items-center gap-3 text-[11px] leading-5 text-[#69766c]">
            <span className="flex pl-1">
              <b className="-ml-1 grid h-7 w-7 place-items-center rounded-full border-2 border-[#fffdf8] bg-[#d3dfcf] text-[9px] text-[#37553e]">
                R
              </b>
              <b className="-ml-1 grid h-7 w-7 place-items-center rounded-full border-2 border-[#fffdf8] bg-[#e6d5be] text-[9px] text-[#37553e]">
                A
              </b>
              <b className="-ml-1 grid h-7 w-7 place-items-center rounded-full border-2 border-[#fffdf8] bg-[#d7c9c5] text-[9px] text-[#37553e]">
                M
              </b>
            </span>
            <span>
              Stories finding their next home
              <br />
              <strong className="text-[#1b3023]">Right here in Pakistan</strong>
            </span>
          </div>
        </div>
        <div
          className="relative mx-auto h-[min(78vw,405px)] min-h-[280px] w-full max-w-[440px] overflow-hidden rounded-t-[45%] rounded-b-2xl bg-[#ebeee3] sm:h-[370px]"
          role="img"
          aria-label="Illustration of a cozy stack of books and a plant"
        >
          <div className="absolute right-8 top-10 h-[280px] w-[280px] rounded-full bg-[#e0e8d8]" />
          <div className="absolute left-[58%] top-6 h-40 w-[90px]">
            <b className="absolute bottom-0 left-[38px] h-[125px] w-1 rotate-2 rounded-full bg-[#4e6941]" />
            <i className="absolute left-2 top-1 h-[60px] w-[30px] -rotate-[37deg] rounded-[100%_0_100%_0] bg-[#47794a]" />
            <i className="absolute left-11 top-8 h-[60px] w-[30px] rotate-[46deg] scale-x-[-1] rounded-[100%_0_100%_0] bg-[#668958]" />
            <i className="absolute left-1 top-[52px] h-[50px] w-[25px] -rotate-45 rounded-[100%_0_100%_0] bg-[#829c6b]" />
            <i className="absolute left-[50px] top-[82px] h-[54px] w-[27px] rotate-45 rounded-[100%_0_100%_0] bg-[#3f7047]" />
          </div>
          <div className="absolute bottom-14 left-[11%] right-[8%] h-[225px]">
            <div className="absolute bottom-0 left-[8%] flex h-[72px] w-[66%] -rotate-2 flex-col items-center justify-center rounded-md bg-[#b1814b] text-center text-[#f8f3e7] shadow-lg">
              <b className="text-sm leading-tight tracking-widest">
                THE ART OF
                <br />
                SLOW LIVING
              </b>
              <small className="mt-2 text-[8px] tracking-widest">
                room to breathe
              </small>
            </div>
            <div className="absolute bottom-[67px] left-[13%] flex h-[70px] w-[75%] rotate-1 flex-col items-center justify-center rounded-md bg-[#253b32] text-[#efe5d0] shadow-lg">
              <b className="font-serif text-base tracking-widest">GROW</b>
              <small className="mt-2 text-[8px] tracking-widest">
                ideas for a fuller life
              </small>
            </div>
            <div className="absolute bottom-[135px] left-[2%] flex h-[58px] w-[80%] -rotate-1 items-center justify-center rounded-md bg-[#e2d0b2] text-center font-serif text-sm font-bold leading-tight text-[#344438] shadow-lg">
              the daily
              <br />
              reader
            </div>
            <div className="absolute bottom-2 right-[-1%] flex h-[76px] w-[19%] -rotate-3 items-center justify-center rounded-md bg-[#526c57] text-center font-serif text-xs font-bold tracking-widest text-white [writing-mode:vertical-rl]">
              STORIES TO KEEP
            </div>
          </div>
          <div className="absolute bottom-[76px] left-[10%] z-10 h-[77px] w-[62px] rounded-lg rounded-b-2xl bg-[#1f553a] shadow-lg after:absolute after:-right-5 after:top-3 after:h-9 after:w-5 after:rounded-r-full after:border-[7px] after:border-l-0 after:border-[#1f553a]">
            <span className="absolute -top-1 left-2.5 h-2 w-11 rounded-[50%] bg-[#367454]" />
            <i className="absolute left-[27px] top-6 h-[18px] w-[3px] rounded bg-[#9eb49a]" />
          </div>
          <span className="absolute right-4 top-6 z-20 rotate-3 rounded-md bg-[#fffdf8] px-3 py-2 text-[9px] text-[#536258] shadow">
            Pass a story along <b className="ml-1 text-sm text-[#245d3d]">✳</b>
          </span>
        </div>
      </section>

      <section className="mx-auto grid w-full max-w-[1220px] grid-cols-2 gap-4 border-y border-[#e6e2d8] py-5 sm:px-8 lg:grid-cols-4">
        {[
          [FiTag, "Good reads, fair prices", "More stories for less"],
          [FiHeart, "Books with a past", "Better loved, not wasted"],
          [FiBookOpen, "Easy to sell", "List a book in minutes"],
          [FiUsers, "Reader community", "Made for readers, by readers"],
        ].map(([Icon, title, subtitle]) => (
          <div className="flex items-center gap-2.5" key={title}>
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-[#e0e5d9] font-serif text-xl text-[#245d3d]">
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
            </span>
            <p className="m-0 grid gap-0.5">
              <strong className="text-[11px]">{title}</strong>
              <small className="text-[10px] text-[#777c73]">{subtitle}</small>
            </p>
          </div>
        ))}
      </section>

      <section
        className="mx-auto w-full max-w-[1220px] px-4 py-14 sm:px-8 sm:py-20"
        id="categories"
      >
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
              Find your next chapter
            </span>
            <h2 className="mb-0 mt-2 font-serif text-3xl font-semibold tracking-tight">
              Browse by category
            </h2>
          </div>
          <Link
            className="inline-flex items-center gap-2 py-2 text-xs font-bold text-[#245d3d]"
            href="/books"
          >
            Explore all books{" "}
            <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {categories.map(([name, desc, number]) => (
            <Link
              className="group relative min-h-[125px] overflow-hidden rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-4 transition hover:-translate-y-1 hover:border-[#b5c8b4] hover:shadow-lg sm:min-h-[138px] sm:p-5"
              href={"/books?category=" + encodeURIComponent(name)}
              key={name}
            >
              <span className="text-[10px] tracking-widest text-[#98a18f]">
                {number}
              </span>
              <FiArrowRight
                className="absolute right-5 top-4 h-4 w-4 text-[#809080] transition group-hover:translate-x-1"
                aria-hidden="true"
              />
              <h3 className="mb-0 mt-4 font-serif text-lg font-semibold sm:text-xl">
                {name}
              </h3>
              <p className="m-0 text-[10px] text-[#777c73] sm:text-xs">
                {desc}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-[#f3f1e9] py-14 sm:py-20">
        <div className="mx-auto w-full max-w-[1220px] px-4 sm:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
                Handpicked for your shelf
              </span>
              <h2 className="mb-0 mt-2 font-serif text-3xl font-semibold tracking-tight">
                Fresh finds
              </h2>
            </div>
            <Link
              className="inline-flex items-center gap-2 py-2 text-xs font-bold text-[#245d3d]"
              href="/books"
            >
              See all books{" "}
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          {error ? (
            <p className="rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-4 text-sm text-[#8d332a]">
              {error}
            </p>
          ) : loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
              {Array.from({ length: 6 }, (_, index) => (
                <span
                  className="h-[260px] animate-pulse rounded-xl bg-[#e7e4db]"
                  key={index}
                />
              ))}
            </div>
          ) : (
            <BookGrid books={books} />
          )}
        </div>
      </section>

      <section
        className="mx-auto w-full max-w-[1220px] px-4 py-14 sm:px-8 sm:py-20"
        id="how-it-works"
      >
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
            Simple from the first page
          </span>
          <h2 className="mb-2 mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">
            How Preloved Books works
          </h2>
          <p className="m-0 text-sm leading-6 text-[#68746a]">
            Browse, list, and connect directly with other readers.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {marketplacePaths.map((path) => (
            <article
              className="rounded-2xl border border-[#e6e2d8] bg-[#fffefa] p-5 sm:p-7"
              key={path.title}
            >
              <div className="mb-6 border-b border-[#eeeae0] pb-4">
                <h3 className="mb-1 font-serif text-xl font-semibold text-[#1b3023]">
                  {path.title}
                </h3>
                <p className="m-0 text-xs text-[#777c73]">{path.description}</p>
              </div>

              <ol className="grid gap-5">
                {path.steps.map(([Icon, title, description], index) => (
                  <li className="flex items-start gap-3" key={title}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#eaf0e6] text-[#245d3d]">
                      <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </span>
                    <div className="pt-0.5">
                      <p className="m-0 text-sm font-semibold text-[#26382c]">
                        <span className="mr-1.5 text-[10px] font-bold text-[#82917f]">
                          0{index + 1}
                        </span>
                        {title}
                      </p>
                      <p className="mb-0 mt-1 text-xs leading-5 text-[#777c73]">
                        {description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <Link
                className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#245d3d] px-4 text-xs font-semibold text-white transition hover:bg-[#163d29]"
                href={path.href}
              >
                {path.action}
                <FiArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="relative mx-auto my-12 flex w-[calc(100%-2rem)] max-w-[1220px] items-center justify-between overflow-hidden rounded-2xl bg-[#1d4530] px-6 py-9 text-[#f6f4eb] sm:my-20 sm:px-14 sm:py-12">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#c6d7c4]">
            Your shelf has a story
          </span>
          <h2 className="mb-2 mt-2 font-serif text-3xl font-semibold leading-tight sm:text-[39px]">
            Make room for
            <br />
            <em className="text-[#d6e1d0]">someone else's favorite.</em>
          </h2>
          <p className="max-w-sm text-sm text-[#d1d8ce]">
            List the books you're ready to pass along. Their next reader is out
            there.
          </p>
          <Link
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-lg bg-[#f4f2e9] px-5 text-sm font-semibold text-[#163d29] hover:bg-white"
            href="/dashboard/books/new"
          >
            Sell a book <FiArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div
          className="relative mr-8 hidden h-[220px] w-[310px] -rotate-3 md:block"
          aria-hidden="true"
        >
          <span className="absolute bottom-2 right-0 grid h-[60px] w-[300px] rotate-3 place-items-center rounded-md bg-[#b3875c] text-xs font-bold tracking-widest shadow-xl">
            READ MORE
          </span>
          <span className="absolute bottom-[68px] right-0 grid h-[60px] w-[300px] -rotate-2 place-items-center rounded-md bg-[#d9d0b9] text-xs font-bold tracking-widest text-[#314a36] shadow-xl">
            PASS IT ON
          </span>
          <span className="absolute bottom-32 right-0 grid h-[60px] w-[300px] rotate-1 place-items-center rounded-md bg-[#718366] text-xs font-bold tracking-widest shadow-xl">
            STAY CURIOUS
          </span>
        </div>
      </section>
    </main>
  );
}
