import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  Bell, Smartphone, Zap, ArrowLeftRight,
  Wifi, ChevronRight, TrendingUp, TrendingDown,
  Plus, Coins, QrCode
} from "lucide-react";
import { PGMLogo } from "@/components/PGMLogo";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import {
  formatRupiah, getUserTransactions, txIcon, txLabel,
  type Transaction, type TxType
} from "@/lib/transactions";

const actions = [
  { icon: Smartphone, label: "Pulsa", href: "/pulsa", color: "#FF0080" },
  { icon: Wifi, label: "Paket Data", href: "/pulsa", color: "#7928CA" },
  { icon: Zap, label: "PLN", href: "/pln", color: "#F7971E" },
  { icon: ArrowLeftRight, label: "Transfer", href: "/transfer", color: "#0070F3" },
  { label: "DANA", href: "/dana", color: "#118EEA", emoji: "💙" },
  { label: "OVO", href: "/ovo", color: "#7B2FBE", emoji: "💜" },
  { label: "GoPay", href: "/gopay", color: "#00AA52", emoji: "💚" },
  { icon: QrCode, label: "My QR", href: "/myqr", color: "#D4AF37" },
];

function formatDateShort(ts: unknown): string {
  if (!ts) return "—";
  let date: Date;
  if (typeof (ts as { toDate?: () => Date }).toDate === "function") {
    date = (ts as { toDate: () => Date }).toDate();
  } else {
    date = new Date(ts as string | number);
  }
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}

