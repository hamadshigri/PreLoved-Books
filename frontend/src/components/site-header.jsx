"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  clearSession,
  getSessionTokenSnapshot,
  getSessionUserSnapshot,
  subscribeToSession,
} from "@/services/api";
import {
  FiBookOpen,
  FiSearch,
  FiUser,
  FiChevronDown,
  FiLogOut,
  FiShield,
  FiHeart,
} from "react-icons/fi";

export default function SiteHeader() {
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
  const router = useRouter();
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef(null);

  useEffect(() => {
    if (!accountMenuOpen) return;

    function handlePointerDown(event) {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") setAccountMenuOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [accountMenuOpen]);

  function handleLogout() {
    setAccountMenuOpen(false);
    clearSession();
    router.push("/");
  }

  const navLink =
    "relative py-2 text-[13px] font-medium text-[#353a35] transition-colors hover:text-[#4e9e43]";
  const actionButton =
    "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-[#7ee36b] px-4 text-xs font-semibold text-[#173820] shadow-sm transition hover:bg-[#91ed80] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5cb84d]";
  return (
    <header className="sticky top-0 z-50 border-b border-[#e8e8e2] bg-white shadow-[0_3px_12px_#18231908]">
      <div className="mx-auto flex h-[70px] w-full max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-7">
        <Link
          className="inline-flex shrink-0 items-center gap-2 text-[19px] font-bold tracking-[-.04em] text-[#262b27]"
          href="/"
          aria-label="Preloved Books home"
        >
          <span
            className="grid h-[28px] w-[28px] place-items-center text-[#303a33]"
            aria-hidden="true"
          >
            <FiBookOpen className="h-6 w-6" />
          </span>
          <span>Preloved Books</span>
        </Link>
        <nav
          className="ml-2 hidden items-center gap-5 lg:flex xl:gap-8"
          aria-label="Main navigation"
        >
          <Link className={navLink} href="/">
            Home
          </Link>
          <Link className={navLink} href="/books">
            Browse Books
          </Link>
          <Link className={navLink} href="/#categories">
            Categories
          </Link>
          <Link className={navLink} href="/#how-it-works">
            How it works
          </Link>
          <Link className={navLink} href="/#about">
            Contact
          </Link>
        </nav>
        <form
          action="/books"
          role="search"
          className="hidden h-10 w-[180px] items-center gap-2 rounded-full border border-[#e5e6e0] px-3 xl:flex"
        >
          <input
            className="min-w-0 flex-1 bg-transparent text-xs text-[#353a35] outline-none placeholder:text-[#92978f]"
            type="search"
            name="search"
            placeholder="Search books"
            aria-label="Search books"
          />
          <button className="grid h-7 w-7 place-items-center text-[#717a71] hover:text-[#4e9e43]" type="submit" aria-label="Submit book search">
            <FiSearch className="h-4 w-4" />
          </button>
        </form>
        <div className="flex items-center gap-1.5 sm:gap-3">
          <Link
            className="grid h-10 w-10 place-items-center rounded-full text-[#343a35] transition hover:bg-[#f3f5ef] hover:text-[#4e9e43] xl:hidden"
            href="/books"
            aria-label="Search books"
          >
            <FiSearch className="h-[18px] w-[18px]" />
          </Link>
          {token && (
            <Link
              className="hidden h-10 w-10 place-items-center rounded-full text-[#343a35] transition hover:bg-[#f3f5ef] hover:text-[#4e9e43] sm:grid"
              href="/saved-books"
              aria-label="Saved books"
            >
              <FiHeart className="h-[18px] w-[18px]" />
            </Link>
          )}
          {token ? (
            <div className="relative" ref={accountMenuRef}>
              <button
                className={actionButton}
                type="button"
                onClick={() => setAccountMenuOpen((open) => !open)}
                aria-haspopup="menu"
                aria-expanded={accountMenuOpen}
                aria-controls="account-menu"
              >
                <FiUser className="h-4 w-4" aria-hidden="true" />
                <span>My account</span>
                <FiChevronDown
                  className={`h-3.5 w-3.5 transition-transform ${accountMenuOpen ? "rotate-180" : ""}`}
                  aria-hidden="true"
                />
              </button>
              {accountMenuOpen && (
                <div
                  className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-52 overflow-hidden rounded-lg border border-[#e4e5df] bg-white p-1.5 shadow-[0_12px_30px_#1b302322]"
                  id="account-menu"
                  role="menu"
                  aria-label="Account options"
                >
                  {user?.role === "admin" && (
                    <Link
                      className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-[#245d3d] transition hover:bg-[#eff3eb]"
                      href="/dashboard"
                      role="menuitem"
                      onClick={() => setAccountMenuOpen(false)}
                    >
                      <FiShield className="h-4 w-4" aria-hidden="true" />
                      Manage users
                    </Link>
                  )}
                  <Link
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#34463a] transition hover:bg-[#eff3eb] hover:text-[#245d3d]"
                    href="/saved-books"
                    role="menuitem"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <FiHeart className="h-4 w-4" aria-hidden="true" />
                    Saved books
                  </Link>
                  <Link
                    className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-[#34463a] transition hover:bg-[#eff3eb] hover:text-[#245d3d]"
                    href="/dashboard"
                    role="menuitem"
                    onClick={() => setAccountMenuOpen(false)}
                  >
                    <FiUser className="h-4 w-4" aria-hidden="true" />
                    My account
                  </Link>
                  <button
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-[#8d332a] transition hover:bg-[#fff0ee]"
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <FiLogOut className="h-4 w-4" aria-hidden="true" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                className="hidden text-xs font-semibold text-[#34463a] hover:text-[#347c4e] sm:inline"
                href="/login"
              >
                Log in
              </Link>
              <Link className={actionButton} href="/register">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
      <nav
        className="flex min-h-10 items-center justify-around border-t border-[#f0f0ea] px-2 lg:hidden"
        aria-label="Mobile navigation"
      >
        <Link className="py-2 text-xs font-semibold text-[#435548]" href="/">
          Home
        </Link>
        <Link
          className="py-2 text-xs font-semibold text-[#435548]"
          href="/books"
        >
          Browse
        </Link>
        <Link
          className="py-2 text-xs font-semibold text-[#435548]"
          href="/dashboard"
        >
          My listings
        </Link>
        <Link
          className="py-2 text-xs font-semibold text-[#435548]"
          href="/saved-books"
        >
          Saved
        </Link>
      </nav>
    </header>
  );
}
