import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Plane, Train, Bus, Music, Search, Calendar, MapPin } from "lucide-react";
import { useLocation } from "wouter";
import { PageTransition } from "@/components/PageTransition";

const types = [
  { key: "flight", label: "Pesawat", icon: Plane },
  { key: "train", label: "Kereta", icon: Train },
  { key: "bus", label: "Bus", icon: Bus },
  { key: "event", label: "Konser", icon: Music },
];

const results = [
  { from: "CGK", to: "DPS", time: "06:00 - 08:30", duration: "2j 30m", price: "899.000", airline: "Lion Air", seats: 12 },
  { from: "CGK", to: "DPS", time: "08:15 - 10:45", duration: "2j 30m", price: "1.250.000", airline: "Garuda", seats: 5 },
  { from: "CGK", to: "DPS", time: "12:00 - 14:30", duration: "2j 30m", price: "750.000", airline: "Citilink", seats: 23 },
  { from: "CGK", to: "DPS", time: "16:30 - 19:00", duration: "2j 30m", price: "980.000", airline: "Batik Air", seats: 8 },
];

export default function TicketPage() {
  const [, navigate] = useLocation();
  const [type, setType] = useState("flight");
  const [searched, setSearched] = useState(false);

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 px-4 space-y-4">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </motion.button>
          <h2 className="text-lg font-black text-white">Pemesanan Tiket</h2>
        </div>

        {/* Type tabs */}
        <div className="grid grid-cols-4 gap-2">
          {types.map(t => (
            <motion.button
              key={t.key}
              whileTap={{ scale: 0.93 }}
              onClick={() => setType(t.key)}
              className={`flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all ${type === t.key ? "border-primary bg-primary/10" : "border-white/10 bg-card"}`}
            >
              <t.icon size={18} className={type === t.key ? "text-primary" : "text-muted-foreground"} />
              <span className={`text-[10px] font-semibold ${type === t.key ? "text-primary" : "text-muted-foreground"}`}>{t.label}</span>
            </motion.button>
          ))}
        </div>

        {/* Search form */}
        <div className="bg-card rounded-2xl p-4 border border-white/5 space-y-3">
          <div className="flex items-center gap-3 border-b border-white/5 pb-3">
            <MapPin size={16} className="text-[#FF0080] shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Dari</p>
              <input defaultValue="Jakarta (CGK)" className="bg-transparent text-sm font-bold text-white outline-none w-full" />
            </div>
          </div>
          <div className="flex items-center gap-3 border-b border-white/5 pb-3">
            <MapPin size={16} className="text-[#0070F3] shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Ke</p>
              <input defaultValue="Bali (DPS)" className="bg-transparent text-sm font-bold text-white outline-none w-full" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-[#7928CA] shrink-0" />
            <div className="flex-1">
              <p className="text-[10px] text-muted-foreground">Tanggal</p>
              <p className="text-sm font-bold text-white">Sabtu, 15 Mei 2026</p>
            </div>
          </div>
        </div>

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => setSearched(true)}
          className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden flex items-center justify-center gap-2"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
          <Search size={16} className="relative z-10" />
          <span className="relative z-10">Cari Tiket</span>
        </motion.button>

        {/* Results */}
        {searched && (
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground">Ditemukan {results.length} penerbangan</p>
            {results.map((r, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                className="bg-card rounded-xl p-3 border border-white/5"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-primary font-semibold">{r.airline}</span>
                  <span className="text-[10px] text-green-400">{r.seats} kursi</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="text-center">
                    <p className="text-lg font-black text-white">{r.from}</p>
                    <p className="text-xs text-muted-foreground">{r.time.split(" - ")[0]}</p>
                  </div>
                  <div className="flex flex-col items-center gap-1 flex-1 px-2">
                    <p className="text-[10px] text-muted-foreground">{r.duration}</p>
                    <div className="w-full flex items-center gap-1">
                      <div className="w-1.5 h-1.5 rounded-full bg-[#FF0080]" />
                      <div className="flex-1 h-px bg-gradient-to-r from-[#FF0080] to-[#0070F3]" />
                      <Plane size={10} className="text-[#0070F3]" />
                    </div>
                    <p className="text-[10px] text-muted-foreground">Langsung</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-black text-white">{r.to}</p>
                    <p className="text-xs text-muted-foreground">{r.time.split(" - ")[1]}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                  <p className="text-base font-black text-white">Rp {r.price}</p>
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-[#7928CA] to-[#0070F3]" />
                    <span className="relative z-10">Pilih</span>
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
}
