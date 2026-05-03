import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Mail, ShieldCheck, KeyRound, Eye, EyeOff,
  GraduationCap, Users, UserCog, RefreshCw, CheckCircle2, AlertCircle
} from "lucide-react";

type Role = "student" | "faculty" | "admin";
type Step = 1 | 2 | 3;

const BASE = import.meta.env.BASE_URL.replace(/\/$/, "");

async function apiPost(path: string, body: object) {
  const res = await fetch(`${BASE}/api${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "Something went wrong");
  return data;
}

const roleOptions = [
  { id: "student" as Role, label: "Student", icon: GraduationCap },
  { id: "faculty" as Role, label: "Faculty", icon: Users },
  { id: "admin" as Role, label: "Admin", icon: UserCog },
];

const inputCls =
  "rounded-xl h-12 bg-background/50 border-border/50 focus-visible:ring-primary/40 focus-visible:border-primary/50 transition-all";

export default function ForgotPassword() {
  const [step, setStep] = useState<Step>(1);
  const [role, setRole] = useState<Role>("student");
  const [emailUserId, setEmailUserId] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [devOtp, setDevOtp] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  async function handleSendOtp(e: React.FormEvent) {
    e.preventDefault();
    if (!emailUserId.trim()) {
      toast({ variant: "destructive", title: "Enter your email or User ID" });
      return;
    }
    setLoading(true);
    try {
      const data = await apiPost("/auth/forgot/send-otp", { emailUserId: emailUserId.trim(), role });
      setDevOtp(data.devOtp ?? null);
      setCooldown(60);
      setStep(2);
      toast({ title: "OTP Sent", description: data.devOtp ? "Dev mode: OTP shown below" : "Check your email for the 6-digit OTP" });
    } catch (err: unknown) {
      toast({ variant: "destructive", title: "Error", description: err instanceof Error ? err.message : "Failed to send OTP" });
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    if (cooldown > 0) return;
    setLoading(true);
    try {
      const data = await apiPost("/auth/forgot/send-otp", { emailUserId: emailUserId.trim(), role });
      setDevOtp(data.devOtp ?? null);
      setCooldown(60);
      toast({ title: "OTP Resent", description: data.devOtp ? "Dev mode: OTP shown below" : "A new OTP has been sent to your email" });
    } catch (err: unknown) {
      toast({ variant: "destructive", title: "Error", description: err instanceof Error ? err.message : "Failed to resend OTP" });
    } finally {
      setLoading(false);
    }
  }

  function handleOtpKey(idx: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  }

  function handleOtpChange(idx: number, val: string) {
    const digit = val.replace(/\D/g, "").slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (digit && idx < 5) otpRefs.current[idx + 1]?.focus();
  }

  function handleOtpPaste(e: React.ClipboardEvent) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    const next = ["", "", "", "", "", ""];
    for (let i = 0; i < pasted.length; i++) next[i] = pasted[i];
    setOtp(next);
    const focusIdx = Math.min(pasted.length, 5);
    otpRefs.current[focusIdx]?.focus();
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    const code = otp.join("");
    if (code.length !== 6) {
      toast({ variant: "destructive", title: "Enter the full 6-digit OTP" });
      return;
    }
    setLoading(true);
    try {
      const data = await apiPost("/auth/forgot/verify-otp", { emailUserId: emailUserId.trim(), role, otp: code });
      setResetToken(data.resetToken);
      setStep(3);
    } catch (err: unknown) {
      toast({ variant: "destructive", title: "Invalid OTP", description: err instanceof Error ? err.message : "Please try again" });
    } finally {
      setLoading(false);
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast({ variant: "destructive", title: "Passwords do not match" });
      return;
    }
    if (newPassword.length < 6) {
      toast({ variant: "destructive", title: "Password must be at least 6 characters" });
      return;
    }
    setLoading(true);
    try {
      await apiPost("/auth/forgot/reset-password", { resetToken, newPassword, confirmPassword });
      toast({ title: "Password Reset!", description: "You can now log in with your new password." });
      setTimeout(() => setLocation("/login"), 1500);
    } catch (err: unknown) {
      toast({ variant: "destructive", title: "Error", description: err instanceof Error ? err.message : "Failed to reset password" });
    } finally {
      setLoading(false);
    }
  }

  const stepTitles = ["Forgot Password", "Enter OTP", "New Password"];
  const stepIcons = [Mail, ShieldCheck, KeyRound];
  const StepIcon = stepIcons[step - 1];

  return (
    <div className="min-h-screen bg-background relative flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-background to-secondary/10 z-0 pointer-events-none" />

      <div className="absolute top-8 left-8 z-10">
        <Link href="/login">
          <Button variant="ghost" className="gap-2 rounded-full">
            <ArrowLeft className="h-4 w-4" /> Back to Login
          </Button>
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        <div className="glass-card p-8 rounded-[2rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-10 -mt-10" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-secondary/10 rounded-full blur-3xl -ml-10 -mb-10" />

          <div className="relative z-10">
            {/* Step progress */}
            <div className="flex items-center justify-center gap-2 mb-6">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex items-center gap-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all duration-300 ${
                    s < step ? "bg-primary text-primary-foreground" :
                    s === step ? "bg-primary/20 text-primary border-2 border-primary" :
                    "bg-muted text-muted-foreground"
                  }`}>
                    {s < step ? <CheckCircle2 className="h-4 w-4" /> : s}
                  </div>
                  {s < 3 && <div className={`w-8 h-0.5 transition-all duration-300 ${s < step ? "bg-primary" : "bg-muted"}`} />}
                </div>
              ))}
            </div>

            {/* Header */}
            <div className="text-center mb-6">
              <div className="inline-flex h-12 w-12 rounded-xl bg-primary/20 items-center justify-center text-primary mb-3">
                <StepIcon className="h-6 w-6" />
              </div>
              <h1 className="text-2xl font-heading font-bold mb-1">{stepTitles[step - 1]}</h1>
              <p className="text-muted-foreground text-sm">
                {step === 1 && "Select your role and enter your registered email"}
                {step === 2 && `Enter the 6-digit OTP sent to ${emailUserId}`}
                {step === 3 && "Choose a strong new password"}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {/* Step 1 */}
              {step === 1 && (
                <motion.form
                  key="step1"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleSendOtp}
                  className="space-y-5"
                >
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Role</p>
                    <div className="grid grid-cols-3 gap-2">
                      {roleOptions.map((r) => {
                        const Icon = r.icon;
                        return (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => setRole(r.id)}
                            className={`flex flex-col items-center justify-center p-3 rounded-2xl transition-all duration-200 border ${
                              role === r.id
                                ? "bg-primary/10 border-primary text-primary shadow-sm"
                                : "bg-background/50 border-transparent text-muted-foreground hover:bg-background/80"
                            }`}
                          >
                            <Icon className="h-5 w-5 mb-1" />
                            <span className="text-xs font-medium">{r.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Email or User ID</label>
                    <Input
                      className={inputCls}
                      placeholder="Enter your registered email"
                      value={emailUserId}
                      onChange={(e) => setEmailUserId(e.target.value)}
                      type="text"
                      autoComplete="username"
                    />
                  </div>
                  <Button type="submit" className="w-full rounded-xl h-12 text-sm font-semibold shadow-lg shadow-primary/20" disabled={loading}>
                    {loading ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Sending OTP...</> : "Send OTP"}
                  </Button>
                </motion.form>
              )}

              {/* Step 2 */}
              {step === 2 && (
                <motion.form
                  key="step2"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleVerifyOtp}
                  className="space-y-5"
                >
                  {devOtp && (
                    <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-700 dark:text-amber-400">
                      <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                      <div className="text-xs">
                        <p className="font-semibold mb-0.5">Dev Mode — SMTP not configured</p>
                        <p>Your OTP is: <span className="font-mono font-bold text-base tracking-widest">{devOtp}</span></p>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-3">6-Digit OTP</label>
                    <div className="flex gap-2 justify-between" onPaste={handleOtpPaste}>
                      {otp.map((digit, idx) => (
                        <input
                          key={idx}
                          ref={(el) => { otpRefs.current[idx] = el; }}
                          type="text"
                          inputMode="numeric"
                          maxLength={1}
                          value={digit}
                          onChange={(e) => handleOtpChange(idx, e.target.value)}
                          onKeyDown={(e) => handleOtpKey(idx, e)}
                          className="w-12 h-14 text-center text-xl font-bold rounded-xl border border-border/50 bg-background/50 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/30 transition-all caret-transparent"
                        />
                      ))}
                    </div>
                  </div>

                  <Button type="submit" className="w-full rounded-xl h-12 text-sm font-semibold shadow-lg shadow-primary/20" disabled={loading || otp.join("").length !== 6}>
                    {loading ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Verifying...</> : "Verify OTP"}
                  </Button>

                  <div className="text-center">
                    {cooldown > 0 ? (
                      <p className="text-xs text-muted-foreground">Resend OTP in <span className="font-semibold text-primary">{cooldown}s</span></p>
                    ) : (
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={loading}
                        className="text-xs text-primary hover:underline font-medium disabled:opacity-50"
                      >
                        Didn't receive it? Resend OTP
                      </button>
                    )}
                  </div>
                </motion.form>
              )}

              {/* Step 3 */}
              {step === 3 && (
                <motion.form
                  key="step3"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.25 }}
                  onSubmit={handleResetPassword}
                  className="space-y-4"
                >
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">New Password</label>
                    <div className="relative">
                      <Input
                        className={`${inputCls} pr-10`}
                        type={showNew ? "text" : "password"}
                        placeholder="At least 6 characters"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {newPassword.length > 0 && (
                      <div className="mt-2 flex gap-1">
                        {[...Array(3)].map((_, i) => {
                          const strength = newPassword.length >= 10 ? 3 : newPassword.length >= 6 ? 2 : 1;
                          return (
                            <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < strength ? strength === 3 ? "bg-green-500" : strength === 2 ? "bg-amber-400" : "bg-red-400" : "bg-muted"}`} />
                          );
                        })}
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">Confirm Password</label>
                    <div className="relative">
                      <Input
                        className={`${inputCls} pr-10 ${confirmPassword && confirmPassword !== newPassword ? "border-red-400 focus-visible:ring-red-400/40" : ""}`}
                        type={showConfirm ? "text" : "password"}
                        placeholder="Repeat your new password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {confirmPassword && confirmPassword !== newPassword && (
                      <p className="text-xs text-red-500 mt-1 flex items-center gap-1"><AlertCircle className="h-3 w-3" /> Passwords don't match</p>
                    )}
                  </div>
                  <Button
                    type="submit"
                    className="w-full rounded-xl h-12 text-sm font-semibold shadow-lg shadow-primary/20 mt-2"
                    disabled={loading || !newPassword || !confirmPassword || newPassword !== confirmPassword}
                  >
                    {loading ? <><RefreshCw className="h-4 w-4 mr-2 animate-spin" /> Resetting...</> : "Reset Password"}
                  </Button>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