export default function DashboardPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const [recentTx, setRecentTx] = useState<(Transaction & { id: string })[]>([]);
  const [txLoading, setTxLoading] = useState(true);

  const displayName = profile?.name ?? "—";
  const balance = profile?.balance ?? 0;
  const pgmCoin = profile?.pgmCoin ?? 0;

  useEffect(() => {
    if (!user) return;
    setTxLoading(true);
    getUserTransactions(user.uid).then(txs => {
      setRecentTx(txs.slice(0, 3));
      setTxLoading(false);
    }).catch(() => setTxLoading(false));
  }, [user]);

  return (
    <PageTransition>
      <div className="relative min-h-full bg-black pt-14 pb-4 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
          <span className="text-[120px] font-black text-white/[0.025] tracking-widest rotate-[-30deg]">PGM</span>
        </div>
        <div className="absolute top-10 right-0 w-52 h-52 rounded-full bg-[#7928CA]/10 blur-3xl pointer-events-none" />
        <div className="absolute top-40 left-0 w-40 h-40 rounded-full bg-[#FF0080]/10 blur-3xl pointer-events-none" />

        <div className="relative z-10 px-4 space-y-5">
          {/* Header */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-3">
              <PGMLogo className="w-8 h-8" />
              <div>
                <p className="text-xs text-muted-foreground">Selamat Datang 👋</p>
                <p className="text-sm font-bold text-white">{displayName}</p>
              </div>
            </div>
            <motion.button whileTap={{ scale: 0.9 }}
              className="relative w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
              <Bell size={16} className="text-white" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#FF0080] ring-1 ring-black" />
            </motion.button>
          </div>

          {/* Balance Card */}
          <motion.div
            initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="relative rounded-2xl overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
            <div className="absolute inset-0 bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3] blur-xl opacity-40" />
            <div className="relative p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-white/70 text-xs font-medium tracking-wider uppercase">Saldo Utama</p>
                  <p className="text-3xl font-black text-white mt-1">Rp {formatRupiah(balance)}</p>
                  <p className="text-white/60 text-xs mt-0.5">**** **** **** 4821</p>
                </div>
                <div className="bg-white/10 rounded-xl p-2 backdrop-blur-sm">
                  <PGMLogo className="w-8 h-8" />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 bg-white/10 rounded-full px-3 py-1">
                    <Coins size={12} className="text-yellow-300" />
                    <span className="text-white/90 text-xs font-medium">{pgmCoin} PGM Coin</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/topup")}
                    className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                    <Plus size={12} className="text-white" />
                    <span className="text-white text-xs font-bold">Top Up</span>
                  </motion.button>
                  <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/scan")}
                    className="flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1.5">
                    <QrCode size={12} className="text-white" />
                    <span className="text-white text-xs font-bold">Scan</span>
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions 4+4 */}
          <div className="grid grid-cols-4 gap-3">
            {actions.map((action, i) => (
              <motion.button key={action.label}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.05 * i + 0.15 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => navigate(action.href)}
                className="flex flex-col items-center gap-1.5"
              >
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center relative"
                  style={{ background: `${action.color}18` }}>
                  <div className="absolute inset-0 rounded-2xl blur-md opacity-30" style={{ background: action.color }} />
                  {"emoji" in action && action.emoji ? (
                    <span className="relative z-10 text-xl">{action.emoji}</span>
                  ) : action.icon ? (
                    <action.icon size={20} style={{ color: action.color }} className="relative z-10" />
                  ) : null}
                </div>
                <span className="text-[10px] text-muted-foreground font-medium leading-tight text-center">{action.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Mini stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-card rounded-xl p-3 border border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <TrendingDown size={14} className="text-[#FF0080]" />
                <span className="text-xs text-muted-foreground">Pengeluaran</span>
              </div>
              <p className="text-sm font-bold text-white">—</p>
              <p className="text-xs text-muted-foreground">Bulan ini</p>
            </div>
            <div className="bg-card rounded-xl p-3 border border-yellow-500/10">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp size={14} className="text-yellow-400" />
                <span className="text-xs text-muted-foreground">PGM Coin</span>
              </div>
              <p className="text-sm font-bold text-yellow-400">{pgmCoin} Coin</p>
              <p className="text-xs text-muted-foreground">≈ Rp {formatRupiah(pgmCoin * 1000)}</p>
            </div>
          </div>

          {/* Recent Transactions — live Firestore */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-white">Transaksi Terbaru</h3>
              <button onClick={() => navigate("/history")} className="flex items-center gap-1 text-xs text-primary">
                Lihat Semua <ChevronRight size={12} />
              </button>
            </div>

            {txLoading && (
              <div className="flex justify-center py-6">
                <div className="w-6 h-6 border-2 border-white/20 border-t-primary rounded-full animate-spin" />
              </div>
            )}

            {!txLoading && recentTx.length === 0 && (
              <motion.button whileTap={{ scale: 0.98 }} onClick={() => navigate("/topup")}
                className="w-full flex flex-col items-center justify-center gap-2 py-6 bg-card rounded-xl border border-white/5 border-dashed">
                <span className="text-2xl">📭</span>
                <p className="text-sm text-muted-foreground">Belum ada transaksi</p>
                <p className="text-xs text-primary font-semibold">+ Top Up Sekarang</p>
              </motion.button>
            )}

            {!txLoading && recentTx.length > 0 && (
              <div className="space-y-2">
                {recentTx.map((tx, i) => {
                  const isIn = tx.type === "topup";
                  return (
                    <motion.div key={tx.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.07 }}
                      className="flex items-center gap-3 bg-card rounded-xl p-3 border border-white/5"
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-lg shrink-0 ${isIn ? "bg-[#0070F3]/10" : "bg-[#FF0080]/10"}`}>
                        {txIcon(tx.type as TxType)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-white font-semibold truncate">{tx.product}</p>
                        <p className="text-[10px] text-muted-foreground">{txLabel(tx.type as TxType)} · {formatDateShort(tx.createdAt)}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-xs font-black ${isIn ? "text-[#0070F3]" : "text-[#FF0080]"}`}>
                          {isIn ? "+" : "-"}Rp {formatRupiah(tx.price)}
                        </p>
                        {(tx.pgmReward ?? 0) > 0 && (
                          <p className="text-[10px] text-yellow-400 flex items-center justify-end gap-0.5">
                            <Coins size={8} />+{tx.pgmReward}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
