import Link from "next/link";
import { FiArrowLeft, FiBookOpen } from "react-icons/fi";

export default function LegalDocument({ title, intro, sections }) {
  return (
    <main
      id="main-content"
      className="mx-auto min-h-[65vh] w-full max-w-[900px] px-4 py-10 sm:px-8 sm:py-16"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm font-semibold text-[#a84f35] hover:text-[#853b28]"
      >
        <FiArrowLeft aria-hidden="true" />
        Back to home
      </Link>

      <header className="mt-7 rounded-2xl border border-[#eadfd5] bg-[#fff8f3] p-6 sm:p-9">
        <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[.12em] text-[#a84f35]">
          <FiBookOpen aria-hidden="true" /> Preloved Books
        </span>
        <h1 className="mb-3 mt-4 font-serif text-3xl font-semibold tracking-tight text-[#34251f] sm:text-4xl">
          {title}
        </h1>
        <p className="m-0 max-w-2xl text-sm leading-7 text-[#66564e] sm:text-base">
          {intro}
        </p>
        <p className="mb-0 mt-5 text-xs text-[#806e65]">
          Last updated: December 2, 2026
        </p>
      </header>

      <div className="mt-8 space-y-7 rounded-2xl border border-[#eee7df] bg-white p-6 shadow-[0_16px_40px_-34px_#43251655] sm:p-9">
        {sections.map((section, index) => (
          <section key={section.title}>
            <h2 className="mb-2 font-serif text-xl font-semibold text-[#34251f]">
              {index + 1}. {section.title}
            </h2>
            <div className="space-y-3 text-sm leading-7 text-[#554a43]">
              {section.content.map((paragraph, paragraphIndex) => (
                <p className="m-0" key={paragraphIndex}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}

        <p className="border-t border-[#eee7df] pt-5 text-sm leading-7 text-[#554a43]">
          Questions? Contact us at{" "}
          <a className="font-semibold text-[#a84f35] underline" href="mailto:hello@bookhaven.pk">
            hello@prelovedbooks.pk
          </a>
          .
        </p>
      </div>
    </main>
  );
}
