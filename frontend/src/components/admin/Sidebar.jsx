import { LayoutDashboard, FileText, FileCheck2, MessageSquare, ShieldAlert, Users, BarChart3, Settings, LogOut, Landmark, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";

const links = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "loans", label: "Loan Applications", icon: FileText },
  { key: "documents", label: "Document Verification", icon: FileCheck2 },
  { key: "complaints", label: "Complaints", icon: MessageSquare },
  { key: "fraud", label: "Fraud Centre", icon: ShieldAlert },
  { key: "customers", label: "Customers", icon: Users },
  { key: "analytics", label: "Analytics", icon: BarChart3 },
  { key: "settings", label: "Settings", icon: Settings },
];

export default function Sidebar({ page, setPage, onLogout }) {
  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-[#0f172a] flex flex-col z-30">
      <div className="flex items-center gap-3 px-6 py-5 border-b border-white/10">
        <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center">
          <Landmark size={18} className="text-white" />
        </div>
        <div>
          <p className="text-white font-bold text-sm leading-none">BankMind AI</p>
          <p className="text-blue-400 text-xs mt-0.5">Admin Console</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto admin-scrollbar">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest px-3 mb-3">Main Menu</p>
        {links.map(({ key, label, icon: Icon }) => {
          const active = page === key;
          return (
            <motion.button
              key={key}
              whileHover={{ x: 2 }}
              onClick={() => setPage(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                active ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              <Icon size={18} />
              <span className="flex-1 text-left">{label}</span>
              {active && <ChevronRight size={14} />}
            </motion.button>
          );
        })}
      </nav>

      <div className="px-3 pb-4 border-t border-white/10 pt-3">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-400 hover:bg-red-500/10 transition-all"
        >
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
