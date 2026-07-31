import { Bell, Search, Sun, Moon, Menu } from "lucide-react";
import { useState } from "react";

const PAGE_TITLES = {
  dashboard: "Dashboard", loans: "Loan Applications", documents: "Document Verification",
  complaints: "Complaint Management", fraud: "Fraud Centre", customers: "Customers",
  analytics: "Analytics", settings: "Settings",
};

export default function Navbar({ page, adminName, dark, setDark, onMenuClick }) {
  const initials = adminName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const [notif, setNotif] = useState(true);

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 flex items-center px-6 gap-4 sticky top-0 z-20">
      <button onClick={onMenuClick} className="lg:hidden text-slate-500 hover:text-slate-700">
        <Menu size={22} />
      </button>

      <div>
        <h1 className="text-base font-bold text-slate-800 dark:text-white">{PAGE_TITLES[page]}</h1>
        <p className="text-xs text-slate-400">BankMind AI · Admin Console</p>
      </div>

      <div className="flex-1 max-w-sm ml-6 hidden md:block">
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            placeholder="Search customers, loans..."
            className="w-full pl-9 pr-4 py-2 text-sm bg-slate-100 dark:bg-slate-800 border border-transparent rounded-xl focus:outline-none focus:border-blue-500 dark:text-white"
          />
        </div>
      </div>

      <div className="ml-auto flex items-center gap-2">
        <button onClick={() => setDark(!dark)} className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 transition">
          {dark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <button onClick={() => setNotif(false)} className="relative w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 dark:text-slate-300 hover:bg-slate-200 transition">
          <Bell size={17} />
          {notif && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />}
        </button>
        <div className="flex items-center gap-2 ml-1 pl-3 border-l border-slate-200 dark:border-slate-700">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xs font-bold">{initials}</div>
          <div className="hidden sm:block">
            <p className="text-xs font-semibold text-slate-700 dark:text-white leading-none">{adminName}</p>
            <p className="text-xs text-slate-400 mt-0.5">Administrator</p>
          </div>
        </div>
      </div>
    </header>
  );
}
