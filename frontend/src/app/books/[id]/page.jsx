import BookDetailPage from "@/components/book-detail-page";
import { notFound } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function generateMetadata({ params }) {
  const { id } = await params;
  return {
    title: "Book details | Preloved Books",
    alternates: { canonical: "/books/" + id },
  };
}

export default async function BookDetails({ params }) {
  const { id } = await params;

  if (API_URL) {
    let response;

    try {
      response = await fetch(
        API_URL + "/api/books/" + encodeURIComponent(id),
        { cache: "no-store" },
      );
    } catch {
      // Leave connection errors to the book page's own recovery UI.
    }

    if (response?.status === 404) notFound();
  }

  return <BookDetailPage id={id} />;
}
