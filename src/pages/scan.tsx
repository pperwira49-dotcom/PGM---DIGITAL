import { useState, useEffect, useRef, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, X, CheckCircle, XCircle, Loader2,
  Camera, CameraOff, ZoomIn, User, Store
} from "lucide-react";
import { Html5Qrcode, Html5QrcodeSupportedFormats } from "html5-qrcode";
import { PageTransition } from "@/components/PageTransition";
import { useAuth } from "@/hooks/useAuth";
import {
  transferViaQR, payMerchantQR, getUserById,
  formatRupiah, type UserProfile
} from "@/lib/transactions";

type ScanState =
  | "requesting"
  | "scanning"
  | "denied"
  | "unsupported"
  | "result"
  | "amount-input"
  | "confirming"
  | "processing"
  | "success"
  | "failed";

type QRKind = "pgm-user" | "merchant" | "unknown";

interface ParsedQR {
  kind: QRKind;
  raw: string;
  uid?: string;
  name?: string;
  merchantId?: string;
  amount?: number;
}

function parseQR(data: string): ParsedQR {
  // PGM user QR: pgm://user?uid=xxx&name=xxx
  if (data.startsWith("pgm://user?")) {
    try {
      const qs = new URLSearchParams(data.replace("pgm://user?", ""));
      return {
        kind: "pgm-user",
        raw: data,
        uid: qs.get("uid") ?? undefined,
        name: decodeURIComponent(qs.get("name") ?? ""),
      };
    } catch { /* fall through */ }
  }
  // PGM merchant: pgm://merchant?id=xxx&name=xxx&amount=xxx
  if (data.startsWith("pgm://merchant?")) {
    try {
      const qs = new URLSearchParams(data.replace("pgm://merchant?", ""));
      const amt = qs.get("amount");
      return {
        kind: "merchant",
        raw: data,
        merchantId: qs.get("id") ?? "MERCHANT",
        name: decodeURIComponent(qs.get("name") ?? "Merchant"),
        amount: amt ? parseInt(amt, 10) : undefined,
      };
    } catch { /* fall through */ }
  }
  // Generic URL or text → treat as unknown merchant
  const name = data.length > 40 ? data.slice(0, 40) + "…" : data;
  return { kind: "unknown", raw: data, name, merchantId: "EXT-QR" };
}

const SCANNER_ID = "pgm-qr-scanner-element";

const GOLD = "#D4AF37";
const GOLD_LIGHT = "#FFD700";

