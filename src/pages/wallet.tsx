import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Plus, ArrowUpRight, ArrowDownLeft, RefreshCw, Coins } from "lucide-react";
import { PGMLogo } from "@/components/PGMLogo";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import { formatRupiah } from "@/lib/transactions";

const cryptos = [
  { name: "Bitcoin", symbol: "BTC", amount: "0.0042", value: "4.230.000", change: "+3.2%", up: true },
  { name: "Ethereum", symbol: "ETH", amount: "0.156", value: "1.890.000", change: "+1.8%", up: true },
  { name: "BNB", symbol: "BNB", amount: "2.41", value: "560.000", change: "-0.4%", up: false },
];

export default function WalletPage() {
  const [, navigate] = useLocation();
  const { profile } = useAuth();

  const balance = profile?.balance ?? 0;
  const pgmCoin = profile?.pgmCoin ?? 0;

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-4 px-4 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black text-white">Dompet Saya</h2>
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/topup")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/30 text-primary text-xs font-bold">
            <Plus size={12} />
            Top Up
          </motion.button>
        </div>

        {/* Main PGM Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative rounded-2xl overflow-hidden h-44"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3] blur-xl opacity-40" />
          <div className="absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle at 20% 50%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)`,
              backgroundSize: "40px 40px"
            }}
          />
          <div className="relative p-5 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between">
              <PGMLogo className="w-8 h-8" />
              <span className="text-white/70 text-xs font-bold tracking-widest">PGM PREMIUM</span>
            </div>
            <div>
              <p className="text-white/60 text-xs mb-1">Saldo Tersedia</p>
              <p className="text-white text-2xl font-black">Rp {formatRupiah(balance)}</p>
              <p className="text-white/50 text-xs mt-1 tracking-widest">**** **** **** 4821</p>
            </div>
          </div>
        </motion.div>

        {/* PGM Coin card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="relative rounded-2xl overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-[#F7971E]/30 to-[#FFD200]/30" />
          <div className="absolute inset-0 border border-[#F7971E]/20 rounded-2xl" />
          <div className="relative p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#F7971E]/20 flex items-center justify-center">
              <Coins size={22} className="text-[#F7971E]" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">PGM Coin</p>
              <p className="text-2xl font-black text-[#F7971E]">{pgmCoin}</p>
            </div>
            <div className="ml-auto text-right">
              <p className="text-xs text-muted-foreground">≈ Nilai</p>
              <p className="text-sm font-bold text-white">Rp {formatRupiah(pgmCoin * 1000)}</p>
            </div>
          </div>
        </motion.div>

        {/* Quick actions */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { icon: ArrowUpRight, label: "Kirim", color: "#FF0080", action: () => navigate("/transfer") },
            { icon: ArrowDownLeft, label: "Top Up", color: "#0070F3", action: () => navigate("/topup") },
            { icon: RefreshCw, label: "Riwayat", color: "#7928CA", action: () => navigate("/history") },
          ].map((action, i) => (
            <motion.button key={i} whileTap={{ scale: 0.94 }} onClick={action.action}
              className="flex flex-col items-center gap-2 bg-card rounded-xl py-4 border border-white/5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                style={{ background: `${action.color}20` }}>
                <action.icon size={18} style={{ color: action.color }} />
              </div>
              <span className="text-xs text-muted-foreground font-medium">{action.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Crypto holdings */}
        <div>
          <h3 className="text-sm font-bold text-white mb-3">Aset Kripto</h3>
          <div className="space-y-2">
            {cryptos.map((crypto, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.08 + 0.2 }}
                className="flex items-center gap-3 bg-card rounded-xl p-3 border border-white/5">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FF0080]/20 to-[#0070F3]/20 flex items-center justify-center">
                  <span className="text-xs font-black text-white">{crypto.symbol}</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-white">{crypto.name}</p>
                  <p className="text-xs text-muted-foreground">{crypto.amount} {crypto.symbol}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-white">Rp {crypto.value}</p>
                  <p className={`text-xs font-semibold ${crypto.up ? "text-[#0070F3]" : "text-[#FF0080]"}`}>{crypto.change}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
