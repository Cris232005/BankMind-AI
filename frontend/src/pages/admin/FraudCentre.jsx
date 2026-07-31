import { useState, useEffect } from "react";
import { Eye, ShieldOff, ShieldCheck, Search, ShieldAlert } from "lucide-react";
import { Badge, Btn, Drawer, AIInsight, InfoRow, SectionTitle, ScoreBar, EmptyState, Skeleton } from "../../components/admin/UI";
import { motion } from "framer-motion";

export default function FraudCentre({ token }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/api/v1/admin/fraud-reports", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d)) setReports(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = reports.filter((r) =>
    r.user.toLowerCase().includes(search.toLowerCase()) ||
    r.merchant.toLowerCase().includes(search.toLowerCase())
  );

  const flagged = reports.filter((r) => r.is_fraud).length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Fraud Centre</h2>
          <p className="text-sm text-slate-500">{flagged} fraud alert{flagged !== 1 ? "s" : ""} detected</p>
        </div>
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:border-blue-500 w-48" />
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {["#", "Customer", "Amount", "Merchant", "Location", "Risk Level", "Score", "Status", "Date", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && [...Array(4)].map((_, i) => (
                <tr key={i} className="border-b border-slate-50 dark:border-slate-800">
                  {[...Array(10)].map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>)}
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={10}><EmptyState icon={ShieldAlert} title="No fraud reports yet" desc="Reports will appear here when users submit transactions" /></td></tr>
              )}
              {!loading && filtered.map((r, i) => (
                <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">#{r.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800 dark:text-white">{r.user}</p>
                    <p className="text-xs text-slate-400">{r.email}</p>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-800 dark:text-white">₹{Number(r.amount).toLocaleString("en-IN")}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs">{r.merchant}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs">{r.location || "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`font-bold text-xs ${r.risk_level === "High" ? "text-red-600" : r.risk_level === "Medium" ? "text-amber-600" : "text-green-600"}`}>
                      {r.risk_level}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-bold ${r.confidence >= 0.6 ? "text-red-600" : r.confidence >= 0.35 ? "text-amber-600" : "text-green-600"}`}>
                      {Math.round(r.confidence * 100)}%
                    </span>
                  </td>
                  <td className="px-4 py-3"><Badge label={r.is_fraud ? "flagged" : "safe"} variant={r.is_fraud ? "flagged" : "safe"} /></td>
                  <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{r.created_at}</td>
                  <td className="px-4 py-3">
                    <Btn size="sm" variant="ghost" onClick={() => setSelected(r)}><Eye size={13} />Investigate</Btn>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={`Fraud Investigation — #${selected?.id}`}>
        {selected && <>
          <AIInsight text={`Risk score: ${Math.round(selected.confidence * 100)}%. ${selected.is_fraud ? "This transaction has been flagged as suspicious based on amount, merchant, location, or time patterns." : "No significant fraud indicators detected for this transaction."}`} />
          <SectionTitle>Transaction Details</SectionTitle>
          <InfoRow label="Customer" value={selected.user} />
          <InfoRow label="Email" value={selected.email} />
          <InfoRow label="Amount" value={`₹${Number(selected.amount).toLocaleString("en-IN")}`} />
          <InfoRow label="Merchant" value={selected.merchant} />
          <InfoRow label="Location" value={selected.location || "—"} />
          <InfoRow label="Time" value={selected.time || "—"} />
          <InfoRow label="Submitted" value={selected.created_at} />
          <SectionTitle>Risk Score</SectionTitle>
          <ScoreBar score={Math.round(selected.confidence * 100)} />
          {selected.is_fraud && (
            <div className="flex gap-3 mt-6">
              <Btn variant="danger" className="flex-1 justify-center"><ShieldOff size={15} />Freeze Account</Btn>
              <Btn variant="ghost" className="flex-1 justify-center"><ShieldCheck size={15} />Mark Safe</Btn>
            </div>
          )}
        </>}
      </Drawer>
    </div>
  );
}
