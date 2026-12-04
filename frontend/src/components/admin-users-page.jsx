"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  getAdminUsers,
  getSessionTokenSnapshot,
  getSessionUserSnapshot,
  setUserActiveStatus,
  subscribeToSession,
} from "@/services/api";
import {
  FiChevronLeft,
  FiChevronRight,
  FiBookOpen,
  FiFlag,
  FiSearch,
  FiShield,
  FiUsers,
} from "react-icons/fi";
import AdminReportsPage from "@/components/admin-reports-page";
import AdminListingsPage from "@/components/admin-listings-page";

export default function AdminUsersPage() {
  const [section, setSection] = useState("users");
  const [users, setUsers] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");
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

  let currentUser = null;
  try {
    currentUser = JSON.parse(userSnapshot || "null");
  } catch {
    currentUser = null;
  }

  useEffect(() => {
    if (!hydrated) return;
    if (!token) {
      router.replace("/login");
      return;
    }
    if (currentUser?.role !== "admin") {
      router.replace("/dashboard");
      return;
    }
    if (section !== "users") return;

    let ignore = false;
    setLoading(true);
    setError("");

    getAdminUsers(token, { search, page })
      .then((data) => {
        if (ignore) return;
        setUsers(data.users || []);
        setPages(data.pagination?.pages || 1);
        setTotal(data.pagination?.total || 0);
      })
      .catch((requestError) => {
        if (!ignore) {
          setError(requestError.message || "Could not load user accounts.");
        }
      })
      .finally(() => {
        if (!ignore) setLoading(false);
      });

    return () => {
      ignore = true;
    };
  }, [currentUser?.role, hydrated, page, router, search, section, token]);

  function submitSearch(event) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  async function toggleUserStatus(user) {
    const nextIsActive = !user.isActive;
    if (
      user.isActive &&
      !window.confirm(
        `Suspend ${user.name}? Their next authenticated request will be rejected.`,
      )
    ) {
      return;
    }

    setBusyId(user._id);
    setError("");
    try {
      await setUserActiveStatus(token, user._id, nextIsActive);
      setUsers((current) =>
        current.map((item) =>
          item._id === user._id ? { ...item, isActive: nextIsActive } : item,
        ),
      );
    } catch (requestError) {
      setError(requestError.message || "Could not update this account.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <main
      id="main-content"
      className="mx-auto min-h-[65vh] w-full max-w-[1220px] px-4 py-9 sm:px-8 sm:py-14"
    >
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
            <FiShield className="h-3.5 w-3.5" aria-hidden="true" />
            Marketplace administration
          </span>
          <h1 className="mb-2 mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-[39px]">
            {section === "users" ? "User accounts" : section === "reports" ? "Listing reports" : "Book listings"}
          </h1>
          <p className="m-0 text-sm text-[#536258]">
            {section === "users"
              ? "Review member accounts and manage access to the marketplace."
              : section === "reports"
                ? "Review buyer reports privately and record the outcome."
                : "Review every listing, inspect its reports, and decide whether it is available or sold."}
          </p>
        </div>
        {section === "users" && <div className="inline-flex items-center gap-2 self-start rounded-xl border border-[#e6e2d8] bg-white px-4 py-3 text-sm font-semibold text-[#34463a] sm:self-auto">
          <FiUsers className="h-4 w-4 text-[#245d3d]" aria-hidden="true" />
          {total} {total === 1 ? "account" : "accounts"}
        </div>}
      </div>

      <div className="mb-4 flex gap-2" role="tablist" aria-label="Administration sections">
        <button type="button" role="tab" aria-selected={section === "users"} onClick={() => setSection("users")} className={`inline-flex min-h-10 items-center gap-2 rounded-lg px-4 text-sm cursor-pointer font-semibold ${section === "users" ? "bg-[#245d3d] text-white" : "border border-[#e2e0d7] bg-white text-[#34463a]"}`}><FiUsers aria-hidden="true" /> Users</button>
        <button type="button" role="tab" aria-selected={section === "reports"} onClick={() => { setSection("reports"); setPage(1); }} className={`inline-flex min-h-10 items-center gap-2 cursor-pointer rounded-lg px-4 text-sm font-semibold ${section === "reports" ? "bg-[#245d3d] text-white" : "border border-[#e2e0d7] bg-white text-[#34463a]"}`}><FiFlag aria-hidden="true" /> Reports</button>
        <button type="button" role="tab" aria-selected={section === "listings"} onClick={() => { setSection("listings"); setPage(1); }} className={`inline-flex min-h-10 items-center gap-2 cursor-pointer rounded-lg px-4 text-sm font-semibold ${section === "listings" ? "bg-[#245d3d] text-white" : "border border-[#e2e0d7] bg-white text-[#34463a]"}`}><FiBookOpen aria-hidden="true" /> Listings</button>
      </div>

      {section === "reports" ? <AdminReportsPage token={token} /> : section === "listings" ? <AdminListingsPage token={token} /> : <section className="overflow-hidden rounded-2xl border border-[#e6e2d8] bg-white shadow-[0_18px_45px_-38px_#183c2944]">
        <div className="border-b border-[#eeeae0] p-4 sm:p-5">
          <form
            className="flex flex-col gap-2 sm:flex-row"
            onSubmit={submitSearch}
          >
            <label className="flex min-h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#e2e0d7] bg-[#fffefa] px-3 text-[#788479] focus-within:outline-2 focus-within:outline-[#84a888]">
              <FiSearch className="h-4 w-4 shrink-0" aria-hidden="true" />
              <input
                className="min-w-0 flex-1 bg-transparent text-sm text-[#1b3023] outline-none placeholder:text-[#8d948d]"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by name, email, or phone"
                aria-label="Search user accounts"
              />
            </label>
            <button
              className="inline-flex min-h-11 items-center cursor-pointer justify-center gap-2 rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white transition hover:bg-[#163d29]"
              type="submit"
            >
              <FiSearch className="h-4 w-4" aria-hidden="true" />
              Search users
            </button>
          </form>
        </div>

        {error && (
          <p
            className="m-4 rounded-lg border border-[#ebcac5] bg-[#fff5f2] p-3 text-sm text-[#8d332a] sm:m-5"
            role="alert"
          >
            {error}
          </p>
        )}

        {loading ? (
          <div className="grid min-h-52 place-items-center text-sm text-[#777c73]">
            Loading user accounts...
          </div>
        ) : users.length === 0 ? (
          <div className="grid min-h-52 place-items-center px-5 text-center">
            <div>
              <h2 className="font-serif text-xl font-semibold text-[#1b3023]">
                No accounts found
              </h2>
              <p className="mt-2 text-sm text-[#777c73]">
                Try another name, email address, or phone number.
              </p>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[#e6e2d8] bg-[#fffefa] text-[10px] uppercase tracking-wider text-[#7e857c]">
                  <th className="px-4 py-3 font-semibold sm:px-5">User</th>
                  <th className="px-4 py-3 font-semibold sm:px-5">Phone</th>
                  <th className="px-4 py-3 font-semibold sm:px-5">Joined</th>
                  <th className="px-4 py-3 font-semibold sm:px-5">Role</th>
                  <th className="px-4 py-3 font-semibold sm:px-5">Status</th>
                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    Access
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr className="border-b border-[#f0eee8] last:border-0" key={user._id}>
                    <td className="px-4 py-4 sm:px-5">
                      <strong className="block font-semibold text-[#1b3023]">
                        {user.name}
                      </strong>
                      <span className="mt-1 block text-xs text-[#777c73]">
                        {user.email}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-xs text-[#536258] sm:px-5">
                      {user.phone || "—"}
                    </td>
                    <td className="px-4 py-4 text-xs text-[#536258] sm:px-5">
                      {user.createdAt
                        ? new Date(user.createdAt).toLocaleDateString("en-PK", {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-4 sm:px-5">
                      <span
                        className={
                          "rounded-full px-2.5 py-1 text-[10px] font-semibold capitalize " +
                          (user.role === "admin"
                            ? "bg-[#f3e9df] text-[#845e37]"
                            : "bg-[#eff3eb] text-[#245d3d]")
                        }
                      >
                        {user.role || "user"}
                      </span>
                    </td>
                    <td className="px-4 py-4 sm:px-5">
                      <span
                        className={
                          "inline-flex items-center gap-1.5 text-xs font-medium " +
                          (user.isActive ? "text-[#3e7147]" : "text-[#a64035]")
                        }
                      >
                        <span
                          className={
                            "h-1.5 w-1.5 rounded-full " +
                            (user.isActive ? "bg-[#3e7147]" : "bg-[#a64035]")
                          }
                        />
                        {user.isActive ? "Active" : "Suspended"}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-right sm:px-5">
                      {user.role === "admin" ? (
                        <span className="text-xs text-[#777c73]">
                          Admin account
                        </span>
                      ) : (
                        <button
                          className={
                            "min-h-9 rounded-lg border px-3 cursor-pointer text-xs font-semibold transition disabled:cursor-wait disabled:opacity-60 " +
                            (user.isActive
                              ? "border-[#ebcac5] text-[#933c31] hover:bg-[#fff5f2]"
                              : "border-[#dce5d7] text-[#245d3d] hover:bg-[#eff3eb]")
                          }
                          type="button"
                          disabled={busyId === user._id}
                          onClick={() => toggleUserStatus(user)}
                        >
                          {busyId === user._id
                            ? "Saving..."
                            : user.isActive
                              ? "Suspend"
                              : "Restore access"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex flex-col gap-3 border-t border-[#eeeae0] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <p className="m-0 text-xs text-[#777c73]">
            Page {page} of {pages}
          </p>
          <div className="flex gap-2">
            <button
              className="inline-flex min-h-9 items-center cursor-pointer gap-1 rounded-lg border border-[#e2e0d7] px-3 text-xs font-semibold text-[#34463a] transition hover:bg-[#fffefa] disabled:opacity-40"
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => Math.max(1, current - 1))}
            >
              <FiChevronLeft className="h-4 w-4" aria-hidden="true" />
              Previous
            </button>
            <button
              className="inline-flex min-h-9 items-center gap-1 cursor-pointer rounded-lg border border-[#e2e0d7] px-3 text-xs font-semibold text-[#34463a] transition hover:bg-[#fffefa] disabled:opacity-40"
              type="button"
              disabled={page >= pages || loading}
              onClick={() => setPage((current) => Math.min(pages, current + 1))}
            >
              Next
              <FiChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>}
    </main>
  );
}
