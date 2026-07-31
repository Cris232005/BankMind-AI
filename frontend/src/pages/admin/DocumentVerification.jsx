import { useState, useEffect } from "react";
import { Eye, Check, X, Search, FileCheck2 } from "lucide-react";
import { Badge, Btn, Drawer, AIInsight, InfoRow, SectionTitle, ScoreBar, EmptyState, Skeleton } from "../../components/admin/UI";
import { motion } from "framer-motion";

export function DocumentVerification({ token }) {
  const [docs, setDocs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetch("http://localhost:8000/api/v1/admin/document-verifications", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d)) setDocs(d); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = docs.filter((d) =>
    d.user.toLowerCase().includes(search.toLowerCase()) ||
    d.doc_type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Document Verification</h2>
          <p className="text-sm text-slate-500">{docs.length} document{docs.length !== 1 ? "s" : ""} submitted</p>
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
                {["#", "Customer", "Doc Type", "Filename", "Verified", "Submitted", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && [...Array(4)].map((_, i) => (
                <tr key={i} className="border-b border-slate-50 dark:border-slate-800">
                  {[...Array(7)].map((_, j) => <td key={j} className="px-4 py-3"><Skeleton className="h-4 w-20" /></td>)}
                </tr>
              ))}
              {!loading && filtered.length === 0 && (
                <tr><td colSpan={7}><EmptyState icon={FileCheck2} title="No documents yet" desc="Documents will appear here when users upload them" /></td></tr>
              )}
              {!loading && filtered.map((d, i) => (
                <motion.tr key={d.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">#{d.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-800 dark:text-white">{d.user}</p>
                    <p className="text-xs text-slate-400">{d.email}</p>
                  </td>
                  <td className="px-4 py-3 capitalize text-slate-600 dark:text-slate-300">{d.doc_type.replace("_", " ")}</td>
                  <td className="px-4 py-3 text-xs text-slate-400 max-w-[140px] truncate">{d.filename || "—"}</td>
                  <td className="px-4 py-3"><Badge label={d.verified ? "verified" : "unverified"} variant={d.verified ? "verified" : "rejected"} /></td>
                  <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">{d.created_at}</td>
                  <td className="px-4 py-3">
                    <Btn size="sm" variant="ghost" onClick={() => setSelected(d)}><Eye size={13} />View</Btn>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={`Document #${selected?.id}`}>
        {selected && <>
          <AIInsight text={selected.verified
            ? `Document verified successfully. Fields were extracted from the ${selected.doc_type.replace("_", " ")} uploaded by ${selected.user}.`
            : `Verification failed for ${selected.doc_type.replace("_", " ")}. OCR could not extract required fields. Admin should request re-submission.`
          } />
          <SectionTitle>Document Info</SectionTitle>
          <InfoRow label="Customer" value={selected.user} />
          <InfoRow label="Email" value={selected.email} />
          <InfoRow label="Document Type" value={selected.doc_type.replace("_", " ")} />
          <InfoRow label="Filename" value={selected.filename || "—"} />
          <InfoRow label="Submitted" value={selected.created_at} />
          <SectionTitle>Extracted Fields</SectionTitle>
          {Object.keys(selected.extracted_fields || {}).length === 0
            ? <p className="text-sm text-slate-400 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl">No fields could be extracted.</p>
            : Object.entries(selected.extracted_fields).map(([k, v]) => <InfoRow key={k} label={k} value={v} />)
          }
          <SectionTitle>Verification Result</SectionTitle>
          <div className={`p-3 rounded-xl text-sm font-semibold text-center ${selected.verified ? "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400" : "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400"}`}>
            {selected.verified ? "✓ Document verified successfully" : "✗ Verification failed — re-submission required"}
          </div>
        </>}
      </Drawer>
    </div>
  );
}
