import Link from "next/link";
import { FiBookOpen } from "react-icons/fi";

export default function SiteFooter() {
  return (
    <footer className="bg-[#183c29] py-9 text-[#f6f5ed]" id="about">
      <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-3 px-4 sm:grid-cols-2 sm:px-8">
        <Link
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight"
          href="/"
        >
          <FiBookOpen className="h-5 w-5 text-[#ccd8c7]" aria-hidden="true" />
          <span>Preloved Books</span>
        </Link>
        <p className="m-0 text-sm italic text-[#ccd5c9] sm:text-right">
          A good book deserves another reader.
        </p>
        <nav
          className="col-span-full flex flex-wrap gap-x-6 gap-y-3 border-y border-white/15 py-4 text-xs text-[#e5e8dd]"
          aria-label="Footer navigation"
        >
          <Link className="hover:text-white" href="/books">
            Browse books
          </Link>
          <Link className="hover:text-white" href="/register">
            Start selling
          </Link>
          <a className="hover:text-white" href="mailto:hello@bookhaven.pk">
            Contact us
          </a>
          <Link className="hover:text-white" href="/privacy">
            Privacy Policy
          </Link>
          <Link className="hover:text-white" href="/terms">
            Terms and Conditions
          </Link>
        </nav>
        <small className="col-span-full text-[11px] text-[#c4cfc2]">
          © {new Date().getFullYear()} Preloved Books. Made for readers in
          Pakistan.
        </small>
      </div>
    </footer>
  );
}
