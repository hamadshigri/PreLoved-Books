"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  getSessionTokenSnapshot,
  loginUser,
  registerUser,
  verifyUserEmail,
  saveSession,
  subscribeToSession,
} from "@/services/api";
import { FiArrowLeft, FiEye, FiEyeOff } from "react-icons/fi";

export default function AuthForm({ mode, registered = false }) {
  const isRegister = mode === "register";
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
  const loginRedirectStarted = useRef(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [verificationPending, setVerificationPending] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");
  const notice = registered
    ? "Your account is ready. Sign in to continue."
    : "";
  const inputClass =
    "min-h-11 w-full rounded-md border border-[#e2e0d7] bg-[#fffefa] px-3 text-sm text-[#1b3023] placeholder:text-[#a0a198] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]";

  useEffect(() => {
    if (hydrated && token && !loginRedirectStarted.current) {
      router.replace("/dashboard");
    }
  }, [hydrated, router, token]);

  if (!hydrated || token) {
    return (
      <main
        id="main-content"
        className="grid min-h-[60vh] place-items-center px-4 text-sm text-[#536258]"
        role="status"
      >
        Checking your account...
      </main>
    );
  }

  function change(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }
  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        if (!verificationPending) {
          const cleanName = form.name.trim();
          const cleanEmail = form.email.trim();
          if (cleanName.length < 2 || cleanName.length > 80) throw new Error("Name must be between 2 and 80 characters.");
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) throw new Error("Enter a valid email address.");
          if (form.password.trim().length < 8) throw new Error("Password must be at least 8 characters long.");
          await registerUser({ ...form, name: cleanName, email: cleanEmail });
          setVerificationPending(true);
        } else {
          await verifyUserEmail({ email: form.email.trim(), code: verificationCode.trim() });
          router.push("/login?registered=1");
        }
      } else {
        const data = await loginUser({
          email: form.email,
          password: form.password,
        });
        loginRedirectStarted.current = true;
        saveSession(data.token, data.user);
        const returnTo = new URLSearchParams(window.location.search).get(
          "returnTo",
        );
        const safeReturnTo =
          returnTo?.startsWith("/") &&
          !returnTo.startsWith("//") &&
          !returnTo.startsWith("/\\")
            ? returnTo
            : "/dashboard";
        router.push(safeReturnTo);
      }
    } catch (err) {
      setError(err.message || "Please check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      id="main-content"
      className="mx-auto my-5 grid min-h-[680px] w-[calc(100%-28px)] max-w-[1040px] overflow-hidden rounded-2xl border border-[#e6e2d8] bg-white shadow-[0_20px_55px_#1e30200c] md:my-9 md:grid-cols-[.95fr_1.05fr]"
    >
      <aside className="relative min-h-[265px] overflow-hidden bg-[#f0efe6] px-5 py-5 sm:px-8 md:min-h-[640px]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight"
        >
          <span>Preloved Books</span>
        </Link>
        <div className="relative z-10 mt-7 max-w-sm md:mt-20">
          <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
            A story goes further when shared
          </span>
          <h1 className="mb-3 mt-3 max-w-sm font-serif text-3xl font-semibold leading-tight tracking-tight sm:text-[38px]">
            {isRegister
              ? "Find your people between the pages."
              : "Welcome back to your shelf."}
          </h1>
          <p className="max-w-[340px] text-sm text-[#536258]">
            {isRegister
              ? "Create a free account to discover, share, and sell the books you love."
              : "Pick up where you left off and find a new story to take home."}
          </p>
        </div>
        <div className="absolute -bottom-1 right-[-28px] hidden h-44 w-[340px] -rotate-6 md:bottom-24 md:block">
          <span className="absolute bottom-1 right-0 grid h-[52px] w-[285px] rotate-3 place-items-center rounded bg-[#986d4e] text-[11px] font-bold tracking-[.15em] text-[#f7f1e7] shadow-lg">
            A GOOD STORY
          </span>
          <span className="absolute bottom-[55px] right-0 grid h-[52px] w-[285px] -rotate-2 place-items-center rounded bg-[#31593c] text-[11px] font-bold tracking-[.15em] text-[#f5f0df] shadow-lg">
            READ AGAIN
          </span>
          <span className="absolute bottom-[107px] right-0 grid h-[52px] w-[285px] rotate-1 place-items-center rounded bg-[#d8c5a6] text-[11px] font-bold tracking-[.15em] text-[#314934] shadow-lg">
            PASS IT ON
          </span>
        </div>
        <p className="absolute bottom-6 left-8 hidden max-w-[260px] font-serif text-sm italic md:block">
          A book is a dream that you hold in your hand.
          <small className="mt-1 block font-sans text-xs not-italic text-[#777c73]">
            - Neil Gaiman
          </small>
        </p>
      </aside>
      <section className="px-6 py-6 sm:px-10 md:px-14">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs text-[#708073] transition hover:text-[#245d3d]"
        >
          <FiArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to home
        </Link>
        <div className="mb-6 mt-8 md:mt-14">
          <span className="text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">
            {isRegister ? "Start your next chapter" : "Good to have you back"}
          </span>
          <h2 className="mb-1 mt-2 font-serif text-3xl font-semibold tracking-tight">
            {isRegister ? "Create your account" : "Welcome back!"}
          </h2>
          <p className="m-0 text-sm text-[#777c73]">
            {isRegister
              ? "Join a community of readers who love a good second-hand find."
              : "Log in to your Preloved Books account."}
          </p>
        </div>
        {error && (
          <p
            className="mb-4 rounded-md bg-[#fff3f1] p-3 text-xs text-[#933c31]"
            role="alert"
          >
            {error}
          </p>
        )}
        {notice && (
          <p
            className="mb-4 rounded-md bg-[#edf5eb] p-3 text-xs text-[#2f6138]"
            role="status"
          >
            {notice}
          </p>
        )}
        <form className="grid gap-4" onSubmit={submit}>
          {isRegister && !verificationPending && (
            <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">
              Full name
              <input
                className={inputClass}
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={change}
                placeholder="Enter your full name"
                required
              />
            </label>
          )}
          {!verificationPending && <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">
            Email address
            <input
              className={inputClass}
              name="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={change}
              placeholder="you@example.com"
              required
            />
          </label>}
          {isRegister && !verificationPending && (
            <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">
              Phone number{" "}
              <span className="float-right text-[10px] font-normal text-[#82877d]">
                Optional
              </span>
              <input
                className={inputClass}
                name="phone"
                type="tel"
                autoComplete="tel"
                value={form.phone}
                onChange={change}
                placeholder="+92 300 1234567"
              />
            </label>
          )}
          {!verificationPending && <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">
            Password
            <span className="relative block">
              <input
                className={inputClass + " pr-11"}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete={isRegister ? "new-password" : "current-password"}
                minLength={isRegister ? 8 : undefined}
                value={form.password}
                onChange={change}
                placeholder={
                  isRegister ? "At least 8 characters" : "Enter your password"
                }
                required
              />
              <button
                className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[#718074] transition hover:text-[#245d3d] focus-visible:outline-2 focus-visible:outline-[#84a888]"
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <FiEyeOff className="h-[18px] w-[18px]" aria-hidden="true" />
                ) : (
                  <FiEye className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
              </button>
            </span>
          </label>}
          {verificationPending && <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">
            Verification code
            <input className={inputClass} name="verificationCode" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={verificationCode} onChange={(event) => setVerificationCode(event.target.value.replace(/\D/g, ""))} placeholder="6-digit code" required />
            <span className="font-normal text-[#777c73]">We sent a code to {form.email.trim()}.</span>
          </label>}
          {!isRegister && (
            <div className="-mt-2 flex justify-end">
              <Link href="/forgot-password" className="text-xs font-semibold text-[#245d3d] underline underline-offset-2 hover:text-[#163d29]">
                Forgot password?
              </Link>
            </div>
          )}
          <button
            className="mt-1 inline-flex min-h-12 cursor-pointer w-full items-center justify-center rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white hover:bg-[#163d29] disabled:opacity-60"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isRegister && verificationPending
                ? "Verify email"
                : isRegister
                ? "Create account"
                : "Log in"}
          </button>
        </form>
        <p className="my-5 text-center text-xs text-[#68746a]">
          {isRegister ? "Already have an account?" : "New to Preloved Books?"}{" "}
          <Link
            className="font-bold text-[#245d3d]"
            href={isRegister ? "/login" : "/register"}
          >
            {isRegister ? "Log in" : "Create an account"}
          </Link>
        </p>
        <p className="mt-6 text-center text-[10px] leading-relaxed text-[#8a8f85]">
          {isRegister ? (
            <>
              By creating an account, you agree to our{" "}
              <Link className="font-semibold text-[#a84f35] underline" href="/terms">
                Terms and Conditions
              </Link>{" "}
              and acknowledge our{" "}
              <Link className="font-semibold text-[#a84f35] underline" href="/privacy">
                Privacy Policy
              </Link>
              .
            </>
          ) : (
            <>
              By continuing, you agree to use Preloved Books respectfully and keep your
              account details secure. Read our{" "}
              <Link className="font-semibold text-[#a84f35] underline" href="/privacy">
                Privacy Policy
              </Link>
              .
            </>
          )}
        </p>
      </section>
    </main>
  );
}
