import { useState } from "react";
import { Eye, Edit, UserX, Search, Users } from "lucide-react";
import { Badge, Btn, Drawer, InfoRow, SectionTitle, ScoreBar, EmptyState } from "../../components/admin/UI";
import { motion } from "framer-motion";

const CUSTOMERS = [
  { id: "CUS-001", name: "Rahul Sharma", email: "rahul@email.com", phone: "9876543210", credit: 782, loans: 2, docs: 4, status: "active", joined: "12 Jan 2024", address: "Mumbai, MH", dob: "12/04/1988" },
  { id: "CUS-002", name: "Priya Mehta", email: "priya@email.com", phone: "9123456780", credit: 710, loans: 1, docs: 3, status: "active", joined: "22 Mar 2024", address: "Pune, MH", dob: "22/09/1992" },
  { id: "CUS-003", name: "Amit Patel", email: "amit@email.com", phone: "9988776655", credit: 640, loans: 1, docs: 2, status: "inactive", joined: "05 Jun 2024", address: "Ahmedabad, GJ", dob: "05/03/1990" },
  { id: "CUS-004", name: "Sneha Rao", email: "sneha@email.com", phone: "9765432109", credit: 755, loans: 1, docs: 4, status: "active", joined: "18 Jul 2024", address: "Bangalore, KA", dob: "18/07/1998" },
  { id: "CUS-005", name: "Vikram Singh", email: "vikram@email.com", phone: "9654321098", credit: 800, loans: 3, docs: 5, status: "active", joined: "30 Nov 2023", address: "Delhi, DL", dob: "30/11/1980" },
];

export default function Customers({ users: apiUsers }) {
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const data = apiUsers?.length ? apiUsers.map((u, i) => ({ id: `CUS-${String(u.id).padStart(3, "0")}`, name: u.full_name, email: u.email, phone: "—", credit: 700 + i * 20, loans: 0, docs: 0, status: u.is_active ? "active" : "inactive", joined: u.created_at, address: "—", dob: "—" })) : CUSTOMERS;
  const filtered = data.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()) || c.email.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div><h2 className="text-xl font-bold text-slate-800 dark:text-white">Customers</h2><p className="text-sm text-slate-500">{data.length} registered customers</p></div>
        <div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..." className="pl-8 pr-3 py-2 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:border-blue-500 w-48" /></div>
      </div>
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-slate-100 dark:border-slate-800">{["ID", "Customer", "Phone", "Credit Score", "Loans", "Documents", "Status", "Actions"].map((h) => <th key={h} className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wide whitespace-nowrap">{h}</th>)}</tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={8}><EmptyState icon={Users} title="No customers found" desc="Try adjusting your search" /></td></tr>}
              {filtered.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} className="border-b border-slate-50 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition">
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">{c.id}</td>
                  <td className="px-4 py-3"><div className="flex items-center gap-2"><div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">{c.name.charAt(0)}</div><div><p className="font-semibold text-slate-800 dark:text-white">{c.name}</p><p className="text-xs text-slate-400">{c.email}</p></div></div></td>
                  <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{c.phone}</td>
                  <td className="px-4 py-3"><span className={`font-bold ${c.credit >= 750 ? "text-green-600" : c.credit >= 650 ? "text-amber-600" : "text-red-600"}`}>{c.credit}</span></td>
                  <td className="px-4 py-3 text-center text-slate-700 dark:text-slate-300 font-semibold">{c.loans}</td>
                  <td className="px-4 py-3 text-center text-slate-700 dark:text-slate-300 font-semibold">{c.docs}</td>
                  <td className="px-4 py-3"><Badge label={c.status} variant={c.status} /></td>
                  <td className="px-4 py-3"><div className="flex gap-1"><Btn size="sm" variant="ghost" onClick={() => setSelected(c)}><Eye size={13} />View</Btn><Btn size="sm" variant="outline"><Edit size={13} /></Btn><Btn size="sm" variant="danger"><UserX size={13} /></Btn></div></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Drawer open={!!selected} onClose={() => setSelected(null)} title={`Customer — ${selected?.id}`}>
        {selected && <>
          <SectionTitle>Personal Information</SectionTitle>
          <InfoRow label="Full Name" value={selected.name} />
          <InfoRow label="Email" value={selected.email} />
          <InfoRow label="Phone" value={selected.phone} />
          <InfoRow label="Date of Birth" value={selected.dob} />
          <InfoRow label="Address" value={selected.address} />
          <InfoRow label="Member Since" value={selected.joined} />
          <SectionTitle>Credit Score</SectionTitle>
          <ScoreBar score={selected.credit} max={900} />
          <SectionTitle>Account Summary</SectionTitle>
          <InfoRow label="Active Loans" value={selected.loans} />
          <InfoRow label="Documents Uploaded" value={selected.docs} />
          <InfoRow label="Account Status" value={selected.status} />
        </>}
      </Drawer>
    </div>
  );
}
