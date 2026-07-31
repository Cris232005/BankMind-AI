import { useState } from "react";
import { Eye, Check, X, Search, Filter } from "lucide-react";
import { Badge, Btn, Drawer, AIInsight, InfoRow, SectionTitle, ScoreBar, EmptyState } from "../../components/admin/UI";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";

const LOANS = [
  { id: "LA-1042", name: "Rahul Sharma", email: "rahul@email.com", phone: "9876543210", type: "Home Loan", amount: "₹45,00,000", income: "₹1,20,000", credit: 782, dob: "12/04/1988", address: "Mumbai, MH", employment: "Salaried", employer: "Infosys Ltd", tenure: "20 years", purpose: "Purchase", status: "pending", aiProb: 87, aiReason: "Strong credit score and stable income. Debt-to-income ratio is within acceptable limits.", suggestedRate: "8.5%", docs: ["Aadhaar", "PAN", "Salary Slip", "Bank Statement"] },
  { id: "LA-1041", name: "Priya Mehta", email: "priya@email.com", phone: "9123456780", type: "Personal Loan", amount: "₹5,00,000", income: "₹65,000", credit: 710, dob: "22/09/1992", address: "Pune, MH", employment: "Salaried", employer: "TCS", tenure: "3 years", purpose: "Medical", status: "approved", aiProb: 74, aiReason: "Good credit history. Moderate income but loan amount is manageable.", suggestedRate: "11.2%", docs: ["Aadhaar", "PAN", "Salary Slip"] },
  { id: "LA-1040", name: "Amit Patel", email: "amit@email.com", phone: "9988776655", type: "Car Loan", amount: "₹8,00,000", income: "₹45,000", credit: 640, dob: "05/03/1990", address: "Ahmedabad, GJ", employment: "Self Employed", employer: "Own Business", tenure: "5 years", purpose: "Vehicle", status: "rejected", aiProb: 32, aiReason: "Low credit score and high existing debt. Income insufficient for requested amount.", suggestedRate: "N/A", docs: ["Aadhaar", "PAN"] },
  { id: "LA-1039", name: "Sneha Rao", email: "sneha@email.com", phone: "9765432109", type: "Education Loan", amount: "₹12,00,000", income: "₹80,000", credit: 755, dob: "18/07/1998", address: "Bangalore, KA", employment: "Salaried", employer: "Wipro", tenure: "7 years", purpose: "Education", status: "pending", aiProb: 79, aiReason: "Good credit score. Education loan with co-applicant income strengthens the application.", suggestedRate: "9.0%", docs: ["Aadhaar", "PAN", "Salary Slip", "Admission Letter"] },
  { id: "LA-1038", name: "Vikram Singh", email: "vikram@email.com", phone: "9654321098", type: "Business Loan", amount: "₹25,00,000", income: "₹2,00,000", credit: 800, dob: "30/11/1980", address: "Delhi, DL", employment: "Business", employer: "Singh Enterprises", tenure: "5 years", purpose: "Expansion", status: "pending", aiProb: 91, aiReason: "Excellent credit score and high income. Business has 10+ years of operation history.", suggestedRate: "10.5%", docs: ["Aadhaar", "PAN", "ITR", "Business Registration"] },
];

const probColor = (p) => p >= 75 ? "text-green-600" : p >= 50 ? "text-amber-600" : "text-red-600";
const probBg = (p) => p >= 75 ? "bg-green-100 dark:bg-green-900/20" : p >= 50 ? "bg-amber-100 dark:bg-amber-900/20" : "bg-red-100 dark:bg-red-900/20";

