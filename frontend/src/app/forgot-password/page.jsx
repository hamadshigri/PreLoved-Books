"use client";

import Link from "next/link";
import { useState } from "react";
import { requestPasswordReset, resetPassword, verifyPasswordResetCode } from "@/services/api";

const inputClass = "min-h-11 w-full rounded-md border border-[#e2e0d7] bg-[#fffefa] px-3 text-sm text-[#1b3023] placeholder:text-[#a0a198] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#84a888]";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [codeSent, setCodeSent] = useState(false);
  const [codeVerified, setCodeVerified] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError(""); setMessage(""); setLoading(true);
    try {
      if (!codeSent) {
        await requestPasswordReset({ email: email.trim() });
        setCodeSent(true);
        setMessage("If an account exists for this email, a reset code has been sent. Check your inbox and enter the code.");
      } else if (!codeVerified) {
        await verifyPasswordResetCode({ email: email.trim(), code: code.trim() });
        setCodeVerified(true);
        setMessage("Code verified. Now choose a new password.");
      } else {
        if (password.trim().length < 8) throw new Error("Password must be at least 8 characters long.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const result = await resetPassword({ email: email.trim(), code: code.trim(), password });
        setMessage(result.message);
        setTimeout(() => { window.location.href = "/login"; }, 1200);
      }
    } catch (err) {
      setError(err.message || "Could not complete password reset.");
      if (/expired|too many incorrect attempts|request a new code/i.test(err.message || "")) {
        // Keep the email and code step visible so the user can retry or explicitly request a new code.
        setCodeVerified(false); setPassword(""); setConfirmPassword("");
      }
    } finally { setLoading(false); }
  }

  return <main id="main-content" className="mx-auto my-10 w-[calc(100%-28px)] max-w-lg rounded-2xl border border-[#e6e2d8] bg-white p-6 shadow-[0_20px_55px_#1e30200c] sm:p-10">
    <Link href="/login" className="text-xs text-[#708073] hover:text-[#245d3d]">← Back to log in</Link>
    <p className="mt-8 text-[10px] font-bold uppercase tracking-[.13em] text-[#4e7058]">Account recovery</p>
    <h1 className="mt-2 font-serif text-3xl font-semibold">Forgot password?</h1>
    <p className="mt-2 text-sm text-[#777c73]">We’ll email a code so you can set a new password.</p>
    {error && <p className="mt-5 rounded-md bg-[#fff3f1] p-3 text-xs text-[#933c31]" role="alert">{error}</p>}
    {message && <p className="mt-5 rounded-md bg-[#edf5eb] p-3 text-xs text-[#2f6138]" role="status">{message}</p>}
    <form className="mt-6 grid gap-4" onSubmit={submit}>
      <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">Email address
        <input className={inputClass} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} required disabled={codeSent} placeholder="you@example.com" />
      </label>
      {codeSent && <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">6-digit reset code
        <input className={inputClass} inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, ""))} required disabled={codeVerified} placeholder="Enter the email code" />
      </label>}
      {codeVerified && <>
        <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">New password
          <input className={inputClass} type="password" autoComplete="new-password" minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} required placeholder="At least 8 characters" />
        </label>
        <label className="grid gap-1.5 text-xs font-semibold text-[#3d4b40]">Confirm new password
          <input className={inputClass} type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required placeholder="Re-enter your password" />
        </label>
      </>}
      <button className="mt-1 min-h-12 w-full rounded-lg bg-[#245d3d] px-5 text-sm font-semibold text-white hover:bg-[#163d29] disabled:opacity-60" disabled={loading}>{loading ? "Please wait..." : !codeSent ? "Send reset code" : !codeVerified ? "Verify code" : "Reset password"}</button>
    </form>
    {codeSent && <button type="button" onClick={async () => { setError(""); setMessage(""); setLoading(true); try { await requestPasswordReset({ email: email.trim() }); setCode(""); setCodeVerified(false); setPassword(""); setConfirmPassword(""); setMessage("A new code has been requested. Check your inbox and spam folder."); } catch (err) { setError(err.message || "Could not send a new code."); } finally { setLoading(false); } }} disabled={loading} className="mt-4 w-full text-center text-xs font-semibold text-[#245d3d] underline disabled:opacity-60">Request another code</button>}
  </main>;
}
