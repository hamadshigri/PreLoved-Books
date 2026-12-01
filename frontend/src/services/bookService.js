const API_URL = process.env.NEXT_PUBLIC_API_URL;

export async function getAvailableBooks() {
  if (!API_URL) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured.");
  }

  const response = await fetch(`${API_URL}/api/books`);

  if (!response.ok) {
    throw new Error("Could not load book.");
  }

  return response.json();
}
