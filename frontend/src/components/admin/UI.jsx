import { X, CheckCircle, AlertTriangle, Info } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect } from "react";

const BADGE_STYLES = {
  approved:    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  rejected:    "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  pending:     "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  active:      "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  inactive:    "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400",
  verified:    "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  flagged:     "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  open:        "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  resolved:    "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  in_progress: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  high:        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
  medium:      "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
  low:         "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
  safe:        "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

export function Badge({ label, variant }) {
  const style = BADGE_STYLES[variant?.toLowerCase()] || BADGE_STYLES.pending;
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${style}`}>{label}</span>;
}

export function Btn({ children, variant = "primary", size = "md", onClick, disabled, className = "" }) {
  const base = "inline-flex items-center gap-2 font-semibold rounded-xl transition-all focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed";
  const sizes = { sm: "px-3 py-1.5 text-xs", md: "px-4 py-2 text-sm", lg: "px-5 py-2.5 text-sm" };
  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white shadow-sm",
    success: "bg-green-600 hover:bg-green-700 text-white shadow-sm",
    danger:  "bg-red-600 hover:bg-red-700 text-white shadow-sm",
    ghost:   "bg-slate-100 hover:bg-slate-200 text-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 dark:text-slate-200",
    outline: "border border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200",
  };
  return (
    <button onClick={onClick} disabled={disabled} className={`${base} ${sizes[size]} ${variants[variant]} ${className}`}>
      {children}
    </button>
  );
}

export function Drawer({ open, onClose, title, children }) {
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);
  return (
    <AnimatePresence>
      {open && <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 200 }}
          className="fixed right-0 top-0 h-full w-full max-w-xl bg-white dark:bg-slate-900 z-50 shadow-2xl flex flex-col">
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
            <h2 className="text-base font-bold text-slate-800 dark:text-white">{title}</h2>
            <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
              <X size={16} />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-6 admin-scrollbar">{children}</div>
        </motion.div>
      </>}
    </AnimatePresence>
  );
}

export function Modal({ open, onClose, title, children }) {
  return (
    <AnimatePresence>
      {open && <>
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/40 z-40 backdrop-blur-sm" onClick={onClose} />
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-700">
              <h2 className="text-base font-bold text-slate-800 dark:text-white">{title}</h2>
              <button onClick={onClose} className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 hover:bg-slate-200 transition">
                <X size={16} />
              </button>
            </div>
            <div className="p-6">{children}</div>
          </div>
        </motion.div>
      </>}
    </AnimatePresence>
  );
}

export function Toast({ message, type = "success", onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, []);
  const styles = { success: "bg-green-600", error: "bg-red-600", info: "bg-blue-600" };
  const icons = { success: <CheckCircle size={16} />, error: <AlertTriangle size={16} />, info: <Info size={16} /> };
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
      className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl text-white text-sm font-medium shadow-lg ${styles[type]}`}>
      {icons[type]}{message}
      <button onClick={onClose} className="ml-2 opacity-70 hover:opacity-100"><X size={14} /></button>
    </motion.div>
  );
}

export function Skeleton({ className = "" }) {
  return <div className={`animate-pulse bg-slate-200 dark:bg-slate-700 rounded-lg ${className}`} />;
}

export function EmptyState({ icon: Icon, title, desc }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4 text-slate-400">
        <Icon size={26} />
      </div>
      <p className="font-semibold text-slate-700 dark:text-slate-200">{title}</p>
      <p className="text-sm text-slate-400 mt-1">{desc}</p>
    </div>
  );
}

export function AIInsight({ text }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl border border-blue-100 dark:border-blue-800">
      <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center flex-none mt-0.5">
        <span className="text-white text-xs font-bold">AI</span>
      </div>
      <p className="text-sm text-blue-800 dark:text-blue-300 leading-relaxed">{text}</p>
    </div>
  );
}

export function InfoRow({ label, value }) {
  return (
    <div className="flex justify-between py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
      <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>
      <span className="text-sm font-semibold text-slate-800 dark:text-white">{value}</span>
    </div>
  );
}

export function SectionTitle({ children }) {
  return <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-3 mt-5 first:mt-0">{children}</p>;
}

export function ScoreBar({ score, max = 100 }) {
  const pct = Math.round((score / max) * 100);
  const color = pct >= 70 ? "bg-green-500" : pct >= 40 ? "bg-amber-500" : "bg-red-500";
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
        <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8 }}
          className={`h-full rounded-full ${color}`} />
      </div>
      <span className="text-sm font-bold text-slate-700 dark:text-white w-10 text-right">{score}</span>
    </div>
  );
}
