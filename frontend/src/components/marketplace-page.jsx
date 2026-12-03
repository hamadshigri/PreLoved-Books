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

function buildSearchSuggestions(books, query) {
  const normalizedQuery = query.trim().toLowerCase();
  const seen = new Set();
  const suggestions = [];

  for (const book of books || []) {
    for (const suggestion of [
      { type: "Book", value: book.title },
      { type: "Author", value: book.author },
    ]) {
      if (!suggestion.value) continue;

      const key = suggestion.type + ":" + suggestion.value.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      suggestions.push(suggestion);
    }
  }

  return suggestions
    .sort((first, second) => {
      const firstStarts = first.value.toLowerCase().startsWith(normalizedQuery);
      const secondStarts = second.value.toLowerCase().startsWith(normalizedQuery);
      return Number(secondStarts) - Number(firstStarts);
    })
    .slice(0, 6);
}

export default function MarketplacePage({
  initialFilters: providedFilters = initialFilters,
}) {
  const [filters, setFilters] = useState(providedFilters);
  const [appliedFilters, setAppliedFilters] = useState(providedFilters);
  const [books, setBooks] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 1,
    hasMore: false,
  });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [loadMoreError, setLoadMoreError] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [searchSuggestionsLoading, setSearchSuggestionsLoading] = useState(false);
  const [searchSuggestionsOpen, setSearchSuggestionsOpen] = useState(false);
  async function loadBooks(values = filters) {
    setLoading(true);
    setError("");
    setLoadMoreError("");
    setAppliedFilters(values);
    try {
      const data = await getAvailableBooks(values, { page: 1, limit: 8 });
      setBooks(data.books);
      setPagination(data.pagination || {
        page: 1,
        limit: 8,
        total: data.count || data.books.length,
        pages: 1,
        hasMore: false,
      });
    } catch (err) {
      setError(err.message || "Could not load listings.");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    getAvailableBooks(providedFilters)
      .then((data) => {
        setBooks(data.books);
        setAppliedFilters(providedFilters);
        setPagination(data.pagination || {
          page: 1,
          limit: 8,
          total: data.count || data.books.length,
          pages: 1,
          hasMore: false,
        });
      })
      .catch((err) => setError(err.message || "Could not load listings."))
      .finally(() => setLoading(false));
  }, [providedFilters]);

  async function loadMoreBooks() {
    if (!pagination.hasMore || loadingMore) return;

    setLoadingMore(true);
    setLoadMoreError("");
    try {
      const data = await getAvailableBooks(appliedFilters, {
        page: pagination.page + 1,
        limit: pagination.limit,
      });
      setBooks((current) => [...current, ...data.books]);
      setPagination(data.pagination);
    } catch (err) {
      setLoadMoreError(err.message || "Could not load more books.");
    } finally {
      setLoadingMore(false);
    }
  }

  useEffect(() => {
    const query = filters.search.trim();
    if (query.length < 2) {
      setSearchSuggestions([]);
      setSearchSuggestionsLoading(false);
      return;
    }

    let ignore = false;
    const timeoutId = setTimeout(async () => {
      setSearchSuggestionsLoading(true);
      try {
        const data = await getAvailableBooks({ search: query });
        if (!ignore) {
          setSearchSuggestions(buildSearchSuggestions(data.books, query));
        }
      } catch {
        if (!ignore) setSearchSuggestions([]);
      } finally {
        if (!ignore) setSearchSuggestionsLoading(false);
      }
    }, 250);

    return () => {
      ignore = true;
      clearTimeout(timeoutId);
    };
  }, [filters.search]);

  function change(event) {
    setFilters((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    if (event.target.name === "search") setSearchSuggestionsOpen(true);
  }
  function submit(event) {
    event.preventDefault();
    setSearchSuggestionsOpen(false);
    loadBooks(filters);
  }
  function selectSearchSuggestion(suggestion) {
    const nextFilters = { ...filters, search: suggestion.value };
    setFilters(nextFilters);
    setSearchSuggestionsOpen(false);
    loadBooks(nextFilters);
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
        <div className="relative min-w-0 flex-1">
          <label className="flex min-h-12 min-w-0 items-center gap-3 rounded-lg border border-[#e6e2d8] bg-white px-3 text-[#788479]">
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
            onFocus={() => setSearchSuggestionsOpen(true)}
            onBlur={() => setSearchSuggestionsOpen(false)}
            placeholder="Search by title or author..."
            aria-label="Search by title or author"
            aria-autocomplete="list"
            aria-expanded={
              searchSuggestionsOpen &&
              (searchSuggestionsLoading || searchSuggestions.length > 0)
            }
            aria-controls="book-search-suggestions"
          />
          <kbd className="rounded border border-[#e8e5dc] px-1.5 text-[10px]">
            ↵
          </kbd>
          </label>
          {searchSuggestionsOpen &&
            filters.search.trim().length >= 2 &&
            (searchSuggestionsLoading || searchSuggestions.length > 0) && (
              <ul
                className="absolute left-0 right-0 top-[calc(100%+6px)] z-30 m-0 max-h-72 list-none overflow-y-auto rounded-xl border border-[#e6e2d8] bg-[#fffdf8] p-1.5 shadow-[0_14px_32px_#1b302322]"
                id="book-search-suggestions"
                role="listbox"
                aria-label="Book and author search suggestions"
              >
                {searchSuggestionsLoading && searchSuggestions.length === 0 ? (
                  <li className="px-3 py-3 text-xs text-[#777c73]" role="status">
                    Finding matching books...
                  </li>
                ) : (
                  searchSuggestions.map((suggestion) => (
                    <li key={suggestion.type + suggestion.value}>
                      <button
                        className="flex min-h-12 w-full items-center gap-3 rounded-lg px-3 text-left transition hover:bg-[#eff3eb]"
                        type="button"
                        role="option"
                        aria-selected="false"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectSearchSuggestion(suggestion)}
                      >
                        <span className="min-w-14 rounded-full bg-[#edf1e8] px-2 py-1 text-center text-[9px] font-bold uppercase tracking-wide text-[#4e7058]">
                          {suggestion.type}
                        </span>
                        <span className="truncate text-sm font-medium text-[#34463a]">
                          {suggestion.value}
                        </span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            )}
        </div>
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
            className="mt-1 min-h-11 w-full rounded-lg cursor-pointer bg-[#245d3d] text-sm font-semibold text-white transition hover:bg-[#163d29] disabled:opacity-60"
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
                  : `Showing ${books.length} of ${pagination.total} ${pagination.total === 1 ? "book" : "books"}`}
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
          {!loading && !error && pagination.hasMore && (
            <div className="mt-8 flex flex-col items-center gap-3">
              {loadMoreError && (
                <p className="m-0 text-sm text-[#933c31]" role="alert">
                  {loadMoreError}
                </p>
              )}
              <button
                className="inline-flex min-h-11 items-center cursor-pointer justify-center gap-2 rounded-lg border border-[#d7d2c7] bg-white px-6 text-sm font-semibold text-[#34463a] transition hover:border-[#245d3d] hover:bg-[#f3f6ef] disabled:cursor-wait disabled:opacity-60"
                type="button"
                onClick={loadMoreBooks}
                disabled={loadingMore}
              >
                {loadingMore && (
                  <FiRefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                {loadingMore ? "Loading books..." : "Load more books"}
              </button>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
