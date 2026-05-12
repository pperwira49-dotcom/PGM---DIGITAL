import { useState } from "react";
import { motion } from "framer-motion";
import { Search, ShoppingCart, Heart, Star, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";
import { PageTransition } from "@/components/PageTransition";

const categories = ["Semua", "Elektronik", "Fashion", "Kecantikan", "Olahraga"];

const products = [
  { name: "TWS Earbuds Pro X", price: "299.000", original: "450.000", rating: 4.7, icon: "🎧", hot: true },
  { name: "Kaos Polos Premium", price: "89.000", original: "120.000", rating: 4.5, icon: "👕", hot: false },
  { name: "Serum Wajah Glow", price: "145.000", original: "199.000", rating: 4.8, icon: "✨", hot: true },
  { name: "Sepatu Lari Sport", price: "389.000", original: "550.000", rating: 4.6, icon: "👟", hot: false },
  { name: "Power Bank 20000mAh", price: "199.000", original: "280.000", rating: 4.4, icon: "🔋", hot: false },
  { name: "Tas Ransel Canvas", price: "179.000", original: "250.000", rating: 4.5, icon: "🎒", hot: true },
];

export default function ShoppingPage() {
  const [, navigate] = useLocation();
  const [cat, setCat] = useState("Semua");
  const [liked, setLiked] = useState<number[]>([]);
  const [cart, setCart] = useState<number[]>([]);

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 px-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
              className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
              <ArrowLeft size={16} className="text-white" />
            </motion.button>
            <h2 className="text-lg font-black text-white">Belanja Online</h2>
          </div>
          <motion.button whileTap={{ scale: 0.9 }} className="relative w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <ShoppingCart size={16} className="text-white" />
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#FF0080] text-white text-[9px] font-bold flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </motion.button>
        </div>

        {/* Search */}
        <div className="flex items-center gap-3 bg-card rounded-xl px-4 py-3 border border-white/5">
          <Search size={16} className="text-muted-foreground" />
          <input placeholder="Cari produk..." className="flex-1 bg-transparent text-sm text-white placeholder-muted-foreground outline-none" />
        </div>

        {/* Banner */}
        <div className="relative rounded-2xl overflow-hidden h-24">
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
          <div className="relative p-4 flex items-center justify-between h-full">
            <div>
              <p className="text-white font-black text-base">HARBOLNAS 5.10</p>
              <p className="text-white/80 text-xs">Diskon hingga 90%</p>
            </div>
            <span className="text-4xl">🛍️</span>
          </div>
        </div>

        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map(c => (
            <button key={c} onClick={() => setCat(c)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${cat === c ? "bg-gradient-to-r from-[#FF0080] to-[#7928CA] text-white" : "bg-card border border-white/10 text-muted-foreground"}`}>
              {c}
            </button>
          ))}
        </div>

        {/* Products grid */}
        <div className="grid grid-cols-2 gap-3">
          {products.map((p, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.06 }}
              className="bg-card rounded-2xl p-3 border border-white/5 relative overflow-hidden"
            >
              {p.hot && (
                <div className="absolute top-2 left-2 px-1.5 py-0.5 rounded bg-[#FF0080] text-white text-[9px] font-bold">HOT</div>
              )}
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => setLiked(l => l.includes(i) ? l.filter(x => x !== i) : [...l, i])}
                className="absolute top-2 right-2"
              >
                <Heart size={14} className={liked.includes(i) ? "text-[#FF0080] fill-[#FF0080]" : "text-muted-foreground"} />
              </motion.button>
              <div className="w-full aspect-square rounded-xl bg-muted flex items-center justify-center text-4xl mb-2">
                {p.icon}
              </div>
              <p className="text-xs text-white font-semibold line-clamp-2 leading-tight">{p.name}</p>
              <div className="flex items-center gap-1 mt-1">
                <Star size={9} className="text-yellow-400 fill-yellow-400" />
                <span className="text-[10px] text-muted-foreground">{p.rating}</span>
              </div>
              <p className="text-sm font-black text-white mt-1">Rp {p.price}</p>
              <p className="text-[10px] text-muted-foreground line-through">Rp {p.original}</p>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setCart(c => [...c, i])}
                className="w-full mt-2 py-1.5 rounded-lg text-xs font-bold text-white relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-[#7928CA] to-[#0070F3]" />
                <span className="relative z-10">+ Keranjang</span>
              </motion.button>
            </motion.div>
          ))}
        </div>
      </div>
    </PageTransition>
  );
}
