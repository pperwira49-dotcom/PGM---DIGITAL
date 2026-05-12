import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, User, ArrowLeft } from "lucide-react";
import { PGMLogo } from "@/components/PGMLogo";
import { PageTransition } from "@/components/PageTransition";
import { registerUser } from "@/lib/auth";

export default function RegisterPage() {
  const [, navigate] = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Semua field harus diisi.");
      return;
    }
    if (password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await registerUser(name.trim(), email.trim(), password);
      navigate("/dashboard");
    } catch (err: unknown) {
      console.error("[Register] Firebase error:", err);
      const code = (err as { code?: string })?.code ?? "";
      const message = (err as { message?: string })?.message ?? "";
      if (code === "auth/email-already-in-use") {
        setError("Email sudah terdaftar.");
      } else if (code === "auth/invalid-email") {
        setError("Format email tidak valid.");
      } else if (code === "auth/weak-password") {
        setError("Password terlalu lemah, minimal 6 karakter.");
      } else if (code === "auth/network-request-failed") {
        setError("Koneksi gagal. Periksa internet Anda.");
      } else if (code === "auth/operation-not-allowed") {
        setError("Error: Email/Password auth belum diaktifkan di Firebase Console.");
      } else if (code) {
        setError(`Error [${code}]: ${message}`);
      } else {
        setError(`Error: ${message || "Registrasi gagal. Coba lagi."}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageTransition>
      <div className="relative min-h-full flex flex-col items-center justify-between px-6 pt-14 pb-10 overflow-hidden bg-black">
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 rounded-full bg-[#0070F3]/20 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-[#7928CA]/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-[#FF0080]/15 blur-3xl pointer-events-none" />

        {/* Back button + logo */}
        <div className="w-full">
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => navigate("/login")}
            className="flex items-center gap-2 text-muted-foreground text-sm mb-8"
          >
            <ArrowLeft size={16} />
            Kembali
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex flex-col items-center gap-3 mb-8"
          >
            <div className="relative">
              <div className="absolute inset-0 blur-xl bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3] opacity-50 rounded-full" />
              <PGMLogo className="w-16 h-16 relative z-10" />
            </div>
            <div className="text-center">
              <h1 className="text-2xl font-black tracking-widest gradient-text">PGM DIGITAL</h1>
              <p className="text-muted-foreground text-xs tracking-[0.3em] mt-1 uppercase">Buat Akun Baru</p>
            </div>
          </motion.div>
        </div>

        {/* Form */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="w-full flex flex-col gap-4"
        >
          {/* Name */}
          <div className="relative neon-border rounded-xl">
            <div className="flex items-center bg-card rounded-xl px-4 py-3 gap-3 border border-white/5">
              <User size={16} className="text-primary shrink-0" />
              <input
                type="text"
                placeholder="Nama lengkap"
                value={name}
                onChange={e => setName(e.target.value)}
                className="bg-transparent flex-1 text-sm text-white placeholder-muted-foreground outline-none"
              />
            </div>
          </div>

          {/* Email */}
          <div className="relative neon-border rounded-xl">
            <div className="flex items-center bg-card rounded-xl px-4 py-3 gap-3 border border-white/5">
              <Mail size={16} className="text-primary shrink-0" />
              <input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="bg-transparent flex-1 text-sm text-white placeholder-muted-foreground outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div className="relative neon-border rounded-xl">
            <div className="flex items-center bg-card rounded-xl px-4 py-3 gap-3 border border-white/5">
              <Lock size={16} className="text-primary shrink-0" />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password (min. 6 karakter)"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="bg-transparent flex-1 text-sm text-white placeholder-muted-foreground outline-none"
              />
              <button onClick={() => setShowPassword(!showPassword)} className="text-muted-foreground">
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xs text-[#FF0080] text-center bg-[#FF0080]/10 rounded-lg px-3 py-2 border border-[#FF0080]/20"
            >
              {error}
            </motion.p>
          )}

          {/* Register button */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleRegister}
            disabled={loading}
            className="relative w-full py-4 rounded-xl font-bold text-white text-sm tracking-wide overflow-hidden mt-1"
          >
            <div className="absolute inset-0 bg-gradient-to-r from-[#0070F3] via-[#7928CA] to-[#FF0080]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0070F3] via-[#7928CA] to-[#FF0080] blur-md opacity-60" />
            <span className="relative z-10">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                    className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full"
                  />
                  Mendaftar...
                </span>
              ) : "Daftar Sekarang"}
            </span>
          </motion.button>

          <p className="text-xs text-muted-foreground text-center mt-1">
            Dengan mendaftar, Anda menyetujui{" "}
            <span className="text-primary">Syarat & Ketentuan</span> kami.
          </p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-xs text-muted-foreground text-center"
        >
          Sudah punya akun?{" "}
          <button onClick={() => navigate("/login")} className="text-primary font-semibold">
            Masuk
          </button>
        </motion.p>
      </div>
    </PageTransition>
  );
}
