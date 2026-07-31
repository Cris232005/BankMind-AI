import { useState } from "react";
import { Eye, UserCheck, CheckCircle, Search, MessageSquare } from "lucide-react";
import { Badge, Btn, Drawer, AIInsight, InfoRow, SectionTitle, EmptyState } from "../../components/admin/UI";
import { motion } from "framer-motion";

const COMPLAINTS = [
  { id: "CMP-109", name: "Sneha Rao", email: "sneha@email.com", category: "Payment Failure", priority: "high", status: "open", date: "28 Jul 2025", assigned: "Unassigned", desc: "My EMI was deducted twice from my account on 25th July. I need an immediate refund.", aiSummary: "Customer reports duplicate EMI deduction. Likely a system processing error during payment gateway timeout.", aiResolution: "Initiate refund for duplicate deduction. Verify transaction logs for 25th July. Escalate to payments team.", timeline: ["28 Jul — Complaint raised", "28 Jul — Auto-categorized as Payment Failure by AI"] },
  { id: "CMP-108", name: "Rahul Sharma", email: "rahul@email.com", category: "Loan Disbursement", priority: "medium", status: "in_progress", date: "26 Jul 2025", assigned: "Arjun Kumar", desc: "My home loan was approved 2 weeks ago but the amount has not been credited to my account.", aiSummary: "Loan disbursement delay post-approval. Possible documentation or NACH mandate issue.", aiResolution: "Check disbursement status in loan management system. Verify NACH mandate registration. Contact disbursement team.", timeline: ["26 Jul — Complaint raised", "27 Jul — Assigned to Arjun Kumar", "27 Jul — Under investigation"] },
  { id: "CMP-107", name: "Amit Patel", email: "amit@email.com", category: "Account Access", priority: "low", status: "resolved", date: "24 Jul 2025", assigned: "Meera Singh", desc: "I am unable to login to my net banking account. Getting invalid credentials error.", aiSummary: "Account access issue. Likely password reset or account lock after multiple failed attempts.", aiResolution: "Reset customer password and unlock account. Enable 2FA for security.", timeline: ["24 Jul — Complaint raised", "24 Jul — Assigned to Meera Singh", "25 Jul — Password reset done", "25 Jul — Resolved"] },
];

export default function ComplaintManagement({ token, complaints: apiComplaints }) {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const data = apiComplaints?.length ? apiComplaints.map((c) => ({ id: `CMP-${c.id}`, name: c.user || "Customer", email: c.email || "", category: c.category, priority: "medium", status: c.status, date: c.created_at, assigned: "Unassigned", desc: c.description, aiSummary: "AI analysis pending.", aiResolution: "Review complaint details and take appropriate action.", timeline: [`${c.created_at} — Complaint raised`] })) : COMPLAINTS;
  const filtered = data.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.id.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-800 dark:text-white">Complaint Management</h2><p className="text-sm text-slate-500">{data.length} total complaints</p></div>
        <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:border-blue-500 w-48" /></div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 dark:border-slate-800">{["Ticket ID", "Customer", "Category", "Priority", "Status", "Date", "Assigned To", "Actions"].map((h) => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={8}><EmptyState icon={MessageSquare} title="No complaints found" desc="All clear!" /></td></tr>}
              {filtered.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.id}</td>
                  <td className="px-4 py-3"><p className="font-semibold text-slate-800 dark:text-white">{c.name}</p><p className="text-xs text-slate-400">{c.email}</p></td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 capitalize">{c.category}</td>
                  <td className="px-4 py-3"><Badge label={c.priority} variant={c.priority} /></td>
                  <td className="px-4 py-3"><Badge label={c.status.replace("_", " ")} variant={c.status} /></td>
                  <td className="px-4 py-3 text-slate-500 text-xs whitespace-nowrap">{c.date}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 text-xs">{c.assigned}</td>
                  <td className="px-4 py-3"><div className="flex gap-1"><Btn size="sm" variant="ghost" onClick={() => setSelected(c)}><Eye size={13} />View</Btn>{c.status !== "resolved" && <Btn size="sm" variant="success"><CheckCircle size={13} /></Btn>}</div></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={`Complaint — ${selected?.id}`}>
        {selected && <>
          <AIInsight text={`AI Summary: ${selected.aiSummary}`} />
          <SectionTitle>Complaint Details</SectionTitle>
          <InfoRow label="Customer" value={selected.name} />
          <InfoRow label="Category" value={selected.category} />
          <InfoRow label="Priority" value={selected.priority} />
          <InfoRow label="Status" value={selected.status} />
          <InfoRow label="Assigned To" value={selected.assigned} />
          <SectionTitle>Description</SectionTitle>
          <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800 p-3 rounded-xl leading-relaxed">{selected.desc}</p>
          <SectionTitle>AI Suggested Resolution</SectionTitle>
          <p className="text-sm text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl leading-relaxed">{selected.aiResolution}</p>
          <SectionTitle>Timeline</SectionTitle>
          <div className="space-y-2">{selected.timeline.map((t, i) => <div key={i} className="flex items-start gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1.5 flex-none" /><p className="text-xs text-slate-500 dark:text-slate-400">{t}</p></div>)}</div>
          {selected.status !== "resolved" && <div className="flex gap-3 mt-6"><Btn variant="primary" className="flex-1 justify-center"><UserCheck size={15} />Assign</Btn><Btn variant="success" className="flex-1 justify-center"><CheckCircle size={15} />Resolve</Btn></div>}
        </>}
      </Drawer>
    </div>
  );
}
