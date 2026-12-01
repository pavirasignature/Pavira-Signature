"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Mail,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { authAPI } from "@/lib/api";
import toast from "react-hot-toast";
import AuthBackdrop from "@/components/AuthBackdrop";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const sendRecoveryEmail = async (targetEmail: string) => {
    const cleanEmail = targetEmail.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await authAPI.forgotPassword(cleanEmail);
      setSubmittedEmail(cleanEmail);
      setSubmitted(true);
      setResendCooldown(30);
      toast.success("Password recovery instructions sent.", {
        style: { background: "#0C3A2E", color: "#F9F6F0", border: "1px solid #D4AF37" },
        iconTheme: { primary: "#D4AF37", secondary: "#0C3A2E" },
      });
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        "We could not process your request right now. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    await sendRecoveryEmail(email);
  };

  const handleResend = async () => {
    if (loading || resendCooldown > 0 || !submittedEmail) return;
    await sendRecoveryEmail(submittedEmail);
  };

  return (
    <main className="min-h-screen w-full bg-[#F9F6F0] text-[#1A1A1A] selection:bg-[#0C3A2E] selection:text-white relative isolate overflow-hidden">
      <AuthBackdrop />

      {/* Top Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 px-6 md:px-10 py-5 flex items-center justify-between pointer-events-none">
        <Link
          href="/login"
          className="pointer-events-auto inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-[#0C3A2E] hover:text-[#D4AF37] transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Back to Sign In</span>
        </Link>
        <Link
          href="/"
          className="pointer-events-auto text-[11px] uppercase tracking-[0.22em] font-semibold text-[#1A1A1A]/60 hover:text-[#0C3A2E] transition-colors"
        >
          Pavira Signature
        </Link>
      </div>

      {/* Split Editorial Layout */}
      <div className="min-h-screen flex flex-col lg:flex-row relative z-10">
        {/* Left Panel — Brand Story & Security Assurances */}
        <div className="hidden lg:flex w-1/2 relative overflow-hidden items-center justify-center bg-white/75">
          <div
            className="absolute inset-0 opacity-[0.03]"
            style={{
              backgroundImage:
                'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
            }}
          />

          <div className="relative z-10 px-16 xl:px-24 max-w-xl">
            <div className="w-12 h-px bg-[#D4AF37] mb-10" />

            <p className="text-xs uppercase tracking-[0.35em] text-[#D4AF37] font-semibold mb-6">
              Account Security
            </p>
            <h1 className="text-4xl xl:text-5xl font-brand text-[#1A1A1A] leading-[1.15] mb-8">
              Effortless Access
              <br />
              Restoration
            </h1>
            <p className="text-base text-[#1A1A1A]/65 font-light leading-relaxed mb-12">
              Verify your registered email address to receive an encrypted, single-use link to restore access to your saved collections and orders.
            </p>

            <div className="flex flex-col gap-4 text-sm text-[#1A1A1A]/55 font-light">
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 bg-[#D4AF37]" />
                <span>Encrypted, single-use credential reset links</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 bg-[#D4AF37]" />
                <span>Time-limited tokens expire automatically for safety</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-1 h-1 bg-[#D4AF37]" />
                <span>Client concierge support at care@pavirasignature.in</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel — Recovery Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center px-6 sm:px-12 lg:px-16 xl:px-24 pt-24 pb-12 lg:pt-12">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="w-full max-w-md"
          >
            {!submitted ? (
              <>
                <div className="mb-10">
                  <p className="text-xs uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-3">
                    Credential Recovery
                  </p>
                  <h2 className="text-3xl md:text-4xl font-brand text-[#1A1A1A] mb-3">
                    Recover Password
                  </h2>
                  <p className="text-sm text-muted-foreground font-light leading-relaxed">
                    Enter the email associated with your{" "}
                    <span className="font-brand">Pavira Signature</span> account and we&apos;ll send a secure reset link.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-6 p-4 bg-[#A85751]/10 border border-[#A85751]/30 text-[#A85751] text-sm font-light leading-relaxed"
                  >
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-6">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-xs font-semibold mb-2 text-[#1A1A1A]/65 uppercase tracking-[0.15em]"
                    >
                      Email Address
                    </label>
                    <div className="relative group">
                      <Mail
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-[#1A1A1A]/30 group-focus-within:text-[#0C3A2E] transition-colors"
                        size={18}
                      />
                      <input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        autoFocus
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (error) setError(null);
                        }}
                        required
                        className="w-full pl-12 pr-4 py-3.5 bg-white border border-[#1A1A1A]/15 focus:border-[#0C3A2E] focus:outline-none focus:ring-1 focus:ring-[#0C3A2E]/20 transition-all text-[#1A1A1A] placeholder-[#1A1A1A]/30 text-sm"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-6 py-4 bg-[#0C3A2E] text-[#F9F6F0] font-semibold uppercase tracking-[0.2em] text-xs hover:bg-[#092C23] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2.5"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={15} className="animate-spin" />
                        <span>Sending Instructions...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Reset Link</span>
                        <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-8 pt-6 border-t border-[#1A1A1A]/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
                  <span>
                    Remembered your password?{" "}
                    <Link
                      href="/login"
                      className="text-[#0C3A2E] hover:text-[#D4AF37] font-semibold transition-colors"
                    >
                      Sign In
                    </Link>
                  </span>
                  <Link
                    href="/signup"
                    className="text-[#1A1A1A]/70 hover:text-[#0C3A2E] font-medium transition-colors"
                  >
                    Create Account →
                  </Link>
                </div>
              </>
            ) : (
              <div className="bg-white border border-[#1A1A1A]/12 p-8 sm:p-10 shadow-sm">
                <div className="w-14 h-14 bg-[#0C3A2E] flex items-center justify-center mb-6">
                  <CheckCircle2 size={28} className="text-[#D4AF37]" />
                </div>

                <p className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37] font-semibold mb-2">
                  Instructions Dispatched
                </p>
                <h2 className="text-3xl font-brand text-[#1A1A1A] mb-3">
                  Check Your Inbox
                </h2>
                <p className="text-sm text-muted-foreground font-light leading-relaxed mb-6">
                  If an account exists for{" "}
                  <strong className="font-semibold text-[#1A1A1A]">
                    {submittedEmail}
                  </strong>
                  , we&apos;ve sent a secure link to reset your password.
                </p>

                <div className="bg-[#F9F6F0] border border-[#1A1A1A]/10 p-4 mb-6 flex items-start gap-3 text-xs text-[#1A1A1A]/75 leading-relaxed">
                  <ShieldCheck size={16} className="text-[#0C3A2E] shrink-0 mt-0.5" />
                  <span>
                    Please allow a minute for delivery and check your Spam or Promotions folder if you don&apos;t see it right away.
                  </span>
                </div>

                <div className="space-y-3">
                  <Link
                    href="/login"
                    className="w-full py-3.5 bg-[#0C3A2E] text-[#F9F6F0] font-semibold uppercase tracking-[0.2em] text-xs hover:bg-[#092C23] transition-colors flex items-center justify-center gap-2"
                  >
                    <ArrowLeft size={14} />
                    <span>Return to Sign In</span>
                  </Link>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <button
                      type="button"
                      onClick={handleResend}
                      disabled={loading || resendCooldown > 0}
                      className="py-3 px-4 border border-[#1A1A1A]/15 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1A1A] hover:border-[#0C3A2E] hover:text-[#0C3A2E] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
                    >
                      <RefreshCw size={12} className={loading ? "animate-spin" : ""} />
                      <span>
                        {resendCooldown > 0 ? `Resend (${resendCooldown}s)` : "Resend Link"}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setError(null);
                      }}
                      className="py-3 px-4 border border-[#1A1A1A]/15 text-[11px] uppercase tracking-[0.16em] font-semibold text-[#1A1A1A]/75 hover:border-[#0C3A2E] hover:text-[#0C3A2E] transition-colors"
                    >
                      Different Email
                    </button>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </main>
  );
}
