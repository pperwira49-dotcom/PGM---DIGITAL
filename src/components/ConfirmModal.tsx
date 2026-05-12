import { motion, AnimatePresence } from "framer-motion";
import { X, AlertCircle, Loader2, Coins } from "lucide-react";
import { formatRupiah } from "@/lib/transactions";

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  loading: boolean;
  icon: string;
  title: string;
  product: string;
  target: string;
  targetLabel: string;
  price: number;
  currentBalance: number;
  pgmReward?: number;
  accentColor?: string;
}

export function ConfirmModal({
  open, onClose, onConfirm, loading,
  icon, title, product, target, targetLabel,
  price, currentBalance,
  pgmReward = 0,
  accentColor = "#7928CA",
}: ConfirmModalProps) {
  const afterBalance = currentBalance - price;
  const insufficient = currentBalance < price;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={!loading ? onClose : undefined}
            className="absolute inset-0 z-50 bg-black/70 backdrop-blur-sm"
          />
          <motion.div
            key="modal"
            initial={{ opacity: 0, y: 60, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 28 }}
            className="absolute bottom-0 left-0 right-0 z-50 rounded-t-3xl overflow-hidden"
          >
            {/* Top neon border */}
            <div className="h-[2px] w-full"
              style={{ background: `linear-gradient(90deg, transparent, ${accentColor}, #FF0080, transparent)` }} />

            <div className="bg-[#0A0A0A] px-5 pt-5 pb-8">
              <div className="flex justify-center mb-4">
                <div className="w-10 h-1 bg-white/20 rounded-full" />
              </div>

              {!loading && (
                <button onClick={onClose}
                  className="absolute top-4 right-5 w-8 h-8 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <X size={14} className="text-muted-foreground" />
                </button>
              )}

              {/* Icon + title */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                  style={{ background: `${accentColor}18` }}>
                  {icon}
                </div>
                <div>
                  <p className="text-white font-black text-base">{title}</p>
                  <p className="text-muted-foreground text-xs">Konfirmasi Pembelian</p>
                </div>
              </div>

              {/* Detail rows */}
              <div className="rounded-xl overflow-hidden border border-white/5 mb-3">
                <Row label="Produk" value={product} />
                <Row label={targetLabel} value={target} highlight />
                <Row label="Harga" value={`Rp ${formatRupiah(price)}`} />
                <Row label="Saldo Sekarang" value={`Rp ${formatRupiah(currentBalance)}`} />
                <Row
                  label="Saldo Setelah"
                  value={insufficient ? "Saldo tidak cukup" : `Rp ${formatRupiah(afterBalance)}`}
                  danger={insufficient}
                  last={pgmReward === 0}
                />
                {pgmReward > 0 && (
                  <Row label="PGM Coin Reward" value={`+${pgmReward} Coin 🪙`} gold last />
                )}
              </div>

              {/* PGM Coin banner */}
              {pgmReward > 0 && !insufficient && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 bg-yellow-500/10 border border-yellow-500/20 rounded-xl px-4 py-2.5 mb-3"
                >
                  <Coins size={15} className="text-yellow-400 shrink-0" />
                  <p className="text-yellow-300 text-xs font-medium">
                    Kamu mendapat <span className="font-black">+{pgmReward} PGM Coin</span> dari transaksi ini!
                  </p>
                </motion.div>
              )}

              {/* Insufficient balance */}
              {insufficient && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 bg-[#FF0080]/10 border border-[#FF0080]/25 rounded-xl px-4 py-2.5 mb-3"
                >
                  <AlertCircle size={15} className="text-[#FF0080] shrink-0" />
                  <p className="text-[#FF0080] text-xs font-medium">Saldo tidak mencukupi. Top up terlebih dahulu.</p>
                </motion.div>
              )}

              <div className="flex gap-3">
                <button onClick={onClose} disabled={loading}
                  className="flex-1 py-3.5 rounded-xl border border-white/10 text-muted-foreground text-sm font-semibold disabled:opacity-40">
                  Batal
                </button>
                <motion.button
                  whileTap={!insufficient && !loading ? { scale: 0.97 } : {}}
                  onClick={insufficient ? undefined : onConfirm}
                  disabled={loading || insufficient}
                  className="flex-1 py-3.5 rounded-xl text-white text-sm font-black relative overflow-hidden disabled:opacity-50"
                >
                  <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${accentColor}, #FF0080)` }} />
                  <div className="absolute inset-0 blur-md opacity-50" style={{ background: `linear-gradient(135deg, ${accentColor}, #FF0080)` }} />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    {loading ? <Loader2 size={16} className="animate-spin" /> : `Bayar Rp ${formatRupiah(price)}`}
                  </span>
                </motion.button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function Row({
  label, value, highlight, danger, gold, last,
}: {
  label: string; value: string; highlight?: boolean; danger?: boolean; gold?: boolean; last?: boolean;
}) {
  return (
    <div className={`flex items-center justify-between px-4 py-3 bg-card ${!last ? "border-b border-white/5" : ""}`}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className={`text-xs font-bold ${danger ? "text-[#FF0080]" : gold ? "text-yellow-400" : highlight ? "text-primary" : "text-white"}`}>
        {value}
      </span>
    </div>
  );
}
