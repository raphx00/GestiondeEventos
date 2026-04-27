import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, getDashboardPath } from "@/contexts/AuthContext";
import { verifyCode, resendCode } from "@/services/api";
import { toast } from "sonner";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Verification state (shown if login returns requires_verification)
  const [showVerification, setShowVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const navigate = useNavigate();
  const { login, loginWithToken, user } = useAuth();

  // If already logged in, redirect to correct dashboard
  if (user) {
    navigate(getDashboardPath(user.role), { replace: true });
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Welcome back!");
      const savedUser = localStorage.getItem("user");
      if (savedUser) {
        const { role } = JSON.parse(savedUser);
        navigate(getDashboardPath(role));
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.requires_verification) {
        setVerificationEmail(data.email || email);
        setShowVerification(true);
        // Auto-resend a code
        try {
          await resendCode(data.email || email);
        } catch {
          // ignore resend failure
        }
        toast.error("Account not verified. A verification code has been sent to your email.");
      } else {
        const message = data?.detail || data?.message || "Invalid credentials.";
        toast.error(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (code.length !== 6) {
      toast.error("Please enter a 6-digit code.");
      return;
    }
    setVerifying(true);
    try {
      const data = await verifyCode(verificationEmail, code);
      toast.success("Account verified successfully!");
      if (data.token && data.user) {
        loginWithToken(data.token, data.user, data.refresh);
        navigate(getDashboardPath(data.user.role));
      } else {
        setShowVerification(false);
        toast.success("Please log in now.");
      }
    } catch (err: any) {
      const message = err?.response?.data?.detail || "Verification failed.";
      toast.error(message);
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await resendCode(verificationEmail);
      toast.success("A new verification code has been sent to your email.");
    } catch (err: any) {
      const message = err?.response?.data?.detail || "Failed to resend code.";
      toast.error(message);
    } finally {
      setResending(false);
    }
  };

  const inputClass =
    "w-full px-4 py-3 rounded-md border border-input bg-background text-foreground font-body text-sm focus:outline-none focus:ring-2 focus:ring-accent";

  // Verification view
  if (showVerification) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary px-4 pt-16">
        <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8">
          <h1 className="font-display text-3xl font-semibold text-center text-foreground mb-2">
            Verify Your Account
          </h1>
          <p className="font-body text-sm text-muted-foreground text-center mb-2">
            Enter the 6-digit verification code sent to
          </p>
          <p className="font-body text-sm text-accent text-center mb-6 font-medium">
            {verificationEmail}
          </p>

          <form onSubmit={handleVerify} className="space-y-5">
            <div>
              <label className="block font-body text-sm text-foreground mb-1">Verification Code</label>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 6);
                  setCode(val);
                }}
                className={`${inputClass} text-center text-xl tracking-[0.5em] font-mono`}
                placeholder="000000"
                maxLength={6}
                autoFocus
              />
            </div>
            <button
              type="submit"
              disabled={verifying || code.length !== 6}
              className="w-full py-3 bg-primary text-primary-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:brightness-110 transition-all disabled:opacity-50"
            >
              {verifying ? "Verifying..." : "Verify"}
            </button>
          </form>

          <div className="mt-6 text-center space-y-2">
            <button
              onClick={handleResend}
              disabled={resending}
              className="font-body text-sm text-accent hover:underline disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend code"}
            </button>
            <div>
              <button
                onClick={() => setShowVerification(false)}
                className="font-body text-sm text-muted-foreground hover:underline"
              >
                Back to login
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Login form
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary px-4 pt-16">
      <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8">
        <h1 className="font-display text-3xl font-semibold text-center text-foreground mb-2">Welcome Back</h1>
        <p className="font-body text-sm text-muted-foreground text-center mb-8">Sign in to your account</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block font-body text-sm text-foreground mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@usfq.edu.ec"
            />
          </div>
          <div>
            <label className="block font-body text-sm text-foreground mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary text-primary-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:brightness-110 transition-all disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm font-body text-muted-foreground">
          Don't have an account?{" "}
          <Link to="/register" className="text-accent hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
