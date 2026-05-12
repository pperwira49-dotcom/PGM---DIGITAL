import { useState } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, User, ArrowRight, CheckCircle } from "lucide-react";
import { PageTransition } from "@/components/PageTransition";

const contacts = [
  { name: "Budi Santoso", bank: "BCA", number: "1234567890" },
  { name: "Ani Wijaya", bank: "Mandiri", number: "0987654321" },
  { name: "Candra Maulana", bank: "BNI", number: "1122334455" },
  { name: "Dewi Putri", bank: "BRI", number: "5566778899" },
];

const nominals = ["50.000", "100.000", "200.000", "500.000", "1.000.000"];

export default function TransferPage() {
  const [, navigate] = useLocation();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [recipient, setRecipient] = useState<typeof contacts[0] | null>(null);
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");

  if (step === 3) {
    return (
      <PageTransition>
        <div className="min-h-full bg-black flex flex-col items-center justify-center px-6 gap-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring" }}
            className="w-24 h-24 rounded-full bg-gradient-to-br from-[#0070F3] to-[#7928CA] flex items-center justify-center"
          >
            <CheckCircle size={48} className="text-white" />
          </motion.div>
          <div className="text-center">
            <p className="text-xl font-black text-white">Transfer Berhasil!</p>
            <p className="text-3xl font-black gradient-text mt-2">Rp {amount}</p>
            <p className="text-muted-foreground text-sm mt-1">ke {recipient?.name}</p>
          </div>
          <motion.button whileTap={{ scale: 0.97 }} onClick={() => navigate("/dashboard")}
            className="w-full py-4 rounded-xl bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3] text-white font-bold text-sm">
            Selesai
          </motion.button>
        </div>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <div className="min-h-full bg-black pt-14 pb-6 px-4 space-y-5">
        <div className="flex items-center gap-3">
          <motion.button whileTap={{ scale: 0.9 }}
            onClick={() => step === 1 ? navigate("/dashboard") : setStep(s => (s - 1) as 1 | 2)}
            className="w-9 h-9 rounded-full bg-card border border-white/10 flex items-center justify-center">
            <ArrowLeft size={16} className="text-white" />
          </motion.button>
          <h2 className="text-lg font-black text-white">Transfer</h2>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {[1, 2].map(s => (
            <div key={s} className={`h-1 flex-1 rounded-full transition-all ${step >= s ? "bg-gradient-to-r from-[#FF0080] to-[#0070F3]" : "bg-white/10"}`} />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <div>
                <p className="text-sm font-bold text-white mb-1">Tujuan Transfer</p>
                <p className="text-xs text-muted-foreground">Pilih penerima atau masukkan nomor rekening</p>
              </div>
              <div className="bg-card rounded-xl p-4 border border-white/5">
                <input
                  placeholder="Nomor rekening / nama"
                  className="w-full bg-transparent text-white text-sm outline-none placeholder-muted-foreground"
                />
              </div>
              <div>
                <p className="text-xs text-muted-foreground mb-2">Kontak Sering</p>
                <div className="space-y-2">
                  {contacts.map((c, i) => (
                    <motion.button key={i} whileTap={{ scale: 0.98 }}
                      onClick={() => { setRecipient(c); setStep(2); }}
                      className="w-full flex items-center gap-3 bg-card rounded-xl p-3 border border-white/5">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF0080]/30 to-[#0070F3]/30 flex items-center justify-center">
                        <User size={16} className="text-white" />
                      </div>
                      <div className="flex-1 text-left">
                        <p className="text-sm font-semibold text-white">{c.name}</p>
                        <p className="text-xs text-muted-foreground">{c.bank} • {c.number}</p>
                      </div>
                      <ArrowRight size={14} className="text-muted-foreground" />
                    </motion.button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              {recipient && (
                <div className="flex items-center gap-3 bg-card rounded-xl p-3 border border-white/5">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FF0080]/30 to-[#0070F3]/30 flex items-center justify-center">
                    <User size={16} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{recipient.name}</p>
                    <p className="text-xs text-muted-foreground">{recipient.bank} • {recipient.number}</p>
                  </div>
                </div>
              )}
              <div className="bg-card rounded-2xl p-5 border border-white/5 text-center">
                <p className="text-xs text-muted-foreground mb-2">Nominal Transfer</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-muted-foreground text-lg">Rp</span>
                  <input
                    type="number"
                    placeholder="0"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="bg-transparent text-3xl font-black text-white outline-none w-40 text-center"
                  />
                </div>
                <p className="text-xs text-muted-foreground mt-2">Saldo: Rp 12.850.000</p>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {nominals.map(n => (
                  <button key={n} onClick={() => setAmount(n)}
                    className="py-2 rounded-xl bg-card border border-white/10 text-xs text-white font-semibold">
                    {n}
                  </button>
                ))}
              </div>
              <div className="bg-card rounded-xl p-3 border border-white/5">
                <input
                  placeholder="Catatan (opsional)"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  className="w-full bg-transparent text-sm text-white outline-none placeholder-muted-foreground"
                />
              </div>
              <motion.button whileTap={{ scale: 0.97 }} onClick={() => setStep(3)}
                disabled={!amount}
                className="w-full py-4 rounded-xl font-bold text-white text-sm relative overflow-hidden disabled:opacity-40">
                <div className="absolute inset-0 bg-gradient-to-r from-[#FF0080] via-[#7928CA] to-[#0070F3]" />
                <span className="relative z-10">Konfirmasi Transfer</span>
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PageTransition>
  );
}
