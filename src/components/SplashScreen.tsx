import { motion } from "framer-motion";

export function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[9999] bg-black flex flex-col items-center justify-center overflow-hidden">
      {/* Ambient glow layers */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #7928CA, #FF0080, transparent)" }} />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full opacity-10 blur-3xl"
        style={{ background: "#0070F3" }} />

      {/* Rotating ring */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute w-52 h-52 rounded-full border border-dashed opacity-20"
        style={{ borderColor: "#7928CA" }}
      />
      <motion.div
        animate={{ rotate: -360 }}
        transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        className="absolute w-64 h-64 rounded-full border border-dashed opacity-10"
        style={{ borderColor: "#FF0080" }}
      />

      {/* Logo */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 180, damping: 18, delay: 0.1 }}
        className="relative"
      >
        {/* Glow behind logo */}
        <div className="absolute inset-0 blur-2xl rounded-3xl opacity-60"
          style={{ background: "linear-gradient(135deg, #FF0080, #7928CA, #0070F3)" }} />

        {/* Hexagon logo */}
        <div className="relative w-24 h-24 rounded-3xl flex items-center justify-center"
          style={{ background: "linear-gradient(135deg, #FF0080, #7928CA, #0070F3)" }}>
          <span className="text-white font-black text-3xl tracking-tight">PGM</span>
        </div>
      </motion.div>

      {/* Brand name */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
        className="mt-6 text-center"
      >
        <p className="text-2xl font-black tracking-widest"
          style={{
            background: "linear-gradient(90deg, #FF0080, #7928CA, #0070F3)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
          }}>
          PGM DIGITAL
        </p>
        <p className="text-[10px] font-bold tracking-[0.3em] text-white/40 mt-1 uppercase">
          Premium Digital Wallet
        </p>
      </motion.div>

      {/* Loading dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="mt-12 flex gap-1.5"
      >
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 1, repeat: Infinity, delay: i * 0.2, ease: "easeInOut" }}
            className="w-2 h-2 rounded-full"
            style={{ background: i === 0 ? "#FF0080" : i === 1 ? "#7928CA" : "#0070F3" }}
          />
        ))}
      </motion.div>

      {/* Version */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="absolute bottom-10 text-[10px] text-white/20 tracking-widest"
      >
        v2.0.0 · SECURE · FAST · RELIABLE
      </motion.p>
    </div>
  );
}
