import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Smartphone, Wifi, CheckCircle, XCircle, Coins } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";
import { ConfirmModal } from "@/components/ConfirmModal";
import { useAuth } from "@/hooks/useAuth";
import { purchaseProduct, formatRupiah, calcPurchaseCoins } from "@/lib/transactions";

const providers = ["Telkomsel", "Indosat", "XL", "Tri", "AXIS", "Smartfren"];

const pulsaOptions = [
  { label: "10.000", price: 10000 },
  { label: "20.000", price: 20000 },
  { label: "25.000", price: 25000 },
  { label: "50.000", price: 50000 },
  { label: "100.000", price: 100000 },
];

const dataPackages = [
  { name: "1GB / 7 hari", price: 15000, provider: "Telkomsel" },
  { name: "3GB / 30 hari", price: 35000, provider: "Telkomsel" },
  { name: "10GB / 30 hari", price: 75000, provider: "Telkomsel" },
  { name: "20GB / 30 hari", price: 120000, provider: "Indosat" },
  { name: "Unlimited / 30 hari", price: 199000, provider: "XL" },
];

type Screen = "form" | "success" | "failed";

export default function PulsaPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const [tab, setTab] = useState<"pulsa" | "data">("pulsa");
  const [phone, setPhone] = useState("");
  const [selectedProvider, setSelectedProvider] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<number | null>(null);
  const [selectedLabel, setSelectedLabel] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [screen, setScreen] = useState<Screen>("form");
  const [failReason, setFailReason] = useState("");
  const [coinsEarned, setCoinsEarned] = useState(0);

  const productName =
    tab === "pulsa"
      ? `Pulsa ${selectedProvider ?? ""} ${selectedLabel ?? ""}`.trim()
      : `${selectedLabel ?? ""} — ${selectedProvider ?? ""}`.trim();

  const pgmReward = calcPurchaseCoins(selectedPrice ?? 0);

  const handleConfirm = async () => {
    if (!user || !selectedPrice) return;
    setLoading(true);
    try {
      const result = await purchaseProduct(
        user.uid,
        tab === "pulsa" ? "pulsa" : "data",
        productName,
        phone.trim(),
        selectedPrice,
        selectedProvider ?? undefined
      );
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
            className="w-24 h-24 rounded-full bg-gradient-to-br from-[#7928CA] to-[#0070F3] flex items-center justify-center shadow-[0_0_40px_rgba(121,40,202,0.5)]">
            <CheckCircle size={48} className="text-white" />
          </motion.div>
          <div className="text-center space-y-1">
            <p className="text-xl font-black text-white">Transaksi Berhasil!</p>
            <p className="text-muted-foreground text-sm">{productName}</p>
            <p className="text-2xl font-black gradient-text">Rp {formatRupiah(selectedPrice!)}</p>
            <p className="text-muted-foreground text-sm">ke <span className="text-white font-bold">{phone}</span></p>
            <p className="text-xs text-muted-foreground">Saldo tersisa: <span className="text-primary font-bold">Rp {formatRupiah(profile?.balance ?? 0)}</span></p>
          </div>
          {coinsEarned > 0 && (
            <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.3 }}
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
          <h2 className="text-lg font-black text-white">Pulsa & Paket Data</h2>
        </div>

        <div className="bg-card rounded-xl px-4 py-2.5 border border-white/5 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Saldo Anda</span>
          <span className="text-sm font-black text-primary">Rp {formatRupiah(profile?.balance ?? 0)}</span>
        </div>

        <div className="flex bg-card rounded-xl p-1 border border-white/5">
          {(["pulsa", "data"] as const).map(t => (
            <button key={t} onClick={() => { setTab(t); setSelectedPrice(null); setSelectedLabel(null); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === t ? "bg-gradient-to-r from-[#7928CA] to-[#0070F3] text-white" : "text-muted-foreground"}`}>
              {t === "pulsa" ? <Smartphone size={15} /> : <Wifi size={15} />}
              {t === "pulsa" ? "Pulsa" : "Paket Data"}
            </button>
          ))}
        </div>

        <div className="bg-card rounded-xl p-4 border border-white/5">
          <p className="text-xs text-muted-foreground mb-2">Nomor Tujuan</p>
          <input type="tel" placeholder="08xx xxxx xxxx" value={phone}
            onChange={e => setPhone(e.target.value)}
            className="w-full bg-transparent text-white text-lg font-bold outline-none placeholder-muted-foreground" />
        </div>

        <div>
          <p className="text-xs text-muted-foreground mb-2">Pilih Operator</p>
          <div className="flex gap-2 flex-wrap">
            {providers.map(p => (
              <button key={p} onClick={() => setSelectedProvider(p)}
                className={`px-3 py-1.5 rounded-full text-xs border transition-colors ${selectedProvider === p ? "border-primary bg-primary/10 text-primary" : "bg-card border-white/10 text-muted-foreground"}`}>
                {p}
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {tab === "pulsa" ? (
            <motion.div key="pulsa" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <p className="text-xs text-muted-foreground mb-2">Nominal Pulsa</p>
              <div className="grid grid-cols-3 gap-2">
                {pulsaOptions.map(opt => (
                  <motion.button key={opt.label} whileTap={{ scale: 0.95 }}
                    onClick={() => { setSelectedPrice(opt.price); setSelectedLabel(opt.label); }}
                    className={`py-3 rounded-xl border transition-all ${selectedPrice === opt.price ? "border-primary bg-primary/10 text-primary shadow-[0_0_12px_rgba(121,40,202,0.3)]" : "border-white/10 bg-card text-white"}`}>
                    <p className="text-sm font-bold">Rp {opt.label}</p>
                    {calcPurchaseCoins(opt.price) > 0 && (
                      <p className="text-[10px] text-yellow-400 mt-0.5">+{calcPurchaseCoins(opt.price)} coin</p>
                    )}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div key="data" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-2">
              {dataPackages.map((pkg, i) => (
                <motion.button key={i} whileTap={{ scale: 0.98 }}
                  onClick={() => { setSelectedPrice(pkg.price); setSelectedLabel(pkg.name); }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border transition-all ${selectedPrice === pkg.price ? "border-primary bg-primary/10 shadow-[0_0_12px_rgba(121,40,202,0.2)]" : "border-white/10 bg-card"}`}>
                  <div className="text-left">
                    <p className={`text-sm font-bold ${selectedPrice === pkg.price ? "text-primary" : "text-white"}`}>{pkg.name}</p>
                    <p className="text-xs text-muted-foreground">{pkg.provider}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white">Rp {formatRupiah(pkg.price)}</p>
                    {calcPurchaseCoins(pkg.price) > 0 && (
                      <p className="text-[10px] text-yellow-400">+{calcPurchaseCoins(pkg.price)} coin</p>
                    )}
                  </div>
                </motion.button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button whileTap={{ scale: 0.97 }} onClick={() => setShowModal(true)}
          disabled={!selectedPrice || !phone.trim()}
          className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden disabled:opacity-40">
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3] blur-md opacity-40" />
          <span className="relative z-10">
            {selectedPrice ? `Beli — Rp ${formatRupiah(selectedPrice)}` : "Pilih Produk"}
          </span>
        </motion.button>

        <ConfirmModal
          open={showModal} onClose={() => setShowModal(false)}
          onConfirm={handleConfirm} loading={loading}
          icon={tab === "pulsa" ? "📱" : "📡"}
          title={tab === "pulsa" ? "Beli Pulsa" : "Beli Paket Data"}
          product={productName} target={phone} targetLabel="Nomor Tujuan"
          price={selectedPrice ?? 0} currentBalance={profile?.balance ?? 0}
          pgmReward={pgmReward} accentColor="#7928CA"
        />
      </div>
    </PageTransition>
  );
}
