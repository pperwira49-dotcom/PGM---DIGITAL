import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, XCircle } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useAuth } from "@/hooks/useAuth";
import { purchaseProduct, formatRupiah } from "@/lib/transactions";

const nominals = [10000, 20000, 50000, 100000, 200000, 500000];
type Screen = "form" | "success" | "failed";

export default function DANAPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const [phone, setPhone] = useState("");
  const [selected, setSelected] = useState<number | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [screen, setScreen] = useState<Screen>("form");
  const [failReason, setFailReason] = useState("");

  const handleConfirm = async () => {
    if (!user || !selected) return;
    setLoading(true);
    try {
      await purchaseProduct(user.uid, "dana", `DANA ${formatRupiah(selected)}`, phone.trim(), selected);
      setShowModal(false);
      setScreen("success");
    } catch (err: unknown) {
      setShowModal(false);
      const msg = (err as Error)?.message ?? "";
      setFailReason(msg === "INSUFFICIENT_BALANCE" ? "Saldo tidak mencukupi." : "Transaksi gagal. Coba lagi.");
      setScreen("failed");
    } finally {
      setLoading(false);
    }
  };

  if (screen === "success") {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
            className="w-24 h-24 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(17,142,234,0.4)]"
            style={{ background: "linear-gradient(135deg,#118EEA,#1A6ED8)" }}>
            <CheckCircle size={48} className="text-white" />
          </motion.div>
          <div className="text-center space-y-1">
            <p className="text-xl font-black text-white">Transfer DANA Berhasil!</p>
            <p className="text-3xl font-black" style={{ color: "#118EEA" }}>Rp {formatRupiah(selected!)}</p>
            <p className="text-muted-foreground text-sm">ke <span className="text-white font-bold">{phone}</span></p>
            <p className="text-xs text-muted-foreground">Saldo tersisa: <span className="text-primary font-bold">Rp {formatRupiah(profile?.balance ?? 0)}</span></p>
          </div>
          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/history")}
              className="w-full py-3.5 rounded-xl border border-white/10 text-white/80 text-sm font-semibold">Lihat Riwayat</motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/dashboard")}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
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
          <h2 className="text-lg font-black text-white">Transfer DANA</h2>
        </div>

        <div className="relative rounded-2xl overflow-hidden p-4">
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#118EEA,#1A6ED8)" }} />
          <div className="absolute inset-0 blur-xl opacity-40" style={{ background: "linear-gradient(135deg,#118EEA,#1A6ED8)" }} />
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-black text-white">D</div>
            <div>
              <p className="text-white font-black text-base">DANA</p>
              <p className="text-white/70 text-xs">Dompet Digital Indonesia</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-white/70 text-xs">Saldo</p>
              <p className="text-white font-black text-sm">Rp {formatRupiah(profile?.balance ?? 0)}</p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl p-4 border border-white/5">
          <p className="text-xs text-muted-foreground mb-2">Nomor HP / Akun DANA</p>
          <input type="tel" placeholder="08xx xxxx xxxx" value={phone}
            onChange={e => setPhone(e.target.value)}
            className="w-full bg-transparent text-white text-lg font-bold outline-none placeholder-muted-foreground" />
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-2">Pilih Nominal</p>
          <div className="grid grid-cols-3 gap-2">
            {nominals.map(n => (
              <motion.button key={n} whileTap={{ scale: 0.95 }} onClick={() => setSelected(n)}
                className={`py-3 rounded-xl text-sm font-bold border transition-all ${selected === n ? "bg-[#118EEA]/10 text-[#118EEA] border-[#118EEA] shadow-[0_0_12px_rgba(17,142,234,0.25)]" : "border-white/10 bg-card text-white"}`}>
                {formatRupiah(n)}
              </motion.button>
            ))}
          </div>
        </div>

        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setShowModal(true)}
          disabled={!selected || !phone.trim()}
          className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden disabled:opacity-40">
          <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,#118EEA,#1A6ED8)" }} />
          <span className="relative z-10">{selected ? `Transfer Rp ${formatRupiah(selected)}` : "Pilih Nominal"}</span>
        </motion.button>

        <ConfirmModal open={showModal} onClose={() => setShowModal(false)} onConfirm={handleConfirm}
          loading={loading} icon="💙" title="Transfer DANA"
          product={`DANA Rp ${formatRupiah(selected ?? 0)}`} target={phone} targetLabel="Nomor DANA"
          price={selected ?? 0} currentBalance={profile?.balance ?? 0} accentColor="#118EEA" />
      </div>
    </PageTransition>
  );
}
