import Link from "next/link";
import {
  FiArrowRight,
  FiBookOpen,
  FiHome,
  FiSearch,
} from "react-icons/fi";

export const metadata = {
  title: "Page not found | Preloved Books",
};

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative isolate flex min-h-[68vh] items-center overflow-hidden bg-[radial-gradient(ellipse_at_top,_#edf2e8_0%,_#fffdf8_48%,_#f8f4eb_100%)] px-4 py-14 sm:px-8 sm:py-20"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-16 h-64 w-64 rounded-full border border-[#dce5d7] sm:left-[8%]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 -right-20 h-80 w-80 rounded-full border border-[#e8e0d1]"
      />

      <section className="relative mx-auto grid w-full max-w-[1050px] items-center gap-10 rounded-[28px] border border-[#e9e4d9] bg-[#fffdf8]/85 p-6 shadow-[0_24px_80px_-45px_#183c2955] backdrop-blur-sm sm:p-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-14 lg:p-14">
        <div className="order-2 text-center lg:order-1 lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#dce5d7] bg-[#f1f4ec] px-3.5 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#42664b]">
            <FiBookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            A little detour
          </span>

          <h1 className="mt-5 font-serif text-4xl font-semibold leading-tight tracking-[-.04em] text-[#1b3023] sm:text-5xl">
            This page has turned a blank page.
          </h1>
          <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-[#617064] sm:text-base lg:mx-0">
            The link may be old, or this page may have found a new home. There
            are plenty of good reads waiting back at the marketplace.
          </p>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
            <Link
              href="/books"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#245d3d] px-5 text-sm font-semibold text-white shadow-[0_8px_20px_-10px_#163d29] transition hover:-translate-y-0.5 hover:bg-[#163d29] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]"
            >
              <FiSearch className="h-4 w-4" aria-hidden="true" />
              Browse all books
              <FiArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#d9d8cb] bg-[#fffdf8] px-5 text-sm font-semibold text-[#34463a] transition hover:border-[#a9b9a7] hover:bg-[#f4f6f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]"
            >
              <FiHome className="h-4 w-4" aria-hidden="true" />
              Back to home
            </Link>
          </div>

          <p className="mt-6 text-xs text-[#8a9388]">
            Looking for a book? Try searching by its title or author.
          </p>
        </div>

        <div
          aria-hidden="true"
          className="relative order-1 mx-auto flex min-h-[230px] w-full max-w-[390px] items-center justify-center lg:order-2 lg:min-h-[330px]"
        >
          <div className="absolute h-[220px] w-[220px] rounded-full bg-[#edf1e6] sm:h-[270px] sm:w-[270px]" />
          <span className="absolute right-[14%] top-[12%] h-3 w-3 rounded-full bg-[#d5a75d]" />
          <span className="absolute left-[14%] top-[22%] h-2 w-2 rounded-full bg-[#8da58a]" />
          <div className="relative flex h-[190px] w-[190px] items-center justify-center rounded-[30px] border border-white/80 bg-[#f7f5ec] shadow-[0_20px_45px_-28px_#183c2966] sm:h-[230px] sm:w-[230px]">
            <span className="absolute -top-5 rounded-full border border-[#e7e2d5] bg-[#fffdf8] px-4 py-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#728071] shadow-sm">
              Lost in the stacks?
            </span>
            <div className="flex items-center font-serif font-bold leading-none tracking-[-.08em] text-[#245d3d]">
              <span className="text-[92px] sm:text-[112px]">4</span>
              <span className="relative mx-[-3px] grid h-[72px] w-[72px] place-items-center rounded-full bg-[#245d3d] text-[#f8f4e8] shadow-[0_10px_22px_-12px_#163d29] sm:h-[88px] sm:w-[88px]">
                <FiBookOpen className="h-11 w-11 sm:h-[52px] sm:w-[52px]" />
              </span>
              <span className="text-[92px] sm:text-[112px]">4</span>
            </div>
            <div className="absolute bottom-5 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.2em] text-[#829080]">
              <span className="h-px w-6 bg-[#c9d2c4]" />
              page not found
              <span className="h-px w-6 bg-[#c9d2c4]" />
            </div>
          </div>
          <div className="absolute bottom-[2%] right-[4%] hidden rotate-[-7deg] rounded-xl border border-[#e6e0d4] bg-[#fffdf8] px-4 py-3 shadow-[0_12px_25px_-18px_#183c29] sm:block">
            <p className="font-serif text-xs italic text-[#516654]">
              Every good story
            </p>
            <p className="font-serif text-xs italic text-[#516654]">
              finds its way home.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
