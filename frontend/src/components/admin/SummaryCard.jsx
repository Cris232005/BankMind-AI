import { motion } from "framer-motion";
import { TrendingUp, TrendingDown } from "lucide-react";

const TONES = {
  blue:   { bg: "bg-blue-50 dark:bg-blue-900/20",   icon: "bg-blue-100 dark:bg-blue-800 text-blue-600 dark:text-blue-300",   text: "text-blue-600" },
  green:  { bg: "bg-green-50 dark:bg-green-900/20", icon: "bg-green-100 dark:bg-green-800 text-green-600 dark:text-green-300", text: "text-green-600" },
  amber:  { bg: "bg-amber-50 dark:bg-amber-900/20", icon: "bg-amber-100 dark:bg-amber-800 text-amber-600 dark:text-amber-300", text: "text-amber-600" },
  red:    { bg: "bg-red-50 dark:bg-red-900/20",     icon: "bg-red-100 dark:bg-red-800 text-red-600 dark:text-red-300",       text: "text-red-600" },
  violet: { bg: "bg-violet-50 dark:bg-violet-900/20", icon: "bg-violet-100 dark:bg-violet-800 text-violet-600 dark:text-violet-300", text: "text-violet-600" },
};

export default function SummaryCard({ label, value, note, growth, tone = "blue", icon: Icon }) {
  const t = TONES[tone];
  const up = growth >= 0;
  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: "0 12px 30px rgba(0,0,0,0.08)" }}
      transition={{ type: "spring", stiffness: 300 }}
      className={`${t.bg} rounded-2xl p-5 border border-white/60 dark:border-white/5 cursor-default`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${t.icon}`}>
          <Icon size={21} />
        </div>
        <span className={`flex items-center gap-1 text-xs font-semibold ${up ? "text-green-600" : "text-red-500"}`}>
          {up ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
          {Math.abs(growth)}%
        </span>
      </div>
      <p className="text-2xl font-bold text-slate-800 dark:text-white">{value}</p>
      <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">{label}</p>
      {note && <p className="text-xs text-slate-400 mt-0.5">{note}</p>}
    </motion.div>
  );
}