export default function LoanApplications({ token }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);

  const filtered = LOANS.filter((l) => {
    const matchSearch = l.name.toLowerCase().includes(search.toLowerCase()) || l.id.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || l.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-white">Loan Applications</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">{LOANS.length} total applications</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:border-blue-500 w-48" />
          </div>
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="text-sm border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 bg-white dark:bg-slate-800 dark:text-white focus:outline-none">
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800">
                {["App ID", "Customer", "Loan Type", "Amount", "Income", "Credit Score", "AI Probability", "Status", "Actions"].map((h) => (
                  <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={9}><EmptyState icon={FileText} title="No applications found" desc="Try adjusting your search or filter" /></td></tr>}
              {filtered.map((l, i) => (
                <motion.tr key={l.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }}
                  className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{l.id}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-xs font-bold text-blue-600">{l.name.charAt(0)}</div>
                      <div><p className="font-semibold text-slate-800 dark:text-white">{l.name}</p><p className="text-xs text-slate-400">{l.email}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300 whitespace-nowrap">{l.type}</td>
                  <td className="px-4 py-3 font-semibold text-slate-800 dark:text-white whitespace-nowrap">{l.amount}</td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{l.income}</td>
                  <td className="px-4 py-3">
                    <span className={`font-bold ${l.credit >= 750 ? "text-green-600" : l.credit >= 650 ? "text-amber-600" : "text-red-600"}`}>{l.credit}</span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-bold ${probBg(l.aiProb)} ${probColor(l.aiProb)}`}>
                      {l.aiProb}%
                    </span>
                  </td>
                  <td className="px-4 py-3"><Badge label={l.status} variant={l.status} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1">
                      <Btn size="sm" variant="ghost" onClick={() => setSelected(l)}><Eye size={13} />View</Btn>
                      {l.status === "pending" && <>
                        <Btn size="sm" variant="success" onClick={() => {}}><Check size={13} /></Btn>
                        <Btn size="sm" variant="danger" onClick={() => {}}><X size={13} /></Btn>
                      </>}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Drawer open={!!selected} onClose={() => setSelected(null)} title={`Loan Application — ${selected?.id}`}>
        {selected && <>
          <AIInsight text={`AI Approval Probability: ${selected.aiProb}% — ${selected.aiReason}`} />
          <SectionTitle>Personal Details</SectionTitle>
          <InfoRow label="Full Name" value={selected.name} />
          <InfoRow label="Email" value={selected.email} />
          <InfoRow label="Phone" value={selected.phone} />
          <InfoRow label="Date of Birth" value={selected.dob} />
          <InfoRow label="Address" value={selected.address} />
          <InfoRow label="Employment" value={selected.employment} />
          <InfoRow label="Employer" value={selected.employer} />
          <SectionTitle>Loan Details</SectionTitle>
          <InfoRow label="Loan Type" value={selected.type} />
          <InfoRow label="Requested Amount" value={selected.amount} />
          <InfoRow label="Monthly Income" value={selected.income} />
          <InfoRow label="Tenure" value={selected.tenure} />
          <InfoRow label="Purpose" value={selected.purpose} />
          <InfoRow label="Suggested Rate" value={selected.suggestedRate} />
          <SectionTitle>Credit Score</SectionTitle>
          <ScoreBar score={selected.credit} max={900} />
          <SectionTitle>AI Recommendation</SectionTitle>
          <div className={`p-3 rounded-xl text-sm font-semibold text-center ${probBg(selected.aiProb)} ${probColor(selected.aiProb)}`}>
            {selected.aiProb >= 75 ? "✓ Recommend Approval" : selected.aiProb >= 50 ? "⚠ Review Required" : "✗ Recommend Rejection"}
          </div>
          <SectionTitle>Uploaded Documents</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {selected.docs.map((d) => <span key={d} className="px-3 py-1 bg-slate-100 dark:bg-slate-800 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300">{d}</span>)}
          </div>
          {selected.status === "pending" && (
            <div className="flex gap-3 mt-6">
              <Btn variant="success" className="flex-1 justify-center"><Check size={15} />Approve</Btn>
              <Btn variant="danger" className="flex-1 justify-center"><X size={15} />Reject</Btn>
            </div>
          )}
        </>}
      </Drawer>
    </div>
  );
}
