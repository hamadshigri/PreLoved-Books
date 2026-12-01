"use client";

import Link from "next/link";
import { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  getSessionTokenSnapshot,
  getSessionUserSnapshot,
  subscribeToSession,
} from "@/services/api";

export default function ProfilePage() {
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
  const savedUser = useSyncExternalStore(
    subscribeToSession,
    getSessionUserSnapshot,
    () => "",
  );
  let user = null;
  try {
    user = JSON.parse(savedUser || "null");
  } catch {
    user = null;
  }
  useEffect(() => {
    if (hydrated && !token) router.replace("/login");
  }, [hydrated, router, token]);
  return (
    <main
      id="main-content"
      className="mx-auto min-h-[580px] w-full max-w-[1220px] px-4 py-12 sm:px-8 sm:py-16"
    >
      <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
        Your Preloved Books account
      </span>
      <h1 className="mb-6 mt-2 font-serif text-4xl font-semibold tracking-tight">
        Profile overview
      </h1>
      <div className="grid max-w-[790px] grid-cols-[52px_1fr] items-center gap-3 rounded-xl border border-[#e6e2d8] bg-white p-4 sm:grid-cols-[62px_1fr_auto] sm:gap-4 sm:p-6">
        <div className="grid h-12 w-12 place-items-center rounded-full bg-[#dce7d7] font-serif text-2xl text-[#245d3d] sm:h-14 sm:w-14">
          {(user?.name || "R").charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="m-0 font-serif text-xl font-semibold">
            {user?.name || "Reader"}
          </h2>
          <p className="m-0 text-xs text-[#777c73]">
            Book lover and community member
          </p>
        </div>
        <Link
          className="col-span-full inline-flex min-h-10 items-center justify-center rounded-lg border border-[#b6b9ae] px-4 text-xs font-semibold hover:bg-[#f3f6ef] sm:col-span-1"
          href="/dashboard"
        >
          My listings
        </Link>
        <dl className="col-span-full m-0 w-full border-t border-[#e6e2d8] pt-3 text-xs">
          <div className="grid grid-cols-[100px_1fr] gap-2 py-2 sm:grid-cols-[150px_1fr]">
            <dt className="text-[#777c73]">Full name</dt>
            <dd className="m-0 font-semibold">{user?.name || "-"}</dd>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 py-2 sm:grid-cols-[150px_1fr]">
            <dt className="text-[#777c73]">Email</dt>
            <dd className="m-0 break-all font-semibold">
              {user?.email || "-"}
            </dd>
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-2 py-2 sm:grid-cols-[150px_1fr]">
            <dt className="text-[#777c73]">Phone number</dt>
            <dd className="m-0 font-semibold">
              {user?.phone || "Not provided"}
            </dd>
          </div>
        </dl>
      </div>
    </main>
  );
}
