"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAdminListings, setAdminListingStatus } from "@/services/api";
import { FiChevronLeft, FiChevronRight, FiExternalLink, FiSearch } from "react-icons/fi";

const reasonLabels = {
  "already-sold": "Already sold",
  "suspected-scam": "Suspected scam or fraud",
  "misleading-listing": "Misleading listing",
  other: "Other concern",
};

export default function AdminListingsPage({ token }) {
  const [listings, setListings] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    getAdminListings(token, { status: statusFilter, search, page })
      .then((data) => {
        if (ignore) return;
        setListings(data.listings || []);
        setPages(data.pagination?.pages || 1);
        setTotal(data.pagination?.total || 0);
      })
      .catch((err) => !ignore && setError(err.message || "Could not load listings."))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [page, search, statusFilter, token]);

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function changeStatus(listing, status) {
    setBusyId(listing._id);
    setError("");
    try {
      await setAdminListingStatus(token, listing._id, status);
      if (statusFilter && status !== statusFilter) {
        setListings((items) => items.filter((item) => item._id !== listing._id));
        setTotal((value) => Math.max(0, value - 1));
      } else {
        setListings((items) => items.map((item) => item._id === listing._id ? { ...item, status } : item));
      }
    } catch (err) {
      setError(err.message || "Could not update listing status.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e6e2d8] bg-white shadow-[0_18px_45px_-38px_#183c2944]">
      <div className="flex flex-col gap-3 border-b border-[#eeeae0] p-4 sm:p-5">
        <form className="flex flex-col gap-2 sm:flex-row" onSubmit={submitSearch}>
          <label className="flex min-h-10 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#e2e0d7] bg-[#fffefa] px-3 text-[#788479]">
            <FiSearch aria-hidden="true" className="h-4 w-4 shrink-0" />
            <input aria-label="Search listings" className="min-w-0 flex-1 bg-transparent text-sm text-[#1b3023] outline-none placeholder:text-[#8d948d]" value={searchInput} onChange={(event) => setSearchInput(event.target.value)} placeholder="Search by title, author, or seller" />
          </label>
          <button className="min-h-10 rounded-lg bg-[#245d3d] px-4 text-sm font-semibold text-white" type="submit">Search listings</button>
          <label className="flex items-center gap-2 text-xs text-[#536258]">
            Status
            <select className="min-h-10 rounded-lg border border-[#e2e0d7] bg-[#fffefa] px-3 text-sm" value={statusFilter} onChange={(event) => { setPage(1); setStatusFilter(event.target.value); }}>
              <option value="">All listings</option><option value="available">Available</option><option value="sold">Sold</option>
            </select>
          </label>
        </form>
        <p className="m-0 text-xs text-[#777c73]">{total} {total === 1 ? "listing" : "listings"}. Review reports and set the listing status based on the evidence.</p>
      </div>
      {error && <p className="m-4 rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-3 text-sm text-[#8d332a]" role="alert">{error}</p>}
      {loading ? (
        <div className="grid min-h-48 place-items-center text-sm text-[#777c73]">Loading listings...</div>
      ) : listings.length === 0 ? (
        <div className="grid min-h-48 place-items-center px-5 text-center text-sm text-[#777c73]">No listings found.</div>
      ) : (
        <div className="divide-y divide-[#f0eee8]">
          {listings.map((listing) => (
            <article key={listing._id} className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_auto]">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="m-0 font-serif text-lg font-semibold text-[#1b3023]">{listing.title}</h2>
                  <span className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${listing.status === "sold" ? "bg-[#f3e9df] text-[#845e37]" : "bg-[#eff3eb] text-[#245d3d]"}`}>{listing.status === "sold" ? "Sold" : "Available"}</span>
                  <Link className="inline-flex items-center gap-1 text-xs font-semibold text-[#245d3d] hover:underline" href={`/books/${encodeURIComponent(listing.slug || listing._id)}`} target="_blank">View listing <FiExternalLink aria-hidden="true" /></Link>
                </div>
                <p className="mb-2 mt-1 text-xs text-[#536258]">by {listing.author} · Rs. {Number(listing.price).toLocaleString("en-PK")} · {listing.category}</p>
                <p className="mb-3 text-xs text-[#777c73]">Seller: {listing.seller?.name || "Unknown seller"}{listing.seller?.email ? ` (${listing.seller.email})` : ""} · Listed {new Date(listing.createdAt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</p>
                <div className="rounded-lg bg-[#fffefa] p-3">
                  <p className="m-0 text-xs font-semibold text-[#34463a]">Reports: {listing.reportSummary?.count || 0}</p>
                  {listing.reportSummary?.recent?.length ? (
                    <ul className="mb-0 mt-2 grid gap-2 pl-4 text-xs leading-5 text-[#536258]">
                      {listing.reportSummary.recent.map((report, index) => <li key={`${report._id || report.createdAt}-${index}`}><strong>{reasonLabels[report.reason] || report.reason}</strong>{report.details ? ` — ${report.details}` : ""}<span className="ml-1 text-[#858b82]">({report.status})</span></li>)}
                    </ul>
                  ) : <p className="mb-0 mt-1 text-xs text-[#777c73]">No reports submitted for this listing.</p>}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 lg:flex-col lg:items-stretch">
                {listing.status === "available" ? (
                  <button className="min-h-10 rounded-lg cursor-pointer bg-[#d97757] px-4 text-sm font-semibold text-white disabled:opacity-60" type="button" disabled={busyId === listing._id} onClick={() => changeStatus(listing, "sold")}>{busyId === listing._id ? "Saving..." : "Mark as sold"}</button>
                ) : (
                  <button className="min-h-10 rounded-lg border cursor-pointer border-[#dce5d7] px-4 text-sm font-semibold text-[#245d3d] disabled:opacity-60" type="button" disabled={busyId === listing._id} onClick={() => changeStatus(listing, "available")}>{busyId === listing._id ? "Saving..." : "Mark available"}</button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between border-t border-[#eeeae0] px-4 py-4 sm:px-5">
        <p className="m-0 text-xs text-[#777c73]">Page {page} of {pages}</p>
        <div className="flex gap-2">
          <button className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#e2e0d7] px-3 text-xs font-semibold disabled:opacity-40" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} type="button"><FiChevronLeft />Previous</button>
          <button className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#e2e0d7] px-3 text-xs font-semibold disabled:opacity-40" disabled={page >= pages || loading} onClick={() => setPage((value) => value + 1)} type="button">Next<FiChevronRight /></button>
        </div>
      </div>
    </section>
  );
}
