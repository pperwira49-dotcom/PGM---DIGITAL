import { useState, useEffect, useRef } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Copy, Download, Share2, CheckCircle, QrCode } from "lucide-react";
import QRCode from "qrcode";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import { formatRupiah } from "@/lib/transactions";

const GOLD = "#D4AF37";
const GOLD_LIGHT = "#FFD700";

export default function MyQRPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const [copied, setCopied] = useState(false);

  const qrPayload = user
    ? `pgm://user?uid=${user.uid}&name=${encodeURIComponent(profile?.name ?? "")}`
    : "";

  useEffect(() => {
    if (!qrPayload) return;
    QRCode.toDataURL(qrPayload, {
      width: 320,
      margin: 2,
      color: { dark: "#0A0A0A", light: "#FFFFFF" },
      errorCorrectionLevel: "H",
    }).then(setQrDataUrl);
  }, [qrPayload]);

  const handleCopyUID = async () => {
    if (!user) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleDownload = () => {
    if (!qrDataUrl) return;
    const link = document.createElement("a");
    link.href = qrDataUrl;
    link.download = `pgm-qr-${user?.uid?.slice(0, 8)}.png`;
    link.click();
  };

  const handleShare = async () => {
    if (!qrPayload) return;
    if (navigator.share) {
      await navigator.share({
        title: "PGM DIGITAL QR Code",
        text: `Scan QR ini untuk transfer ke ${profile?.name ?? "saya"} via PGM DIGITAL`,
        url: qrPayload,
      });
    } else {
      handleCopyUID();
    }
  };

  return (
    <PageTransition>
      <div className="min-h-full pb-6" style={{ background: "#0A0A0A" }}>
        {/* Header */}
        <div className="flex items-center gap-3 px-4 pt-14 pb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-full flex items-center justify-center border"
            style={{ background: "#111", borderColor: `${GOLD}30` }}>
            <ArrowLeft size={16} style={{ color: GOLD }} />
          </motion.button>
          <div>
            <h2 className="text-base font-black text-white">My QR Code</h2>
            <p className="text-xs" style={{ color: `${GOLD}99` }}>Terima pembayaran & transfer</p>
          </div>
        </div>

        <div className="px-4 space-y-5">
          {/* QR Card */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="relative rounded-3xl overflow-hidden"
            style={{ background: "linear-gradient(145deg, #111111, #0A0A0A)", border: `1px solid ${GOLD}30` }}
          >
            {/* Gold top strip */}
            <div className="h-1 w-full" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, ${GOLD_LIGHT}, ${GOLD}, transparent)` }} />

            {/* Corner glow */}
            <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-10 pointer-events-none"
              style={{ background: GOLD, filter: "blur(40px)" }} />
            <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full opacity-10 pointer-events-none"
              style={{ background: GOLD, filter: "blur(40px)" }} />

            <div className="relative p-6">
              {/* User info */}
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center font-black text-lg"
                  style={{ background: `${GOLD}15`, border: `1px solid ${GOLD}40`, color: GOLD }}>
                  {profile?.name?.[0]?.toUpperCase() ?? "P"}
                </div>
                <div>
                  <p className="text-white font-black text-sm">{profile?.name ?? "—"}</p>
                  <p className="text-xs" style={{ color: `${GOLD}80` }}>PGM DIGITAL Member</p>
                </div>
                <div className="ml-auto text-right">
                  <p className="text-xs" style={{ color: `${GOLD}80` }}>Saldo</p>
                  <p className="text-sm font-black" style={{ color: GOLD }}>Rp {formatRupiah(profile?.balance ?? 0)}</p>
                </div>
              </div>

              {/* QR code */}
              <div className="flex justify-center mb-5">
                <div className="relative p-3 rounded-2xl"
                  style={{ background: "white", boxShadow: `0 0 30px ${GOLD}25` }}>
                  {/* Corner markers */}
                  {[
                    "top-1 left-1 border-t-2 border-l-2 rounded-tl-lg",
                    "top-1 right-1 border-t-2 border-r-2 rounded-tr-lg",
                    "bottom-1 left-1 border-b-2 border-l-2 rounded-bl-lg",
                    "bottom-1 right-1 border-b-2 border-r-2 rounded-br-lg",
                  ].map((cls, i) => (
                    <div key={i} className={`absolute w-5 h-5 ${cls}`}
                      style={{ borderColor: GOLD }} />
                  ))}

                  {qrDataUrl ? (
                    <motion.img
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={qrDataUrl}
                      alt="My QR"
                      className="w-48 h-48 rounded-lg block"
                    />
                  ) : (
                    <div className="w-48 h-48 rounded-lg flex items-center justify-center bg-white">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-8 h-8 border-2 rounded-full"
                        style={{ borderColor: `${GOLD}30`, borderTopColor: GOLD }}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Brand label */}
              <div className="text-center mb-4">
                <p className="text-xs font-black tracking-[0.2em] uppercase" style={{ color: GOLD }}>PGM DIGITAL</p>
                <p className="text-[10px] mt-0.5" style={{ color: `${GOLD}60` }}>Scan untuk Transfer / Bayar</p>
              </div>

              {/* UID chip */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={handleCopyUID}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-colors"
                style={{ background: `${GOLD}08`, borderColor: `${GOLD}20` }}
              >
                <div className="text-left">
                  <p className="text-[10px]" style={{ color: `${GOLD}70` }}>User ID</p>
                  <p className="text-xs font-mono font-bold text-white/80 tracking-wider">
                    {user?.uid?.slice(0, 20)}...
                  </p>
                </div>
                {copied ? (
                  <CheckCircle size={16} style={{ color: GOLD }} />
                ) : (
                  <Copy size={14} style={{ color: `${GOLD}80` }} />
                )}
              </motion.button>
            </div>
          </motion.div>

          {/* Action buttons */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Download, label: "Download", action: handleDownload },
              { icon: Share2, label: "Share", action: handleShare },
              { icon: QrCode, label: "Scan QR", action: () => navigate("/scan") },
            ].map((btn, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.93 }}
                onClick={btn.action}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.07 + 0.2 }}
                className="flex flex-col items-center gap-2 py-4 rounded-2xl border transition-colors"
                style={{ background: `${GOLD}08`, borderColor: `${GOLD}20` }}
              >
                <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: `${GOLD}15` }}>
                  <btn.icon size={18} style={{ color: GOLD }} />
                </div>
                <span className="text-xs font-semibold" style={{ color: `${GOLD}CC` }}>{btn.label}</span>
              </motion.button>
            ))}
          </div>

          {/* Info card */}
          <div className="rounded-2xl p-4 border space-y-2"
            style={{ background: `${GOLD}06`, borderColor: `${GOLD}15` }}>
            <p className="text-xs font-bold" style={{ color: GOLD }}>Cara Menggunakan</p>
            {[
              "Tunjukkan QR ini ke pengirim",
              "Mereka scan → masukkan nominal → konfirmasi",
              "Saldo masuk langsung ke dompet Anda",
            ].map((step, i) => (
              <div key={i} className="flex items-start gap-2">
                <span className="w-4 h-4 rounded-full text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5"
                  style={{ background: `${GOLD}20`, color: GOLD }}>
                  {i + 1}
                </span>
                <p className="text-xs text-white/60">{step}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
