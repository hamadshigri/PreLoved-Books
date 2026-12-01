import MarketplacePage from "@/components/marketplace-page";

export const metadata = { title: "Browse books | Preloved Books" };
export default async function BooksPage({ searchParams }) {
  const params = await searchParams;
  const initialFilters = {
    search: params?.search || "",
    category: params?.category || "",
    condition: params?.condition || "",
    minPrice: params?.minPrice || "",
    maxPrice: params?.maxPrice || "",
    sortBy: params?.sortBy || "newest",
  };
  return <MarketplacePage initialFilters={initialFilters} />;
}
