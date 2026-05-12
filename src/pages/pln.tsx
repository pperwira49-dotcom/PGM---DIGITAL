import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Zap, CheckCircle, XCircle, Coins } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useAuth } from "@/hooks/useAuth";
import { purchaseProduct, formatRupiah, calcPurchaseCoins } from "@/lib/transactions";

const nominals = [
  { value: 20000, token: "11.9 kWh" },
  { value: 50000, token: "30.2 kWh" },
  { value: 100000, token: "61.4 kWh" },
  { value: 200000, token: "124.5 kWh" },
  { value: 500000, token: "315.2 kWh" },
  { value: 1000000, token: "634.7 kWh" },
];
const ADMIN_FEE = 2500;

function makeToken() {
  return Array.from({ length: 4 }, () => Math.floor(1000 + Math.random() * 9000)).join("-");
}

type Screen = "form" | "success" | "failed";

export default function PLNPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const [customerId, setCustomerId] = useState("");
  const [selected, setSelected] = useState<typeof nominals[0] | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [screen, setScreen] = useState<Screen>("form");
  const [plnToken] = useState(makeToken);
  const [failReason, setFailReason] = useState("");
  const [coinsEarned, setCoinsEarned] = useState(0);

  const total = selected ? selected.value + ADMIN_FEE : 0;
  const productName = selected ? `PLN Token Rp ${formatRupiah(selected.value)} (${selected.token})` : "";
  const pgmReward = calcPurchaseCoins(total);

  const handleConfirm = async () => {
    if (!user || !selected) return;
    setLoading(true);
    try {
      const result = await purchaseProduct(user.uid, "pln", productName, customerId.trim(), total, "PLN");
      setCoinsEarned(result.pgmReward);
      setShowModal(false);
      setScreen("success");
    } catch (err: unknown) {
      setShowModal(false);
      const msg = (err as Error)?.message ?? "";
      setFailReason(msg === "INSUFFICIENT_BALANCE" ? "Saldo tidak mencukupi." : "Pembelian gagal. Coba lagi.");
      setScreen("failed");
    } finally {
      setLoading(false);
    }
  };

  if (screen === "success") {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-5">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F7971E] to-[#FFD200] flex items-center justify-center shadow-[0_0_40px_rgba(247,151,30,0.4)]">
            <Zap size={48} className="text-white" />
          </motion.div>
          <div className="text-center space-y-1">
            <p className="text-xl font-black text-white">Token Berhasil!</p>
            <p className="text-muted-foreground text-sm">ID: <span className="text-white font-bold">{customerId}</span></p>
          </div>
          <div className="w-full bg-card rounded-2xl p-5 border border-[#F7971E]/25 text-center">
            <p className="text-xs text-muted-foreground mb-2 tracking-widest uppercase">Token PLN Anda</p>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
              className="text-2xl font-black text-[#F7971E] tracking-[0.15em]">{plnToken}</motion.p>
            <p className="text-xs text-muted-foreground mt-2">{selected?.token}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            Saldo tersisa: <span className="text-primary font-bold">Rp {formatRupiah(profile?.balance ?? 0)}</span>
          </p>
          {coinsEarned > 0 && (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }}
              className="flex items-center gap-3 bg-yellow-500/10 border border-yellow-500/25 rounded-2xl px-5 py-3">
              <Coins size={20} className="text-yellow-400" />
              <div>
                <p className="text-yellow-300 font-black">+{coinsEarned} PGM Coin</p>
                <p className="text-yellow-500/70 text-xs">Cashback transaksi</p>
              </div>
            </motion.div>
          )}
          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/history")}
              className="w-full py-3.5 rounded-xl border border-white/10 text-white/80 text-sm font-semibold">Lihat Riwayat</motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/dashboard")}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#F7971E] to-[#FFD200]" />
              <span className="relative z-10">Kembali ke Beranda</span>
            </motion.button>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (screen === "failed") {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FF0080] to-[#7928CA] flex items-center justify-center shadow-[0_0_40px_rgba(255,0,128,0.4)]">
            <XCircle size={48} className="text-white" />
          </motion.div>
          <div className="text-center">
            <p className="text-xl font-black text-white">Transaksi Gagal</p>
            <p className="text-[#FF0080] text-sm mt-1">{failReason}</p>
          </div>
          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/topup")}
              className="w-full py-3.5 rounded-xl border border-primary/30 text-primary text-sm font-semibold">Top Up Saldo</motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => setScreen("form")}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
              <span className="relative z-10">Coba Lagi</span>
            </motion.button>
          </div>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="relative min-h-full bg-black pt-14 pb-6 px-4 space-y-5">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </motion.button>
          <h2 className="text-lg font-black text-white">PLN Token</h2>
        </div>

        <div className="bg-card rounded-xl px-4 py-2.5 border border-white/5 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Saldo Anda</span>
          <span className="text-sm font-black text-primary">Rp {formatRupiah(profile?.balance ?? 0)}</span>
        </div>

        <div className="relative rounded-2xl overflow-hidden p-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[#F7971E] to-[#FFD200]" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#F7971E] to-[#FFD200] blur-xl opacity-40" />
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center">
              <Zap size={24} className="text-white" />
            </div>
            <div>
              <p className="text-white font-black text-base">PLN Prepaid</p>
              <p className="text-white/70 text-xs">Token Listrik Prabayar</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-white/5">
          <p className="text-xs text-muted-foreground mb-2">ID Pelanggan / No. Meter</p>
          <input type="number" placeholder="Masukkan ID Pelanggan" value={customerId}
            onChange={e => setCustomerId(e.target.value)}
            className="w-full bg-transparent text-white text-lg font-bold outline-none placeholder-muted-foreground" />
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-3">Pilih Nominal</p>
          <div className="grid grid-cols-2 gap-2">
            {nominals.map((opt, i) => (
              <motion.button key={i} whileTap={{ scale: 0.95 }} onClick={() => setSelected(opt)}
                className={`p-3 rounded-xl border transition-all text-left ${selected?.value === opt.value ? "border-[#F7971E] bg-[#F7971E]/10 shadow-[0_0_12px_rgba(247,151,30,0.25)]" : "border-white/10 bg-card"}`}>
                <p className={`text-sm font-black ${selected?.value === opt.value ? "text-[#F7971E]" : "text-white"}`}>Rp {formatRupiah(opt.value)}</p>
                <p className="text-xs text-muted-foreground">{opt.token}</p>
                {calcPurchaseCoins(opt.value + ADMIN_FEE) > 0 && (
                  <p className="text-[10px] text-yellow-400 mt-0.5">+{calcPurchaseCoins(opt.value + ADMIN_FEE)} coin</p>
                )}
              </motion.button>
            ))}
          </div>
        </div>

        {selected && (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl p-3 border border-white/5 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Nominal</span>
              <span className="text-white font-semibold">Rp {formatRupiah(selected.value)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Biaya Admin</span>
              <span className="text-white font-semibold">Rp {formatRupiah(ADMIN_FEE)}</span>
            </div>
            <div className="flex justify-between text-sm pt-2 border-t border-white/10">
              <span className="text-white font-bold">Total</span>
              <span className="text-[#F7971E] font-black">Rp {formatRupiah(total)}</span>
            </div>
          </motion.div>
        )}

        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setShowModal(true)}
          disabled={!selected || !customerId.trim()}
          className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden disabled:opacity-40">
          <div className="absolute inset-0 bg-gradient-to-r from-[#F7971E] to-[#FFD200]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#F7971E] to-[#FFD200] blur-md opacity-40" />
          <span className="relative z-10">{selected ? `Beli Token — Rp ${formatRupiah(total)}` : "Pilih Nominal"}</span>
        </motion.button>

        <ConfirmModal
          open={showModal} onClose={() => setShowModal(false)}
          onConfirm={handleConfirm} loading={loading}
          icon="⚡" title="Beli PLN Token" product={productName}
          target={customerId} targetLabel="ID Pelanggan"
          price={total} currentBalance={profile?.balance ?? 0}
          pgmReward={pgmReward} accentColor="#F7971E"
        />
      </div>
    </PageTransition>
  );
}
