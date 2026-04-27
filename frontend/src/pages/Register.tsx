import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser, verifyCode, resendCode } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const Register = () => {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nationalId, setNationalId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // Verification modal state
  const [showVerification, setShowVerification] = useState(false);
  const [verificationEmail, setVerificationEmail] = useState("");
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  const navigate = useNavigate();
  const { loginWithToken } = useAuth();

  const isFormValid =
    firstName.trim() !== "" &&
    lastName.trim() !== "" &&
    nationalId.trim() !== "" &&
    email.trim() !== "" &&
    password.length >= 6 &&
    password === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !nationalId || !email || !password) {
      toast.error("Please fill in all required fields.");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      const data = await registerUser(firstName, lastName, nationalId, email, password);
      setVerificationEmail(data.email || email);
      setShowVerification(true);
      toast.success("Account created! Please enter your verification code.");
    } catch (err: any) {
      const data = err?.response?.data;
      const message =
        data?.detail ||
        data?.email?.[0] ||
        data?.national_id?.[0] ||
        data?.password?.[0] ||
        "Registration failed.";
      toast.error(message);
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
      // Auto-login: save token and user data
      if (data.token && data.user) {
        loginWithToken(data.token, data.user, data.refresh);
        navigate("/dashboard");
      } else {
        navigate("/login");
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

  // Verification Modal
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

          <div className="mt-6 text-center">
            <button
              onClick={handleResend}
              disabled={resending}
              className="font-body text-sm text-accent hover:underline disabled:opacity-50"
            >
              {resending ? "Sending..." : "Resend code"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Registration Form
  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary px-4 pt-16">
      <div className="w-full max-w-md bg-card rounded-lg shadow-lg p-8">
        <h1 className="font-display text-3xl font-semibold text-center text-foreground mb-2">Create Account</h1>
        <p className="font-body text-sm text-muted-foreground text-center mb-8">Join the GastroFest community</p>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-body text-sm text-foreground mb-1">First Name *</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className={inputClass}
                placeholder="John"
              />
            </div>
            <div>
              <label className="block font-body text-sm text-foreground mb-1">Last Name *</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className={inputClass}
                placeholder="Doe"
              />
            </div>
          </div>
          <div>
            <label className="block font-body text-sm text-foreground mb-1">National ID (Cedula) *</label>
            <input
              type="text"
              value={nationalId}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 10);
                setNationalId(val);
              }}
              className={inputClass}
              placeholder="1234567890"
              maxLength={10}
            />
          </div>
          <div>
            <label className="block font-body text-sm text-foreground mb-1">Email *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
              placeholder="you@usfq.edu.ec"
            />
          </div>
          <div>
            <label className="block font-body text-sm text-foreground mb-1">Password *</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Min. 6 characters"
            />
          </div>
          <div>
            <label className="block font-body text-sm text-foreground mb-1">Confirm Password *</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
              placeholder="Repeat your password"
            />
            {confirmPassword && password !== confirmPassword && (
              <p className="text-destructive text-xs mt-1 font-body">Passwords do not match.</p>
            )}
          </div>
          <button
            type="submit"
            disabled={loading || !isFormValid}
            className="w-full py-3 bg-primary text-primary-foreground font-body font-bold text-sm tracking-wider uppercase rounded-sm hover:brightness-110 transition-all disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Account"}
          </button>
        </form>
        <p className="mt-6 text-center text-sm font-body text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="text-accent hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
