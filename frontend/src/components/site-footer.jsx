import Link from "next/link";
import { FiArrowUpRight, FiBookOpen, FiMail } from "react-icons/fi";

export default function SiteFooter() {
  return (
    <footer className="relative overflow-hidden bg-[#071c19] text-[#f3f4ed]" id="about">
      <div className="pointer-events-none absolute inset-0 opacity-[.08]" aria-hidden="true" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, #c6e0c4 1px, transparent 0)", backgroundSize: "20px 20px" }} />
      <div className="relative mx-auto grid w-full max-w-[1320px] gap-10 px-5 py-14 sm:px-8 sm:py-16 md:grid-cols-[1.5fr_1fr_1fr_1.2fr]">
        <div>
          <Link className="inline-flex items-center gap-2 text-xl font-bold tracking-tight" href="/">
            <FiBookOpen className="h-6 w-6 text-[#83df6d]" aria-hidden="true" />
            <span>Preloved Books</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-6 text-[#c1ccc5]">
            Good books deserve another reader. Browse, list, and connect with readers across Pakistan.
          </p>
          <a className="mt-4 inline-flex items-center gap-2 text-xs text-[#d4ddd6] transition hover:text-[#8be477]" href="mailto:hello@bookhaven.pk">
            <FiMail aria-hidden="true" /> hello@bookhaven.pk <FiArrowUpRight aria-hidden="true" />
          </a>
        </div>
        <nav className="grid content-start gap-3 text-sm" aria-label="Marketplace links">
          <h2 className="mb-1 font-display text-lg font-semibold uppercase tracking-wide">Marketplace</h2>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/books">Browse books</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/dashboard/books/new">List a book</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/#categories">Categories</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/#how-it-works">How it works</Link>
        </nav>
        <nav className="grid content-start gap-3 text-sm" aria-label="Account links">
          <h2 className="mb-1 font-display text-lg font-semibold uppercase tracking-wide">Your account</h2>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/profile">Profile</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/dashboard">My listings</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/saved-books">Saved books</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/login">Log in</Link>
        </nav>
        <nav className="grid content-start gap-3 text-sm" aria-label="Legal links">
          <h2 className="mb-1 font-display text-lg font-semibold uppercase tracking-wide">Information</h2>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/privacy">Privacy Policy</Link>
          <Link className="text-[#c1ccc5] hover:text-[#8be477]" href="/terms">Terms and Conditions</Link>
          <p className="mt-2 text-xs leading-5 text-[#92a29a]">A community marketplace for second-hand books. Buyers and sellers connect directly.</p>
        </nav>
      </div>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex w-full max-w-[1320px] flex-col gap-2 px-5 py-5 text-[11px] text-[#9cab9f] sm:px-8 md:flex-row md:items-center md:justify-between">
          <small>© {new Date().getFullYear()} Preloved Books. Made for readers in Pakistan.</small>
          <span>Pass a story on. Find another one.</span>
        </div>
      </div>
    </footer>
  );
}
