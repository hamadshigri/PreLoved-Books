"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BookGrid from "@/components/book-grid";
import { getAvailableBooks } from "@/services/api";
import { FiArrowRight, FiBookOpen, FiBriefcase, FiFeather, FiHeart, FiLayers, FiPhone, FiSearch } from "react-icons/fi";

const rail = [
  ["Fiction", "Stories to get lost in", FiBookOpen],
  ["Academic", "Books for your studies", FiLayers],
  ["Business", "Ideas worth sharing", FiBriefcase],
  ["Self Help", "A little room to grow", FiFeather],
];
const categories = [
  ["Fiction", "Stories for every kind of reader"],
  ["Academic", "Study, learn, and keep growing"],
  ["Business", "Ideas to take you further"],
  ["Self Help", "Small steps, new perspectives"],
  ["Comics", "Illustrated stories and graphic novels"],
  ["Horror", "Spine-tingling reads"],
  ["History", "Stories from the past"],
  ["Politics", "Books on people and power"],
  ["Philosophy", "Big questions and new ideas"],
];

export default function HomePage() {
  const [books, setBooks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    getAvailableBooks({ sortBy: "newest" }, { page: 1, limit: 8 })
      .then((data) => { if (!ignore) setBooks((data.books || []).slice(0, 8)); })
      .catch((err) => { if (!ignore) setError(err.message || "Could not load books."); })
      .finally(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  const featuredBook = books[0];
  const featuredImage = featuredBook?.images?.find(Boolean);

  return (
    <main id="main-content" className="bg-[#f7f7ef]">
      <section className="relative isolate overflow-hidden bg-[#063b30] text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[.12]" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #c6e0c4 1px, transparent 0)", backgroundSize: "22px 22px" }} />
        <div className="pointer-events-none absolute -left-40 -top-44 h-[560px] w-[560px] rounded-full border border-white/10" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-72 -right-44 h-[660px] w-[660px] rounded-full border border-white/10" aria-hidden="true" />
        <div className="relative mx-auto grid min-h-[510px] w-full max-w-[1320px] items-center gap-8 px-5 py-12 sm:px-9 lg:min-h-[535px] lg:grid-cols-[1.15fr_.85fr] lg:py-14">
          <div className="relative z-10 max-w-[700px]">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.14em] text-[#d8e8d1]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#7ae267]" /> A marketplace for well-loved books
            </span>
            <h1 className="mb-4 mt-6 font-display text-[clamp(43px,6.3vw,78px)] font-bold uppercase leading-[1.08] tracking-[-.025em] text-white">
              Find your next<br /><span className="text-[#8be477]">favorite story.</span>
            </h1>
            <p className="max-w-[560px] text-sm leading-7 text-[#d6e1d9] sm:text-base">
              Discover affordable second-hand books or pass a good read along to its next reader.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link className="inline-flex min-h-12 items-center gap-2 rounded-full bg-[#7ee36b] px-6 text-sm font-semibold text-[#123822] shadow-[0_12px_30px_-16px_#7ee36b] transition hover:-translate-y-0.5 hover:bg-[#91ed80]" href="/books">Browse books <FiArrowRight aria-hidden="true" /></Link>
              <Link className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10" href="/dashboard/books/new">List a book <FiArrowRight aria-hidden="true" /></Link>
            </div>
            <div className="mt-9 flex items-center gap-3 text-xs text-[#c9d7ce]">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/10 text-[#9be888]"><FiHeart aria-hidden="true" /></span>
              <span>Good books deserve another reader.</span>
            </div>
          </div>
          <div className="relative mx-auto flex h-[340px] w-full max-w-[470px] items-center justify-center sm:h-[390px] lg:h-[445px]">
            <div className="absolute h-[300px] w-[300px] rounded-full bg-[#0b5845] shadow-[0_0_100px_#65bd6d1f] sm:h-[370px] sm:w-[370px]" />
            <div className="absolute bottom-[48px] left-1/2 h-5 w-[290px] -translate-x-1/2 rounded-[50%] bg-black/25 blur-md sm:w-[350px]" />
            {featuredImage ? (
              <div className="relative z-10 h-[300px] w-[205px] -rotate-2 overflow-hidden rounded-r-md border-l-[9px] border-[#c5a779] bg-white shadow-[22px_28px_35px_#001c1680] transition duration-500 hover:rotate-0 sm:h-[365px] sm:w-[250px]">
                <Image className="h-full w-full object-contain p-2" src={featuredImage} alt={"Cover of " + featuredBook.title} width={340} height={460} unoptimized priority />
              </div>
            ) : (
              <div className="relative z-10 flex h-[300px] w-[205px] -rotate-2 flex-col items-center justify-between border-l-[9px] border-[#c5a779] bg-gradient-to-br from-[#1d7660] via-[#102e38] to-[#0a1c2d] px-5 py-7 text-center shadow-[22px_28px_35px_#001c1680] sm:h-[365px] sm:w-[250px]">
                <span className="text-[9px] uppercase tracking-[.28em] text-[#d9bd8d]">Preloved Books</span>
                <span className="font-display text-4xl font-bold uppercase leading-tight text-white sm:text-5xl">A story<br />to share</span>
                <span className="text-[9px] uppercase tracking-[.18em] text-[#d9bd8d]">Find it a new home</span>
              </div>
            )}
            {featuredBook && <Link href={"/books/" + (featuredBook.slug || featuredBook._id)} className="absolute bottom-2 right-0 z-20 max-w-[205px] rounded-xl border border-white/15 bg-[#062e26]/90 px-4 py-3 shadow-lg backdrop-blur sm:right-1">
              <span className="block text-[9px] font-bold uppercase tracking-[.13em] text-[#96e681]">Recently listed</span>
              <span className="mt-1 block truncate text-sm font-semibold text-white">{featuredBook.title}</span>
              <span className="block text-xs text-[#cedad2]">Rs. {Number(featuredBook.price).toLocaleString("en-PK")}</span>
            </Link>}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-4 pt-10 sm:px-8 sm:pt-14" id="categories">
        <div className="rounded-[34px] border border-[#92968b] bg-[#f7f7ef] px-5 py-5 sm:rounded-full sm:px-8 sm:py-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-1">
            {rail.map(([name, description, Icon]) => <Link className="group flex min-h-[72px] items-center gap-3 rounded-full px-3 py-2 transition hover:bg-white sm:px-4" href={"/books?category=" + encodeURIComponent(name)} key={name}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#171a18] text-white transition group-hover:bg-[#5cb84d]"><Icon aria-hidden="true" /></span>
              <span className="min-w-0"><strong className="block truncate font-display text-sm font-semibold text-[#202520]">{name}</strong><small className="block truncate text-[10px] text-[#777a73]">{description}</small></span>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-4 pb-14 pt-20 sm:px-8 sm:pb-20 sm:pt-24">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="text-[10px] font-bold uppercase tracking-[.17em] text-[#589b4e]">A fresh start for every story</span>
          <h2 className="mb-2 mt-2 font-display text-4xl font-bold uppercase leading-tight tracking-tight text-[#252925] sm:text-5xl">Recently listed</h2>
          <p className="mx-auto mb-0 max-w-lg text-sm leading-6 text-[#6d7169]">New-to-you reads, listed by readers in the community.</p>
        </div>
        {error ? <p className="rounded-xl border border-[#ead0c8] bg-white p-4 text-sm text-[#8d332a]" role="alert">{error}</p> : loading ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">{Array.from({ length: 4 }, (_, index) => <span className="h-[340px] animate-pulse rounded-lg bg-white" key={index} />)}</div>
        ) : <BookGrid books={books.slice(0, 4)} columns={4} />}
        {!loading && !error && books.length > 0 && <div className="mt-8 text-center"><Link className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#5cb84d] px-6 text-sm font-semibold text-white shadow-sm transition hover:bg-[#4da341]" href="/books">Explore all books <FiArrowRight aria-hidden="true" /></Link></div>}
      </section>

      <section className="mx-auto grid w-full max-w-[1320px] grid-cols-1 gap-4 px-4 pb-16 sm:px-8 lg:grid-cols-[1.8fr_1fr]">
        <article className="relative isolate min-h-[280px] overflow-hidden bg-[#12858a] px-6 py-8 text-white sm:px-10 sm:py-10">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border border-white/20" aria-hidden="true" />
          <div className="absolute -right-4 bottom-0 h-36 w-[48%] rotate-[-7deg] bg-[#d9b987] shadow-xl" aria-hidden="true" /><div className="absolute right-3 bottom-[62px] h-[74px] w-[45%] rotate-[4deg] bg-[#123d39] shadow-xl" aria-hidden="true" /><div className="absolute right-10 bottom-[123px] h-[58px] w-[40%] rotate-[-3deg] bg-[#ede0c7] shadow-xl" aria-hidden="true" />
          <div className="relative z-10 max-w-[440px]"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-[#d6f1de]">For sellers</span><h2 className="mb-2 mt-2 max-w-sm font-display text-3xl font-bold uppercase leading-tight sm:text-4xl">Your old books can start a new chapter.</h2><p className="max-w-sm text-sm leading-6 text-white/85">Create a listing with a few photos and connect directly with your next reader.</p><Link className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#8be477] px-5 text-sm font-semibold text-[#123822] transition hover:bg-white" href="/dashboard/books/new">Sell a book <FiArrowRight aria-hidden="true" /></Link></div>
        </article>
        <article className="relative isolate min-h-[280px] overflow-hidden bg-[#101d29] px-6 py-8 text-white sm:px-8 sm:py-10">
          <div className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-[#0e4d43]" aria-hidden="true" /><div className="absolute bottom-8 right-8 h-[150px] w-[104px] rotate-[9deg] border-l-[6px] border-[#d9bf93] bg-gradient-to-br from-[#27826a] to-[#102b39] shadow-2xl" aria-hidden="true" />
          <div className="relative z-10 max-w-[255px]"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-[#91e37e]">For readers</span><h2 className="mb-2 mt-2 font-display text-3xl font-bold uppercase leading-tight">A good read is closer than you think.</h2><p className="text-sm leading-6 text-white/75">Search by title, author, price, or condition.</p><Link className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-full bg-[#8be477] px-5 text-sm font-semibold text-[#123822] transition hover:bg-white" href="/books">Find a book <FiSearch aria-hidden="true" /></Link></div>
        </article>
      </section>

      <section className="mx-auto w-full max-w-[1320px] px-4 py-14 sm:px-8 sm:py-20">
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end"><div><span className="text-[10px] font-bold uppercase tracking-[.17em] text-[#589b4e]">Find your kind of story</span><h2 className="mb-0 mt-2 font-display text-4xl font-bold uppercase leading-tight text-[#252925] sm:text-5xl">Browse categories</h2></div><Link className="inline-flex items-center gap-2 text-sm font-semibold text-[#347c38]" href="/books">View all books <FiArrowRight aria-hidden="true" /></Link></div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map(([name, description], index) => <Link className="group relative flex min-h-[145px] flex-col justify-between overflow-hidden border border-[#e3e2d7] bg-white p-4 transition hover:-translate-y-1 hover:border-[#79c66c] hover:shadow-[0_14px_35px_-24px_#1a4c2760] sm:min-h-[165px] sm:p-5" href={"/books?category=" + encodeURIComponent(name)} key={name}>
            <span className="flex items-center justify-between text-[10px] font-semibold tracking-[.13em] text-[#92958c]">COLLECTION 0{index + 1}<FiArrowRight className="h-4 w-4 text-[#5cb84d] transition group-hover:translate-x-1" aria-hidden="true" /></span>
            <div><h3 className="mb-1 mt-4 font-display text-xl font-semibold uppercase text-[#252925] sm:text-2xl">{name}</h3><p className="m-0 text-xs text-[#777a73]">{description}</p></div>
            <span className={"absolute -bottom-8 -right-5 h-20 w-16 rotate-12 border-l-4 border-white/60 opacity-10 " + ["bg-[#1e725d]", "bg-[#9a7546]", "bg-[#31526b]", "bg-[#b36a4b]"][index % 4]} aria-hidden="true" />
          </Link>)}
        </div>
      </section>

      <section className="relative mx-auto mb-16 mt-2 w-[calc(100%-2rem)] max-w-[1288px] overflow-hidden rounded-xl bg-[#101b23] text-white sm:mb-20">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_50%,#1c6753_0%,transparent_58%)]" aria-hidden="true" />
        <div className="relative grid min-h-[270px] items-center gap-6 px-6 py-8 sm:px-10 lg:grid-cols-[1fr_auto] lg:px-16"><div className="max-w-2xl"><span className="text-[10px] font-bold uppercase tracking-[.15em] text-[#92e17d]">Preloved Books community</span><h2 className="mb-2 mt-2 font-display text-3xl font-bold uppercase leading-tight sm:text-4xl">Pass a story on. Find another one.</h2><p className="mb-0 max-w-xl text-sm leading-6 text-white/75">Browse independent listings and contact the seller directly when a book feels right.</p></div><div className="flex flex-wrap gap-3"><Link className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#8be477] px-5 text-sm font-semibold text-[#123822] hover:bg-white" href="/books">Browse books <FiArrowRight aria-hidden="true" /></Link><Link className="inline-flex min-h-11 items-center gap-2 rounded-full border border-white/40 px-5 text-sm font-semibold text-white hover:bg-white/10" href="/register">Join the community</Link></div></div>
      </section>

      <section className="bg-[#eeeee5] py-14 sm:py-16" id="how-it-works">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-8"><div className="mb-8 text-center"><span className="text-[10px] font-bold uppercase tracking-[.17em] text-[#589b4e]">Simple by design</span><h2 className="mb-2 mt-2 font-display text-4xl font-bold uppercase text-[#252925] sm:text-5xl">How it works</h2><p className="m-0 text-sm text-[#6d7169]">Three simple steps to another good read.</p></div>
          <div className="grid gap-px overflow-hidden border border-[#d8d9ce] bg-[#d8d9ce] md:grid-cols-3">{[[FiSearch, "Find a book", "Search by title, author, category, price, or condition."], [FiBookOpen, "Check the details", "Review the photos, condition, price, and seller."], [FiPhone, "Contact the seller", "Sign in to reveal their number and arrange a handover."]].map(([Icon, title, description], index) => <article className="bg-[#f7f7ef] p-6 sm:p-8" key={title}><span className="font-display text-sm font-semibold tracking-widest text-[#69bb58]">0{index + 1}</span><Icon className="my-5 h-6 w-6 text-[#347c38]" aria-hidden="true" /><h3 className="mb-2 font-display text-2xl font-semibold uppercase">{title}</h3><p className="m-0 max-w-xs text-sm leading-6 text-[#6d7169]">{description}</p></article>)}</div>
        </div>
      </section>
    </main>
  );
}
