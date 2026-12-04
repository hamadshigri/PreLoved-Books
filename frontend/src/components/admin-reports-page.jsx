"use client";

import { useEffect, useState } from "react";
import { getAdminReports, setAdminReportStatus } from "@/services/api";
import { FiChevronLeft, FiChevronRight, FiFlag } from "react-icons/fi";

const reasonLabels = {
  "already-sold": "Already sold",
  "suspected-scam": "Suspected scam or fraud",
  "misleading-listing": "Misleading listing",
  other: "Other concern",
};

export default function AdminReportsPage({ token }) {
  const [reports, setReports] = useState([]);
  const [statusFilter, setStatusFilter] = useState("open");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError("");
    getAdminReports(token, { status: statusFilter, page })
      .then((data) => {
        if (ignore) return;
        setReports(data.reports || []);
        setPages(data.pagination?.pages || 1);
      })
      .catch((err) => !ignore && setError(err.message || "Could not load reports."))
      .finally(() => !ignore && setLoading(false));
    return () => { ignore = true; };
  }, [page, statusFilter, token]);

  async function changeStatus(report, status) {
    setBusyId(report._id);
    setError("");
    try {
      await setAdminReportStatus(token, report._id, status);
      if (statusFilter && status !== statusFilter) {
        setReports((items) => items.filter((item) => item._id !== report._id));
      } else {
        setReports((items) => items.map((item) => item._id === report._id ? { ...item, status } : item));
      }
    } catch (err) {
      setError(err.message || "Could not update report.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-[#e6e2d8] bg-white shadow-[0_18px_45px_-38px_#183c2944]">
      <div className="flex flex-col gap-3 border-b border-[#eeeae0] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#34463a]">
          <FiFlag className="h-4 w-4 text-[#245d3d]" aria-hidden="true" />
          Private listing reports
        </div>
        <label className="flex items-center gap-2 text-xs text-[#536258]">
          Status
          <select className="min-h-10 rounded-lg border border-[#e2e0d7] bg-[#fffefa] px-3 text-sm" value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }}>
            <option value="open">Open</option>
            <option value="reviewing">Reviewing</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
            <option value="">All reports</option>
          </select>
        </label>
      </div>
      {error && <p className="m-4 rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-3 text-sm text-[#8d332a]" role="alert">{error}</p>}
      {loading ? (
        <div className="grid min-h-48 place-items-center text-sm text-[#777c73]">Loading reports...</div>
      ) : reports.length === 0 ? (
        <div className="grid min-h-48 place-items-center px-5 text-center text-sm text-[#777c73]">No reports in this queue.</div>
      ) : (
        <div className="divide-y divide-[#f0eee8]">
          {reports.map((report) => (
            <article className="grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_auto]" key={report._id}>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="m-0 font-serif text-lg font-semibold text-[#1b3023]">{report.bookTitle}</h2>
                  <span className="rounded-full bg-[#f3e9df] px-2.5 py-1 text-[10px] font-semibold capitalize text-[#845e37]">{report.status}</span>
                </div>
                <p className="mb-2 mt-1 text-sm font-medium text-[#994239]">{reasonLabels[report.reason] || report.reason}</p>
                {report.details && <p className="mb-3 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-[#536258]">{report.details}</p>}
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-[#777c73]">
                  <span>Reported by {report.reporter?.name || "Deleted account"}{report.reporter?.email ? ` (${report.reporter.email})` : ""}</span>
                  <span>Seller: {report.seller?.name || "Deleted account"}{report.seller?.email ? ` (${report.seller.email})` : ""}</span>
                  <span>{new Date(report.createdAt).toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" })}</span>
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-[#536258] lg:self-start">
                Update status
                <select className="min-h-10 rounded-lg border border-[#e2e0d7] bg-[#fffefa] px-2 text-xs disabled:opacity-60" value={report.status} disabled={busyId === report._id} onChange={(event) => changeStatus(report, event.target.value)}>
                  <option value="open">Open</option><option value="reviewing">Reviewing</option><option value="resolved">Resolved</option><option value="dismissed">Dismissed</option>
                </select>
              </label>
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