export default function ScanPage() {
  const [, navigate] = useLocation();
  const { user, profile } = useAuth();
  const [state, setState] = useState<ScanState>("requesting");
  const [parsed, setParsed] = useState<ParsedQR | null>(null);
  const [receiverProfile, setReceiverProfile] = useState<UserProfile | null>(null);
  const [amountStr, setAmountStr] = useState("");
  const [txId, setTxId] = useState("");
  const [failReason, setFailReason] = useState("");
  const [torchOn, setTorchOn] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const startedRef = useRef(false);

  const amount = parseInt(amountStr.replace(/\D/g, ""), 10) || 0;

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const sc = scannerRef.current;
        scannerRef.current = null;
        if (sc.isScanning) await sc.stop();
        await sc.clear();
      } catch { /* ignore cleanup errors */ }
    }
  }, []);

  const startScanner = useCallback(async () => {
    if (startedRef.current) return;
    startedRef.current = true;

    if (!navigator.mediaDevices?.getUserMedia) {
      setState("unsupported");
      return;
    }

    try {
      // First request permission explicitly for better UX
      await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    } catch (err: unknown) {
      const e = err as { name?: string };
      if (e?.name === "NotAllowedError" || e?.name === "PermissionDeniedError") {
        setState("denied");
        return;
      }
      setState("unsupported");
      return;
    }

    const el = document.getElementById(SCANNER_ID);
    if (!el) { startedRef.current = false; return; }

    const qr = new Html5Qrcode(SCANNER_ID, {
      verbose: false,
      formatsToSupport: [
        Html5QrcodeSupportedFormats.QR_CODE,
        Html5QrcodeSupportedFormats.EAN_13,
        Html5QrcodeSupportedFormats.EAN_8,
        Html5QrcodeSupportedFormats.CODE_128,
        Html5QrcodeSupportedFormats.CODE_39,
        Html5QrcodeSupportedFormats.DATA_MATRIX,
      ],
    });
    scannerRef.current = qr;

    try {
      await qr.start(
        { facingMode: { ideal: "environment" } },
        { fps: 12, qrbox: { width: 240, height: 240 }, aspectRatio: 1 },
        (decodedText) => {
          void handleScanSuccess(decodedText);
        },
        () => { /* scan failure per frame — ignore */ }
      );
      setState("scanning");
    } catch {
      setState("denied");
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    // Give the DOM a frame to render the container div
    const t = setTimeout(() => { void startScanner(); }, 100);
    return () => {
      clearTimeout(t);
      void stopScanner();
      startedRef.current = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleScanSuccess = async (data: string) => {
    await stopScanner();
    const p = parseQR(data);
    setParsed(p);

    if (p.kind === "pgm-user" && p.uid) {
      // Fetch the receiver's profile
      setState("result");
      try {
        const rec = await getUserById(p.uid);
        setReceiverProfile(rec);
      } catch { /* ignore */ }
      setState("amount-input");
    } else {
      setState("result");
    }
  };

  const handlePay = async () => {
    if (!user || !parsed) return;
    setState("processing");
    try {
      let id: string;
      if (parsed.kind === "pgm-user" && parsed.uid) {
        id = await transferViaQR(
          user.uid,
          parsed.uid,
          parsed.name ?? parsed.uid,
          amount
        );
      } else {
        const payAmount = parsed.amount ?? amount;
        id = await payMerchantQR(
          user.uid,
          parsed.name ?? "Merchant",
          parsed.merchantId ?? "QR",
          payAmount
        );
      }
      setTxId(id);
      setState("success");
    } catch (err: unknown) {
      const msg = (err as Error)?.message ?? "";
      setFailReason(
        msg === "INSUFFICIENT_BALANCE"
          ? "Saldo tidak mencukupi."
          : msg === "RECEIVER_NOT_FOUND"
          ? "Akun penerima tidak ditemukan."
          : "Transaksi gagal. Coba lagi."
      );
      setState("failed");
    }
  };

  const restart = async () => {
    setParsed(null);
    setReceiverProfile(null);
    setAmountStr("");
    setFailReason("");
    startedRef.current = false;
    setState("requesting");
    setTimeout(() => { void startScanner(); }, 150);
  };

  const payAmount =
    parsed?.kind === "pgm-user" ? amount :
    parsed?.amount ?? amount;

  /* ─── Success ─── */
  if (state === "success") {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
            className="w-24 h-24 rounded-full flex items-center justify-center"
            style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_LIGHT})`, boxShadow: `0 0 40px ${GOLD}50` }}>
            <CheckCircle size={48} className="text-black" />
          </motion.div>
          <div className="text-center space-y-1">
            <p className="text-xl font-black text-white">Pembayaran Berhasil!</p>
            <p className="text-3xl font-black" style={{ color: GOLD }}>Rp {formatRupiah(payAmount)}</p>
            {parsed?.name && <p className="text-muted-foreground text-sm">ke <span className="text-white font-bold">{parsed.name}</span></p>}
            <p className="text-xs text-muted-foreground mt-2">
              Saldo tersisa: <span className="font-bold" style={{ color: GOLD }}>Rp {formatRupiah(profile?.balance ?? 0)}</span>
            </p>
          </div>
          {txId && (
            <div className="w-full rounded-xl p-3 border text-center"
              style={{ background: `${GOLD}08`, borderColor: `${GOLD}25` }}>
              <p className="text-xs text-muted-foreground">ID Transaksi</p>
              <p className="text-sm font-bold font-mono" style={{ color: GOLD }}>{txId}</p>
            </div>
          )}
          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/history")}
              className="w-full py-3.5 rounded-xl border border-white/10 text-white/80 text-sm font-semibold">
              Lihat Riwayat
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/dashboard")}
              className="w-full py-3.5 rounded-xl font-bold text-black text-sm relative overflow-hidden">
              <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_LIGHT})` }} />
              <span className="relative z-10">Kembali ke Beranda</span>
            </motion.button>
          </div>
        </div>
      </PageTransition>
    );
  }

  /* ─── Failed ─── */
  if (state === "failed") {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 200 }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-[#FF0080] to-[#7928CA] flex items-center justify-center shadow-[0_0_40px_rgba(255,0,128,0.4)]">
            <XCircle size={48} className="text-white" />
          </motion.div>
          <div className="text-center">
            <p className="text-xl font-black text-white">Pembayaran Gagal</p>
            <p className="text-[#FF0080] text-sm mt-1">{failReason}</p>
          </div>
          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/topup")}
              className="w-full py-3.5 rounded-xl border border-primary/30 text-primary text-sm font-semibold">
              Top Up Saldo
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={restart}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
              <span className="relative z-10">Scan Ulang</span>
            </motion.button>
          </div>
        </div>
      </PageTransition>
    );
  }

  /* ─── Camera denied / unsupported ─── */
  if (state === "denied" || state === "unsupported") {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6 text-center">
          <div className="w-20 h-20 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <CameraOff size={36} className="text-muted-foreground" />
          </div>
          <div>
            <p className="text-white font-black text-lg">
              {state === "denied" ? "Akses Kamera Ditolak" : "Kamera Tidak Didukung"}
            </p>
            <p className="text-muted-foreground text-sm mt-2 leading-relaxed">
              {state === "denied"
                ? "Izinkan akses kamera di pengaturan browser Anda, lalu coba lagi."
                : "Browser Anda tidak mendukung akses kamera. Coba gunakan Chrome atau Safari."}
            </p>
          </div>
          <div className="w-full space-y-3">
            <motion.button whileTap={{ scale: 0.97 }} onClick={restart}
              className="w-full py-3.5 rounded-xl font-bold text-white text-sm relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-[#7928CA] to-[#0070F3]" />
              <span className="relative z-10 flex items-center justify-center gap-2">
                <Camera size={16} /> Coba Lagi
              </span>
            </motion.button>
            <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/dashboard")}
              className="w-full py-3.5 rounded-xl border border-white/10 text-muted-foreground text-sm font-semibold">
              Kembali
            </motion.button>
          </div>
        </div>
      </PageTransition>
    );
  }

  /* ─── Main scanner UI ─── */
  return (
    <PageTransition>
      <div className="relative min-h-full bg-black overflow-hidden">
        {/* Camera feed container — always in DOM so html5-qrcode can mount */}
        <div
          id={SCANNER_ID}
          className="absolute inset-0 z-0"
          style={{ width: "100%", height: "100%" }}
        />

        {/* Dark vignette overlay */}
        <div className="absolute inset-0 z-10 pointer-events-none"
          style={{
            background: "radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.85) 100%)"
          }}
        />

        {/* Top bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 pt-14 pb-4">
          <motion.button whileTap={{ scale: 0.9 }} onClick={() => navigate("/dashboard")}
            className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </motion.button>
          <div className="text-center">
            <p className="text-white font-bold text-sm">Scan QR / Barcode</p>
            {state === "scanning" && (
              <p className="text-[10px] text-white/50 mt-0.5">Arahkan ke QR code atau barcode</p>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => setTorchOn(v => !v)}
            className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-colors ${torchOn ? "bg-yellow-500/80 border-yellow-400" : "bg-black/50 border-white/20"}`}
          >
            <ZoomIn size={16} className={torchOn ? "text-black" : "text-white"} />
          </motion.button>
        </div>

        {/* Scan frame overlay */}
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          {state === "scanning" && (
            <div className="relative w-60 h-60">
              {/* Corner markers with gold glow */}
              {[
                "top-0 left-0 border-t-[3px] border-l-[3px] rounded-tl-2xl",
                "top-0 right-0 border-t-[3px] border-r-[3px] rounded-tr-2xl",
                "bottom-0 left-0 border-b-[3px] border-l-[3px] rounded-bl-2xl",
                "bottom-0 right-0 border-b-[3px] border-r-[3px] rounded-br-2xl",
              ].map((cls, i) => (
                <div key={i} className={`absolute w-10 h-10 ${cls}`}
                  style={{ borderColor: GOLD, filter: `drop-shadow(0 0 6px ${GOLD})` }} />
              ))}

              {/* Scanning beam */}
              <motion.div
                animate={{ y: [0, 216, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute left-0 right-0 h-[2px]"
                style={{
                  background: `linear-gradient(90deg, transparent, ${GOLD}, ${GOLD_LIGHT}, ${GOLD}, transparent)`,
                  boxShadow: `0 0 10px ${GOLD}`,
                }}
              />
            </div>
          )}

          {state === "requesting" && (
            <div className="flex flex-col items-center gap-4">
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                className="w-10 h-10 border-2 rounded-full"
                style={{ borderColor: `${GOLD}30`, borderTopColor: GOLD }} />
              <p className="text-white/60 text-sm">Mengakses kamera...</p>
            </div>
          )}
        </div>

        {/* Bottom info bar */}
        {state === "scanning" && (
          <div className="absolute bottom-0 left-0 right-0 z-20 px-4 pb-8 space-y-4">
            <p className="text-center text-xs text-white/40">Mendukung QRIS • QR Transfer PGM • Barcode</p>
            <div className="flex justify-center gap-2 flex-wrap">
              {["QRIS", "PGM Transfer", "GoPay", "OVO", "Dana"].map(p => (
                <div key={p} className="px-2.5 py-1 rounded-full text-[10px] border"
                  style={{ background: `${GOLD}08`, borderColor: `${GOLD}20`, color: `${GOLD}99` }}>
                  {p}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ─── Result Sheets ─── */}
        <AnimatePresence>
          {/* Unknown QR / Merchant result */}
          {state === "result" && parsed && parsed.kind !== "pgm-user" && (
            <motion.div
              key="result-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="absolute inset-x-0 bottom-0 z-30 rounded-t-3xl overflow-hidden"
            >
              <div className="h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, ${GOLD_LIGHT}, transparent)` }} />
              <div className="bg-[#0A0A0A] px-5 pt-5 pb-8">
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-1 rounded-full" style={{ background: `${GOLD}40` }} />
                </div>
                <button onClick={() => setState("scanning")} className="absolute top-4 right-5">
                  <X size={18} className="text-muted-foreground" />
                </button>

                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center"
                    style={{ background: `${GOLD}15` }}>
                    <Store size={22} style={{ color: GOLD }} />
                  </div>
                  <div>
                    <p className="text-white font-black">{parsed.name ?? "QR Code"}</p>
                    <p className="text-xs text-muted-foreground">
                      {parsed.merchantId ? `ID: ${parsed.merchantId}` : "Pembayaran QR"}
                    </p>
                  </div>
                </div>

                {parsed.amount ? (
                  <div className="rounded-xl p-4 mb-5 border text-center"
                    style={{ background: `${GOLD}08`, borderColor: `${GOLD}20` }}>
                    <p className="text-xs text-muted-foreground mb-1">Total Bayar</p>
                    <p className="text-3xl font-black" style={{ color: GOLD }}>Rp {formatRupiah(parsed.amount)}</p>
                  </div>
                ) : (
                  <div className="mb-5">
                    <p className="text-xs text-muted-foreground mb-2">Masukkan Nominal</p>
                    <div className="rounded-xl p-4 border flex items-center gap-2"
                      style={{ background: `${GOLD}05`, borderColor: `${GOLD}20` }}>
                      <span className="text-white/50 font-bold">Rp</span>
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="0"
                        value={amountStr}
                        onChange={e => {
                          const raw = e.target.value.replace(/\D/g, "");
                          const n = parseInt(raw, 10);
                          setAmountStr(isNaN(n) ? "" : formatRupiah(n));
                        }}
                        className="flex-1 bg-transparent text-2xl font-black text-white outline-none placeholder-white/20"
                      />
                    </div>
                  </div>
                )}

                <div className="rounded-xl overflow-hidden border mb-4"
                  style={{ borderColor: `${GOLD}15` }}>
                  {[
                    ["Saldo Anda", `Rp ${formatRupiah(profile?.balance ?? 0)}`],
                    ["Setelah Bayar", `Rp ${formatRupiah(Math.max(0, (profile?.balance ?? 0) - (parsed.amount ?? amount)))}`],
                  ].map(([label, val], i, arr) => (
                    <div key={label}
                      className={`flex justify-between px-4 py-3 ${i < arr.length - 1 ? "border-b" : ""}`}
                      style={{ background: `${GOLD}05`, borderColor: `${GOLD}10` }}>
                      <span className="text-xs text-muted-foreground">{label}</span>
                      <span className="text-xs font-bold text-white">{val}</span>
                    </div>
                  ))}
                </div>

                <div className="flex gap-3">
                  <button onClick={restart}
                    className="flex-1 py-3.5 rounded-xl border border-white/10 text-muted-foreground text-sm font-semibold">
                    Batal
                  </button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={handlePay}
                    disabled={(parsed.amount ?? amount) <= 0}
                    className="flex-1 py-3.5 rounded-xl font-black text-black text-sm relative overflow-hidden disabled:opacity-40">
                    <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_LIGHT})` }} />
                    <span className="relative z-10">Bayar Rp {formatRupiah(parsed.amount ?? amount)}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {/* PGM User transfer — amount input */}
          {(state === "amount-input" || state === "confirming") && parsed?.kind === "pgm-user" && (
            <motion.div
              key="transfer-sheet"
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
              className="absolute inset-x-0 bottom-0 z-30 rounded-t-3xl overflow-hidden"
            >
              <div className="h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${GOLD}, ${GOLD_LIGHT}, transparent)` }} />
              <div className="bg-[#0A0A0A] px-5 pt-5 pb-8">
                <div className="flex justify-center mb-4">
                  <div className="w-10 h-1 rounded-full" style={{ background: `${GOLD}40` }} />
                </div>
                <button onClick={restart} className="absolute top-4 right-5">
                  <X size={18} className="text-muted-foreground" />
                </button>

                <p className="text-xs text-muted-foreground mb-3">Transfer ke Pengguna PGM</p>

                <div className="flex items-center gap-3 mb-5">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg"
                    style={{ background: `${GOLD}15`, border: `1px solid ${GOLD}30`, color: GOLD }}>
                    {receiverProfile?.name?.[0]?.toUpperCase() ?? "?"}
                  </div>
                  <div>
                    <p className="text-white font-black">{receiverProfile?.name ?? parsed.name ?? "Pengguna PGM"}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <User size={10} style={{ color: GOLD }} />
                      <p className="text-[10px]" style={{ color: `${GOLD}80` }}>PGM DIGITAL Member</p>
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <p className="text-xs text-muted-foreground mb-2">Masukkan Nominal Transfer</p>
                  <div className="rounded-xl p-4 border flex items-center gap-2"
                    style={{ background: `${GOLD}05`, borderColor: `${GOLD}20` }}>
                    <span className="text-white/50 font-bold">Rp</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="0"
                      value={amountStr}
                      onChange={e => {
                        const raw = e.target.value.replace(/\D/g, "");
                        const n = parseInt(raw, 10);
                        setAmountStr(isNaN(n) ? "" : formatRupiah(n));
                      }}
                      className="flex-1 bg-transparent text-2xl font-black text-white outline-none placeholder-white/20"
                    />
                  </div>
                  {amount > 0 && (
                    <p className="text-xs mt-2" style={{ color: `${GOLD}80` }}>
                      Saldo setelah: <span style={{ color: GOLD, fontWeight: 700 }}>
                        Rp {formatRupiah(Math.max(0, (profile?.balance ?? 0) - amount))}
                      </span>
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <button onClick={restart}
                    className="flex-1 py-3.5 rounded-xl border border-white/10 text-muted-foreground text-sm font-semibold">
                    Batal
                  </button>
                  <motion.button whileTap={{ scale: 0.97 }} onClick={handlePay}
                    disabled={amount <= 0 || amount > (profile?.balance ?? 0)}
                    className="flex-1 py-3.5 rounded-xl font-black text-black text-sm relative overflow-hidden disabled:opacity-40">
                    <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${GOLD}, ${GOLD_LIGHT})` }} />
                    <span className="relative z-10">Transfer Rp {formatRupiah(amount)}</span>
                  </motion.button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Processing overlay */}
          {state === "processing" && (
            <motion.div key="processing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-40 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center gap-4">
              <Loader2 size={40} className="animate-spin" style={{ color: GOLD }} />
              <p className="text-white font-bold">Memproses...</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
