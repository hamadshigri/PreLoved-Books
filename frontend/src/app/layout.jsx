import { DM_Sans, Lora, Oswald } from "next/font/google";
import "./globals.css";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import { SavedBooksProvider } from "@/components/saved-books-provider";

const dmSans = DM_Sans({ variable: "--font-dm-sans", subsets: ["latin"] });
const lora = Lora({ variable: "--font-lora", subsets: ["latin"] });
const oswald = Oswald({ variable: "--font-oswald", subsets: ["latin"] });

export const metadata = {
  title: "Preloved Books | Pre-loved books, new adventures",
  description: "Buy, sell, and share pre-loved books in Pakistan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={dmSans.variable + " " + lora.variable + " " + oswald.variable}>
      <body className="min-h-screen bg-[#f7f7ef] font-sans text-[15px] leading-[1.55] text-[#202520] selection:bg-[#5cbd55] selection:text-white">
        <a
          className="fixed left-3 top-3 z-[100] -translate-y-[180%] rounded-lg bg-[#163d29] px-4 py-3 text-white focus:translate-y-0"
          href="#main-content"
        >
          Skip to content
        </a>
        <SavedBooksProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
        </SavedBooksProvider>
      </body>
    </html>
  );
}
