import { useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  Bell, Shield, CreditCard, HelpCircle, ChevronRight,
  Star, LogOut, Settings, User
} from "lucide-react";
import { PGMLogo } from "@/components/PGMLogo";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import { logoutUser } from "@/lib/auth";

const menuItems = [
  { icon: User, label: "Data Diri", sub: "Kelola informasi pribadi" },
  { icon: Shield, label: "Keamanan", sub: "PIN, biometrik, password" },
  { icon: CreditCard, label: "Metode Pembayaran", sub: "Kartu & rekening tersimpan" },
  { icon: Bell, label: "Notifikasi", sub: "Atur preferensi notifikasi" },
  { icon: Settings, label: "Pengaturan", sub: "Tema, bahasa, privasi" },
  { icon: HelpCircle, label: "Bantuan & FAQ", sub: "Pusat bantuan 24/7" },
];

export default function ProfilePage() {
  const [, navigate] = useLocation();
  const { profile, user } = useAuth();

  const displayName = profile?.name ?? user?.email?.split("@")[0] ?? "—";
  const displayEmail = profile?.email ?? user?.email ?? "—";
  const pgmCoin = profile?.pgmCoin ?? 0;

  const handleLogout = async () => {
    await logoutUser();
    navigate("/login");
  };

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 space-y-4 relative overflow-hidden">
        {/* Ambient glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-60 h-60 rounded-full bg-[#7928CA]/15 blur-3xl pointer-events-none" />

        <div className="px-4 relative z-10">
          {/* Header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-black text-white">Profil Saya</h2>
            <PGMLogo className="w-7 h-7" />
          </div>

          {/* Avatar card */}
          <div className="relative rounded-2xl overflow-hidden mb-4">
            <div className="absolute inset-0 bg-gradient-to-br from-[#FF0080]/20 via-[#7928CA]/20 to-[#0070F3]/20" />
            <div className="absolute inset-0 border border-primary/20 rounded-2xl" />
            <div className="relative p-5 flex items-center gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3] p-[2px]">
                  <div className="w-full h-full rounded-full bg-muted flex items-center justify-center text-2xl">
                    👤
                  </div>
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#0070F3] border-2 border-black flex items-center justify-center">
                  <span className="text-[8px] font-black text-white">✓</span>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-white font-black text-base">{displayName}</p>
                <p className="text-muted-foreground text-xs">{displayEmail}</p>
                <p className="text-muted-foreground text-xs mt-0.5">PGM Member</p>
              </div>
            </div>
          </div>

          {/* Premium badge */}
          <div className="relative rounded-xl overflow-hidden mb-4">
            <div className="absolute inset-0 bg-gradient-to-r from-[#F7971E] to-[#FFD200]" />
            <div className="relative flex items-center gap-3 p-3">
              <Star size={18} className="text-white fill-white" />
              <div className="flex-1">
                <p className="text-white font-black text-sm">PGM PREMIUM MEMBER</p>
                <p className="text-white/80 text-xs">Aktif hingga 31 Des 2026</p>
              </div>
              <div className="text-right">
                <p className="text-white/90 text-xs">PGM Coin</p>
                <p className="text-white font-black text-sm">{pgmCoin}</p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {[
              { label: "Transaksi", value: "0" },
              { label: "Hemat", value: "Rp 0" },
              { label: "Level", value: "Starter" },
            ].map((stat, i) => (
              <div key={i} className="bg-card rounded-xl p-3 border border-white/5 text-center">
                <p className="text-sm font-black text-white">{stat.value}</p>
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Menu */}
          <div className="space-y-1">
            {menuItems.map((item, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center gap-3 bg-card rounded-xl p-3 border border-white/5"
              >
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                  <item.icon size={16} className="text-primary" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.sub}</p>
                </div>
                <ChevronRight size={14} className="text-muted-foreground" />
              </motion.button>
            ))}
          </div>

          {/* Logout */}
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={handleLogout}
            className="w-full mt-4 py-4 rounded-xl font-bold text-[#FF0080] text-sm border border-[#FF0080]/30 bg-[#FF0080]/5 flex items-center justify-center gap-2"
          >
            <LogOut size={16} />
            Keluar
          </motion.button>

          <p className="text-center text-[10px] text-muted-foreground mt-4">
            PGM DIGITAL v2.4.1 • PT PGM Fintech Indonesia
          </p>
        </div>
      </div>
    </PageTransition>
  );
}
