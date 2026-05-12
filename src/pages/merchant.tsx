import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Store, Star, MapPin, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { PageTransition } from "@/components/PageTransition";

const categories = ["Semua", "Makanan", "Fashion", "Elektronik", "Kesehatan", "UMKM"];

const merchants = [
  { name: "Warung Makan Bu Siti", cat: "Makanan", rating: 4.8, location: "500m", promo: "Diskon 10%", icon: "🍜" },
  { name: "Batik Nusantara", cat: "Fashion", rating: 4.6, location: "1.2km", promo: "Cashback 5%", icon: "👘" },
  { name: "Toko Elektronik Maju", cat: "Elektronik", rating: 4.5, location: "800m", promo: "", icon: "💻" },
  { name: "Apotek Sehat Selalu", cat: "Kesehatan", rating: 4.9, location: "200m", promo: "Gratis Ongkir", icon: "💊" },
  { name: "Keripik Ibu Darsi", cat: "UMKM", rating: 4.7, location: "2.1km", promo: "New!", icon: "🥜" },
  { name: "Kopi Kenangan Rasa", cat: "Makanan", rating: 4.4, location: "300m", promo: "Buy 1 Get 1", icon: "☕" },
  { name: "Galeri Batik Jawa", cat: "Fashion", rating: 4.5, location: "3.2km", promo: "", icon: "🎨" },
  { name: "Warung Mie Ayam Pak Joko", cat: "UMKM", rating: 4.8, location: "700m", promo: "Promo Pagi", icon: "🍝" },
];

export default function MerchantPage() {
  const [, navigate] = useLocation();
  const [cat, setCat] = useState("Semua");
  const [search, setSearch] = useState("");

  const filtered = merchants.filter(m =>
    (cat === "Semua" || m.cat === cat) &&
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 px-4 space-y-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </motion.button>
          <h2 className="text-lg font-black text-white">Merchant & UMKM</h2>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 bg-card rounded-xl px-4 py-3 border border-white/5">
          <Search size={16} className="text-muted-foreground shrink-0" />
          <input
            placeholder="Cari merchant..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-sm text-white placeholder-muted-foreground outline-none"
          />
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${cat === c ? "bg-gradient-to-r from-[#FF0080] to-[#7928CA] text-white" : "bg-card border border-white/10 text-muted-foreground"}`}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Featured */}
        <div className="relative rounded-2xl overflow-hidden p-4">
          <div className="absolute inset-0 bg-gradient-to-br from-[#FF0080]/20 via-[#7928CA]/20 to-[#0070F3]/20 border border-primary/20" />
          <div className="relative flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#FF0080] to-[#7928CA] flex items-center justify-center text-2xl">
              🏆
            </div>
            <div>
              <p className="text-xs text-primary font-semibold">MERCHANT PILIHAN</p>
              <p className="text-sm font-bold text-white">Daftarkan UMKM Anda</p>
              <p className="text-xs text-muted-foreground">Bergabung dengan 10.000+ merchant</p>
            </div>
          </div>
        </div>

        {/* Merchant grid */}
        <div className="space-y-2">
          {filtered.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 bg-card rounded-xl p-3 border border-white/5"
            >
              <div className="w-12 h-12 rounded-2xl bg-muted flex items-center justify-center text-2xl shrink-0">
                {m.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{m.name}</p>
                <div className="flex items-center gap-3 mt-0.5">
                  <div className="flex items-center gap-1">
                    <Star size={10} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-[10px] text-muted-foreground">{m.rating}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <MapPin size={10} className="text-muted-foreground" />
                    <span className="text-[10px] text-muted-foreground">{m.location}</span>
                  </div>
                </div>
              </div>
              {m.promo && (
                <span className="shrink-0 px-2 py-1 rounded-lg bg-[#FF0080]/10 text-[#FF0080] text-[10px] font-bold">
                  {m.promo}
                </span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
