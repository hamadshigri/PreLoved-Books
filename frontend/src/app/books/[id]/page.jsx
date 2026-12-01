import BookDetailPage from "@/components/book-detail-page";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return {
    title: "Book details | Preloved Books",
    alternates: { canonical: "/books/" + id },
  };
}

export default async function BookDetails({ params }) {
  const { id } = await params;
  return <BookDetailPage id={id} />;
}
