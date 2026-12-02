"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  deleteBook,
  getMyListings,
  getSessionTokenSnapshot,
  getSessionUserSnapshot,
  markBookAsSold,
  readSession,
  subscribeToSession,
  updateBook,
} from "@/services/api";
import {
  FiPlus,
  FiEdit2,
  FiCheck,
  FiTrash2,
  FiBookOpen,
  FiRefreshCw,
} from "react-icons/fi";
import AdminUsersPage from "@/components/admin-users-page";

export default function DashboardPage() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const router = useRouter();
  const hydrated = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const token = useSyncExternalStore(
    subscribeToSession,
    getSessionTokenSnapshot,
    () => "",
  );
  const userSnapshot = useSyncExternalStore(
    subscribeToSession,
    getSessionUserSnapshot,
    () => "",
  );
  let user = null;
  try {
    user = JSON.parse(userSnapshot || "null");
  } catch {
    user = null;
  }
  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    if (user?.role === "admin") return;
    getMyListings(token)
      .then((data) => setBooks(data.books))
      .catch((err) => setError(err.message || "Could not load your listings."))
      .finally(() => setLoading(false));
  }, [hydrated, router, token, user?.role]);
  async function markSold(id) {
    setBusyId(id);
    try {
      await markBookAsSold(readSession().token, id);
      setBooks((current) =>
        current.map((book) =>
          book._id === id ? { ...book, status: "sold" } : book,
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }
  async function remove(id) {
    if (!window.confirm("Delete this listing? This cannot be undone.")) return;
    setBusyId(id);
    try {
      await deleteBook(readSession().token, id);
      setBooks((current) => current.filter((book) => book._id !== id));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }
  async function markAvailable(id) {
    setBusyId(id);

    try {
      await updateBook(readSession().token, id, { status: "available" });

      setBooks((current) =>
        current.map((book) =>
          book._id === id ? { ...book, status: "available" } : book,
        ),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId("");
    }
  }
  const active = books.filter((book) => book.status === "available").length;
  const sold = books.filter((book) => book.status === "sold").length;
  const primary =
    "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white hover:bg-[#163d29] disabled:opacity-60";

  if (user?.role === "admin") return <AdminUsersPage />;

  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[1220px] px-4 py-9 sm:px-8 sm:py-14"
    >
      <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
            Your little corner of the marketplace
          </span>
          <h1 className="mb-2 mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-[39px]">
            Welcome back, {user?.name?.split(" ")[0] || "reader"}.
          </h1>
          <p className="m-0 text-sm text-[#536258]">
            Keep an eye on the books you have shared with the community.
          </p>
        </div>
        <Link className={primary} href="/dashboard/books/new">
          <FiPlus className="h-4 w-4" /> Add a book
        </Link>
      </div>
      <div className="my-7 grid grid-cols-3 gap-2.5 sm:gap-4">
        {[
          ["Total listings", books.length, "Books you have shared"],
          ["Available", active, "Waiting for a reader"],
          ["Sold", sold, "Found a new home"],
        ].map(([label, count, caption]) => (
          <article
            className="rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-3 sm:p-5"
            key={label}
          >
            <span className="block text-[10px] text-[#737d72] sm:text-xs">
              {label}
            </span>
            <strong className="my-1 block font-serif text-2xl font-semibold text-[#245d3d] sm:text-3xl">
              {count}
            </strong>
            <small className="text-[9px] text-[#737d72] sm:text-xs">
              {caption}
            </small>
          </article>
        ))}
      </div>
      <section className="rounded-xl border border-[#e6e2d9] bg-white p-4 sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
              Your bookshelf
            </span>
            <h2 className="mb-0 mt-1 font-serif text-xl font-semibold">
              My listings
            </h2>
          </div>
          <Link
            className="text-xs font-bold text-[#245d3d]"
            href="/dashboard/books/new"
          >
            <FiPlus className="mr-1 inline h-3.5 w-3.5" />
            Add another
          </Link>
        </div>
        {error && (
          <p className="rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-3 text-sm text-[#8d332a]">
            {error}
          </p>
        )}
        {loading ? (
          <div className="py-16 text-center text-sm text-[#777c73]">
            Gathering your listings...
          </div>
        ) : books.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center rounded-xl border border-dashed border-[#d9d9cc] px-6 py-12 text-center">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-[#e7eee5] text-2xl text-[#245d3d]">
              <FiBookOpen className="h-5 w-5" />
            </span>
            <h3 className="mb-1 mt-4 font-serif text-xl font-semibold">
              Your shelf is waiting
            </h3>
            <p className="mb-4 max-w-sm text-sm text-[#777c73]">
              Add your first book and give it a chance to find a new reader.
            </p>
            <Link className={primary} href="/dashboard/books/new">
              List your first book
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e6e2d8] text-[10px] uppercase tracking-wider text-[#7e857c]">
                  <th className="p-3">Book</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Condition</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr className="border-b border-[#f0eee8]" key={book._id}>
                    <td className="p-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid h-11 w-9 shrink-0 place-items-center rounded bg-[#e4d4b8] font-serif text-lg text-[#245d3d]">
                          {book.title.slice(0, 1)}
                        </span>
                        <span>
                          <strong className="block max-w-[180px] truncate text-xs">
                            {book.title}
                          </strong>
                          <small className="text-[10px] text-[#777c73]">
                            {book.author}
                          </small>
                        </span>
                      </div>
                    </td>
                    <td className="p-3">
                      Rs. {Number(book.price).toLocaleString("en-PK")}
                    </td>
                    <td className="p-3">{book.condition}</td>
                    <td className="p-3">
                      <span
                        className={
                          "rounded-full px-2 py-1 text-[10px] capitalize " +
                          (book.status === "sold"
                            ? "bg-[#f3e9df] text-[#845e37]"
                            : "bg-[#eaf1e7] text-[#3e7147]")
                        }
                      >
                        {book.status}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <Link
                          className="inline-flex items-center gap-1.5 rounded-md bg-[#eff3eb] px-2.5 py-2 text-[11px] font-semibold text-[#245d3d] transition hover:bg-[#dfe9dc]"
                          href={"/dashboard/books/" + book._id + "/edit"}
                          aria-label={"Edit " + book.title}
                        >
                          <FiEdit2 className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Edit</span>
                        </Link>
                        {book.status !== "sold" ? (
                          <button
                            className="rounded bg-[#eff3eb] px-2 cursor-pointer py-1.5 text-[10px] font-semibold text-[#245d3d]"
                            disabled={busyId === book._id}
                            onClick={() => markSold(book._id)}
                          >
                            <FiCheck
                              className="mr-1 inline h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Mark sold
                          </button>
                        ) : (
                          <button
                            className="rounded bg-[#eaf1e7] px-2 cursor-pointer py-1.5 text-[10px] font-semibold text-[#3e7147]"
                            disabled={busyId === book._id}
                            onClick={() => markAvailable(book._id)}
                          >
                            <FiRefreshCw
                              className="mr-1 inline h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                            Mark available
                          </button>
                        )}
                        <button
                          className="rounded bg-[#fff0ee] cursor-pointer px-2 py-1.5 text-[10px] font-semibold text-[#a64035]"
                          disabled={busyId === book._id}
                          onClick={() => remove(book._id)}
                        >
                          <FiTrash2
                            className="mr-1 inline h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
