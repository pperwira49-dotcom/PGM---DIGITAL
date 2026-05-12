import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Eye, EyeOff, Fingerprint, Lock, Mail } from "lucide-react";
import { PGMLogo } from "@/components/PGMLogo";
import { PageTransition } from "@/components/PageTransition";
import { loginUser } from "@/lib/auth";

export default function LoginPage() {
  const [, navigate] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      setError("Email dan password harus diisi.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await loginUser(email.trim(), password);
      navigate("/dashboard");
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (
        code === "auth/user-not-found" ||
        code === "auth/wrong-password" ||
        code === "auth/invalid-credential"
      ) {
        setError("Email atau password salah.");
      } else if (code === "auth/invalid-email") {
        setError("Format email tidak valid.");
      } else if (code === "auth/too-many-requests") {
        setError("Terlalu banyak percobaan. Coba lagi nanti.");
      } else {
        setError("Login gagal. Coba lagi.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="relative min-h-full flex flex-col items-center justify-between px-6 pt-16 pb-10 overflow-hidden bg-black">
        {/* Ambient glow blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#7928CA]/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-[#FF0080]/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-[#0070F3]/15 blur-3xl pointer-events-none" />

        {/* Logo section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.6 }}
          className="flex flex-col items-center gap-3 mt-4"
        >
          <div className="relative">
            <div className="absolute inset-0 blur-xl bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3] opacity-50 rounded-full" />
            <PGMLogo className="w-20 h-20 relative z-10" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black tracking-widest gradient-text">PGM DIGITAL</h1>
            <p className="text-muted-foreground text-xs tracking-[0.3em] mt-1 uppercase">Premium Digital Wallet</p>
          </div>
        </motion.div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="w-full flex flex-col gap-4"
        >
          <div className="text-center mb-2">
            <h2 className="text-xl font-bold text-white">Welcome Back</h2>
            <p className="text-muted-foreground text-sm">Sign in to your account</p>
          </div>

          {/* Email input */}
          <div className="relative neon-border rounded-xl">
            <div className="flex items-center bg-card rounded-xl px-4 py-3 gap-3 border border-white/5">
              <Mail size={16} className="text-primary shrink-0" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                className="bg-transparent flex-1 text-sm text-white placeholder-muted-foreground outline-none"
              />
            </div>
          </div>

          {/* Password input */}
          <div className="relative neon-border rounded-xl">
            <div className="flex items-center bg-card rounded-xl px-4 py-3 gap-3 border border-white/5">
              <Lock size={16} className="text-primary shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleLogin()}
                className="bg-transparent flex-1 text-sm text-white placeholder-muted-foreground outline-none"
              />
              <button onClick={() => setShowPassword(!showPassword)} className="text-muted-foreground">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="flex justify-end">
            <button className="text-xs text-primary">Forgot password?</button>
          </div>

          {/* Error message */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-[#FF0080] text-center bg-[#FF0080]/10 rounded-lg px-3 py-2 border border-[#FF0080]/20"
            >
              {error}
            </motion.p>
          )}

          {/* Login button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleLogin}
            disabled={loading}
            className="relative w-full py-4 rounded-xl font-bold text-white text-sm tracking-wide overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3] blur-md opacity-60" />
            <span className="relative z-10">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Signing in...
                </span>
              ) : "Sign In"}
            </span>
          </motion.button>

          {/* Divider */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-white/10" />
            <span className="text-xs text-muted-foreground">or continue with</span>
            <div className="flex-1 h-px bg-white/10" />
          </div>

          <motion.button
            whileTap={{ scale: 0.95 }}
            className="flex items-center justify-center gap-2 py-3 rounded-xl border border-white/10 bg-card text-sm text-white/80"
          >
            <Fingerprint size={18} className="text-primary" />
            Biometric Login
          </motion.button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xs text-muted-foreground text-center"
        >
          Don't have an account?{" "}
          <button onClick={() => navigate("/register")} className="text-primary font-semibold">
            Register
          </button>
        </motion.p>
      </div>
    </PageTransition>
  );
}
