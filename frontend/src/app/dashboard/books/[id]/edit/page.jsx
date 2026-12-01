import BookForm from "@/components/book-form";
export const metadata = { title: "Edit listing | Preloved Books" };
export default async function EditBookPage({ params }) {
  const { id } = await params;
  return <BookForm bookId={id} />;
}
