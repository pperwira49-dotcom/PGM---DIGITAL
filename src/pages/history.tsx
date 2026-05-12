import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, TrendingUp, TrendingDown, RefreshCw, Plus, Coins } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import {
  getUserTransactions, formatRupiah, txIcon, txLabel,
  type Transaction, type TxType
} from "@/lib/transactions";

function formatDate(ts: unknown): string {
  if (!ts) return "—";
  let date: Date;
  if (typeof (ts as { toDate?: () => Date }).toDate === "function") {
    date = (ts as { toDate: () => Date }).toDate();
  } else {
    date = new Date(ts as string | number);
  }
  return date.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

type Filter = "all" | "topup" | "pulsa" | "pln" | "ewallet" | "qr";

const filterTabs: { key: Filter; label: string }[] = [
  { key: "all", label: "Semua" },
  { key: "topup", label: "Top Up" },
  { key: "pulsa", label: "Pulsa/Data" },
  { key: "pln", label: "PLN" },
  { key: "ewallet", label: "E-Wallet" },
  { key: "qr", label: "QR" },
];

function matchFilter(tx: Transaction, filter: Filter): boolean {
  if (filter === "all") return true;
  if (filter === "topup") return tx.type === "topup";
  if (filter === "pulsa") return tx.type === "pulsa" || tx.type === "data";
  if (filter === "pln") return tx.type === "pln";
  if (filter === "ewallet") return ["dana", "ovo", "gopay", "transfer"].includes(tx.type);
  if (filter === "qr") return tx.type === "qrpay" || tx.type === "qrtransfer";
  return true;
}

export default function HistoryPage() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const [filter, setFilter] = useState<Filter>("all");
  const [transactions, setTransactions] = useState<(Transaction & { id: string })[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchHistory = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const txs = await getUserTransactions(user.uid);
      setTransactions(txs);
    } catch (err) {
      console.error("Failed to load transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void fetchHistory(); }, [user]);

  const filtered = transactions.filter(tx => matchFilter(tx, filter));
  const totalIn = transactions.filter(t => t.type === "topup").reduce((s, t) => s + t.price, 0);
  const totalOut = transactions.filter(t => t.type !== "topup").reduce((s, t) => s + t.price, 0);
  const totalCoins = transactions.reduce((s, t) => s + (t.pgmReward ?? 0), 0);

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 px-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
              className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
              <ArrowLeft size={16} className="text-white" />
            </motion.button>
            <h2 className="text-lg font-black text-white">Riwayat Transaksi</h2>
          </div>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => void fetchHistory()}
            className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <RefreshCw size={14} className={`text-white ${loading ? "animate-spin" : ""}`} />
          </motion.button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-3 gap-2">
          <div className="bg-card rounded-xl p-3 border border-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingUp size={12} className="text-[#0070F3]" />
              <span className="text-[10px] text-muted-foreground">Masuk</span>
            </div>
            <p className="text-xs font-black text-[#0070F3]">+{formatRupiah(totalIn)}</p>
          </div>
          <div className="bg-card rounded-xl p-3 border border-white/5">
            <div className="flex items-center gap-1.5 mb-1">
              <TrendingDown size={12} className="text-[#FF0080]" />
              <span className="text-[10px] text-muted-foreground">Keluar</span>
            </div>
            <p className="text-xs font-black text-[#FF0080]">-{formatRupiah(totalOut)}</p>
          </div>
          <div className="bg-card rounded-xl p-3 border border-yellow-500/10">
            <div className="flex items-center gap-1.5 mb-1">
              <Coins size={12} className="text-yellow-400" />
              <span className="text-[10px] text-muted-foreground">Coin</span>
            </div>
            <p className="text-xs font-black text-yellow-400">+{totalCoins}</p>
          </div>
        </div>

        {/* Filter pills */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
          {filterTabs.map(f => (
            <button key={f.key} onClick={() => setFilter(f.key)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${filter === f.key ? "bg-primary border-primary text-white" : "bg-card border-white/10 text-muted-foreground"}`}>
              {f.label}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-12 gap-3">
            <div className="w-8 h-8 border-2 border-white/20 border-t-primary rounded-full animate-spin" />
            <p className="text-xs text-muted-foreground">Memuat transaksi...</p>
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center py-12 gap-3">
            <span className="text-5xl">📭</span>
            <p className="text-white font-bold text-sm">Belum ada transaksi</p>
            <p className="text-muted-foreground text-xs text-center">
              {filter === "all" ? "Mulai dengan top up saldo." : `Belum ada transaksi ${filterTabs.find(f => f.key === filter)?.label ?? ""}.`}
            </p>
            <motion.button whileTap={{ scale: 0.95 }} onClick={() => navigate("/topup")}
              className="flex items-center gap-1.5 mt-1 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-semibold">
              <Plus size={12} /> Top Up Sekarang
            </motion.button>
          </motion.div>
        )}

        {/* Transaction list */}
        {!loading && filtered.length > 0 && (
          <AnimatePresence>
            <div className="space-y-2">
              {filtered.map((tx, i) => {
                const isIn = tx.type === "topup";
                const type = tx.type as TxType;
                return (
                  <motion.div key={tx.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    className="bg-card rounded-xl p-3 border border-white/5"
                  >
                    <div className="flex items-center gap-3">
                      {/* Icon */}
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${isIn ? "bg-[#0070F3]/10" : "bg-[#FF0080]/10"}`}>
                        {txIcon(type)}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-semibold truncate">{tx.product}</p>
                        <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                          <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${isIn ? "bg-[#0070F3]/15 text-[#0070F3]" : "bg-[#FF0080]/15 text-[#FF0080]"}`}>
                            {txLabel(type)}
                          </span>
                          {tx.provider && (
                            <span className="text-[10px] text-muted-foreground">{tx.provider}</span>
                          )}
                          {tx.target && tx.target !== "-" && (
                            <span className="text-[10px] text-muted-foreground truncate max-w-[90px]">{tx.target}</span>
                          )}
                        </div>
                        <p className="text-[10px] text-muted-foreground mt-0.5">{formatDate(tx.createdAt)}</p>
                      </div>

                      {/* Amount + rewards */}
                      <div className="text-right shrink-0">
                        <p className={`text-sm font-black ${isIn ? "text-[#0070F3]" : "text-[#FF0080]"}`}>
                          {isIn ? "+" : "-"}Rp {formatRupiah(tx.price)}
                        </p>
                        <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${tx.status === "success" ? "bg-green-500/15 text-green-400" : "bg-red-500/15 text-red-400"}`}>
                          {tx.status === "success" ? "Sukses" : "Gagal"}
                        </span>
                        {(tx.pgmReward ?? 0) > 0 && (
                          <p className="text-[10px] text-yellow-400 font-bold mt-0.5 flex items-center justify-end gap-0.5">
                            <Coins size={9} /> +{tx.pgmReward}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Transaction ID */}
                    {tx.transactionId && (
                      <p className="text-[9px] text-white/20 mt-2 font-mono">{tx.transactionId}</p>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </AnimatePresence>
        )}
      </div>
    </PageTransition>
  );
}
