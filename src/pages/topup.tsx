import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, CheckCircle, Wallet, Coins } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import { topUpBalance, formatRupiah, calcTopUpCoins } from "@/lib/transactions";

const presets = [10000, 25000, 50000, 100000, 200000, 500000];

export default function TopUpPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [error, setError] = useState("");

  const numAmount = parseInt(amount.replace(/\D/g, ""), 10) || 0;
  const previewCoins = calcTopUpCoins(numAmount);

  const handleTopUp = async () => {
    if (!user) return;
    if (numAmount < 10000) { setError("Minimal top up Rp 10.000"); return; }
    if (numAmount > 10000000) { setError("Maksimal top up Rp 10.000.000"); return; }
    setError("");
    setLoading(true);
    try {
      const { pgmReward } = await topUpBalance(user.uid, numAmount);
      setCoinsEarned(pgmReward);
      setSuccess(true);
    } catch {
      setError("Top up gagal. Coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  /* ── Success screen ── */
  if (success) {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6">
          {/* Success ring */}
          <div className="relative">
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="absolute inset-0 rounded-full bg-gradient-to-br from-[#0070F3] to-[#7928CA]"
            />
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200 }}
              className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0070F3] to-[#7928CA] flex items-center justify-center shadow-[0_0_40px_rgba(0,112,243,0.4)]"
            >
              <CheckCircle size={48} className="text-white" />
            </motion.div>
          </div>

          <div className="text-center space-y-1">
            <p className="text-xl font-black text-white">Top Up Berhasil!</p>
            <p className="text-4xl font-black mt-1"
              style={{ background: "linear-gradient(90deg,#FF0080,#7928CA,#0070F3)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              Rp {formatRupiah(numAmount)}
            </p>
            <p className="text-muted-foreground text-sm mt-1">
              Saldo baru: <span className="text-white font-bold">Rp {formatRupiah(profile?.balance ?? 0)}</span>
            </p>
          </div>

          {coinsEarned > 0 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ delay: 0.4, type: "spring" }}
              className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/25 rounded-2xl px-5 py-3"
            >
              <motion.div
                animate={{ rotate: [0, -15, 15, -10, 10, 0] }}
                transition={{ delay: 0.6, duration: 0.6 }}
              >
                <Coins size={24} className="text-yellow-400" />
              </motion.div>
              <div>
                <p className="text-yellow-300 font-black text-base">+{coinsEarned} PGM Coin</p>
                <p className="text-yellow-500/70 text-xs">Reward masuk ke dompet koin kamu</p>
              </div>
            </motion.div>
          )}

          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/history")}
              className="w-full py-3.5 rounded-xl border border-white/10 text-white/80 text-sm font-semibold">
              Lihat Riwayat
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/dashboard")}
              className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
              <span className="relative z-10">Kembali ke Beranda</span>
            </motion.button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 px-4 space-y-5">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </motion.button>
          <h2 className="text-lg font-black text-white">Top Up Saldo</h2>
        </div>

        {/* Current balance */}
        <div className="relative rounded-2xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-[#0070F3]/30 to-[#7928CA]/30" />
          <div className="absolute inset-0 border border-primary/20 rounded-2xl" />
          <div className="relative p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                <Wallet size={18} className="text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Saldo saat ini</p>
                <p className="text-lg font-black text-white">Rp {formatRupiah(profile?.balance ?? 0)}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-full px-2.5 py-1">
              <Coins size={11} className="text-yellow-400" />
              <span className="text-yellow-300 text-xs font-bold">{profile?.pgmCoin ?? 0} Coin</span>
            </div>
          </div>
        </div>

        {/* Amount input */}
        <div className="bg-card rounded-2xl p-5 border border-white/5 text-center">
          <p className="text-xs text-muted-foreground mb-3">Masukkan Nominal Top Up</p>
          <div className="flex items-center justify-center gap-2">
            <span className="text-muted-foreground text-xl font-bold">Rp</span>
            <input
              type="text" inputMode="numeric" placeholder="0" value={amount}
              onChange={e => {
                const raw = e.target.value.replace(/\D/g, "");
                const num = parseInt(raw, 10);
                setAmount(isNaN(num) ? "" : formatRupiah(num));
              }}
              className="bg-transparent text-3xl font-black text-white outline-none w-48 text-center placeholder-white/20"
            />
          </div>

          <AnimatePresence>
            {numAmount >= 10000 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 space-y-1"
              >
                <p className="text-xs text-muted-foreground">
                  Saldo setelah: <span className="text-primary font-bold">Rp {formatRupiah((profile?.balance ?? 0) + numAmount)}</span>
                </p>
                {previewCoins > 0 && (
                  <p className="text-xs flex items-center justify-center gap-1">
                    <Coins size={11} className="text-yellow-400" />
                    <span className="text-yellow-400 font-bold">+{previewCoins} PGM Coin</span>
                    <span className="text-muted-foreground">reward</span>
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* PGM Coin rate info */}
        <div className="flex items-center gap-2 bg-yellow-500/8 border border-yellow-500/15 rounded-xl px-4 py-2.5">
          <Coins size={14} className="text-yellow-400 shrink-0" />
          <p className="text-xs text-yellow-300/80">
            Setiap <span className="font-bold text-yellow-300">Rp 10.000</span> top up = <span className="font-bold text-yellow-300">1 PGM Coin</span> reward
          </p>
        </div>

        {/* Presets */}
        <div>
          <p className="text-xs text-muted-foreground mb-2">Pilih Nominal</p>
          <div className="grid grid-cols-3 gap-2">
            {presets.map(p => (
              <motion.button key={p} whileTap={{ scale: 0.94 }}
                onClick={() => setAmount(formatRupiah(p))}
                className={`py-3 rounded-xl text-xs font-bold border transition-all ${numAmount === p ? "border-primary bg-primary/10 text-primary" : "border-white/10 bg-card text-white"}`}>
                <p>Rp {formatRupiah(p)}</p>
                <p className={`text-[10px] mt-0.5 ${numAmount === p ? "text-yellow-400" : "text-muted-foreground"}`}>
                  +{calcTopUpCoins(p)} coin
                </p>
              </motion.button>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {error && (
            <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="text-xs text-[#FF0080] text-center bg-[#FF0080]/10 rounded-lg px-3 py-2 border border-[#FF0080]/20">
              {error}
            </motion.p>
          )}
        </AnimatePresence>

        <motion.button whileTap={{ scale: 0.97 }} onClick={handleTopUp}
          disabled={loading || numAmount < 10000}
          className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden disabled:opacity-40">
          <div className="absolute inset-0 bg-gradient-to-r from-[#0070F3] via-[#7928CA] to-[#FF0080]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0070F3] via-[#7928CA] to-[#FF0080] blur-md opacity-50" />
          <span className="relative z-10 flex items-center justify-center gap-2">
            {loading ? (
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: "linear" }}
                className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full" />
            ) : (
              <>
                <Plus size={16} />
                Top Up{numAmount >= 10000 ? ` Rp ${formatRupiah(numAmount)}` : " Sekarang"}
              </>
            )}
          </span>
        </motion.button>
      </div>
    </PageTransition>
  );
}
