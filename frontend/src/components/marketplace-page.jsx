"use client";

import { useEffect, useState } from "react";
import BookGrid from "@/components/book-grid";
import { getAvailableBooks } from "@/services/api";
import {
  FiSearch,
  FiSliders,
  FiX,
  FiRefreshCw,
  FiBookOpen,
} from "react-icons/fi";

const initialFilters = {
  search: "",
  category: "",
  condition: "",
  minPrice: "",
  maxPrice: "",
  sortBy: "newest",
};

export default function MarketplacePage({
  initialFilters: providedFilters = initialFilters,
}) {
  const [filters, setFilters] = useState(providedFilters);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  async function loadBooks(values = filters) {
    setLoading(true);
    setError("");
    try {
      const data = await getAvailableBooks(values);
      setBooks(data.books);
    } catch (err) {
      setError(err.message || "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    getAvailableBooks(providedFilters)
      .then((data) => setBooks(data.books))
      .catch((err) => setError(err.message || "Could not load listings."))
      .finally(() => setLoading(false));
  }, [providedFilters]);
  function change(event) {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }
  function submit(event) {
    event.preventDefault();
    loadBooks(filters);
  }
  function changeSort(event) {
    const nextFilters = { ...filters, sortBy: event.target.value };
    setFilters(nextFilters);
    loadBooks(nextFilters);
  }
  function clearFilters() {
    setFilters(initialFilters);
    loadBooks(initialFilters);
  }

  const fieldClass =
    "mt-1 min-h-10 w-full rounded-md border border-[#dfded5] bg-white px-3 text-sm text-[#1b3023] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]";
  return (
    <main
      id="main-content"
      className="mx-auto w-full max-w-[1284px] px-4 pb-16 pt-8 sm:px-8 sm:pt-12"
    >
      <div className="mb-7 flex items-end justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
            A shelf full of possibility
          </span>
          <h1 className="mb-2 mt-2 font-serif text-4xl font-semibold leading-tight tracking-tight sm:text-[45px]">
            Books for another chapter.
          </h1>
          <p className="m-0 text-sm text-[#536258]">
            Find pre-loved reads looking for a new home.
          </p>
        </div>
        <span
          className="mr-5 grid h-12 w-12 place-items-center rounded-full bg-[#e9efe5] text-[#4e7058]"
          aria-hidden="true"
        >
          <FiBookOpen className="h-6 w-6" />
        </span>
      </div>
      <form
        className="mb-8 flex max-w-[720px] flex-col gap-2 sm:flex-row"
        onSubmit={submit}
      >
        <label className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-lg border border-[#e6e2d8] bg-white px-3 text-[#788479]">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 place-items-center rounded-md bg-[#eff3eb] text-[#245d3d]"
          >
            <FiSearch className="h-4 w-4" />
          </span>
          <input
            className="min-w-0 flex-1 border-0 bg-transparent text-sm text-[#1b3023] outline-none placeholder:text-[#8d948d]"
            name="search"
            value={filters.search}
            onChange={change}
            placeholder="Search by title or author..."
            aria-label="Search by title or author"
          />
          <kbd className="rounded border border-[#e8e5dc] px-1.5 text-[10px]">
            ↵
          </kbd>
        </label>
        <button
          className="min-h-12 rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white transition hover:bg-[#163d29] disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          <FiSearch className="mr-2 inline h-4 w-4" />
          {loading ? "Searching..." : "Search books"}
        </button>
      </form>
      <div className="grid items-start gap-6 lg:grid-cols-[230px_minmax(0,1fr)]">
        <aside className="rounded-xl border border-[#e6e2d8] bg-[#fffefa] p-4 lg:sticky lg:top-5">
          <div className="flex items-center justify-between border-b border-[#eeeae0] pb-3">
            <h2 className="m-0 inline-flex items-center gap-2 font-serif text-lg font-semibold">
              <FiSliders className="h-4 w-4 text-[#4e7058]" />
              Filters
            </h2>
            <button
              type="button"
              className="text-xs font-semibold text-[#245d3d] hover:underline"
              onClick={clearFilters}
            >
              <FiX className="mr-1 inline h-3.5 w-3.5" />
              Clear all
            </button>
          </div>
          <fieldset className="border-b border-[#eeeae0] py-4">
            <legend className="mb-2 text-xs font-bold">Category</legend>
            <select
              className={fieldClass}
              name="category"
              value={filters.category}
              onChange={change}
            >
              <option value="">All categories</option>
              <option>Fiction</option>
              <option>Academic</option>
              <option>Business</option>
              <option>Self Help</option>
              <option>Comics</option>
              <option>Horror</option>
              <option>History</option>
              <option>Politics</option>
              <option>Philosophy</option>
            </select>
          </fieldset>
          <fieldset className="border-b border-[#eeeae0] py-4">
            <legend className="mb-2 flex w-full justify-between text-xs font-bold">
              Price range{" "}
              <span className="font-normal text-[#777c73]">PKR</span>
            </legend>
            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] text-[#777c73]">
                Min
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  name="minPrice"
                  value={filters.minPrice}
                  onChange={change}
                  placeholder="0"
                />
              </label>
              <label className="text-[11px] text-[#777c73]">
                Max
                <input
                  className={fieldClass}
                  type="number"
                  min="0"
                  name="maxPrice"
                  value={filters.maxPrice}
                  onChange={change}
                  placeholder="Any"
                />
              </label>
            </div>
          </fieldset>
          <fieldset className="py-4">
            <legend className="mb-2 text-xs font-bold">Condition</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-1">
              {["Like New", "Very Good", "Good", "Acceptable"].map((item) => (
                <label
                  className="flex min-h-8 items-center gap-2 text-xs text-[#4e5a50]"
                  key={item}
                >
                  <input
                    className="accent-[#245d3d]"
                    type="radio"
                    name="condition"
                    value={item}
                    checked={filters.condition === item}
                    onChange={change}
                  />
                  {item}
                </label>
              ))}
            </div>
            <button
              className="mt-2 text-xs font-semibold text-[#245d3d] hover:underline"
              type="button"
              onClick={() =>
                setFilters((current) => ({ ...current, condition: "" }))
              }
            >
              Any condition
            </button>
          </fieldset>
          <button
            className="mt-1 min-h-11 w-full rounded-lg bg-[#245d3d] text-sm font-semibold text-white transition hover:bg-[#163d29] disabled:opacity-60"
            type="button"
            onClick={() => loadBooks(filters)}
            disabled={loading}
          >
            Apply filters
          </button>
        </aside>
        <section className="min-w-0" aria-live="polite">
          <div className="mb-3 flex min-h-11 flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-sm font-bold">
                {loading
                  ? "Finding books…"
                  : books.length + (books.length === 1 ? " book" : " books")}
              </span>
              <span className="ml-1 text-xs text-[#777c73]">
                ready for a new home
              </span>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#526052]">
              Sort by
              <select
                className="min-h-10 rounded-md border border-[#e6e2d8] bg-white px-3 pr-8 text-xs text-[#1b3023] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]"
                name="sortBy"
                value={filters.sortBy || "newest"}
                onChange={changeSort}
                aria-label="Sort books"
              >
                <option value="newest">Newest first</option>
                <option value="price-low">Price: low to high</option>
                <option value="price-high">Price: high to low</option>
              </select>
            </label>
          </div>
          {error ? (
            <div
              className="rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-4 text-sm text-[#8d332a]"
              role="alert"
            >
              <p>{error}</p>
              <button
                className="rounded-lg border border-[#b6b9ae] px-4 py-2 text-sm"
                onClick={() => loadBooks(filters)}
              >
                <FiRefreshCw className="mr-2 inline h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 6 }, (_, index) => (
                <div
                  className="animate-pulse rounded-xl border border-[#e6e2d8] bg-white p-2"
                  key={index}
                >
                  <span className="mb-3 block h-[190px] rounded-md bg-[#ece9e0]" />
                  <i className="mb-2 block h-2 rounded bg-[#ece9e0]" />
                  <i className="block h-2 w-3/5 rounded bg-[#ece9e0]" />
                </div>
              ))}
            </div>
          ) : (
            <div className="[&>div]:grid-cols-2 [&>div]:gap-3 sm:[&>div]:grid-cols-3 xl:[&>div]:grid-cols-4">
              <BookGrid books={books} />
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
