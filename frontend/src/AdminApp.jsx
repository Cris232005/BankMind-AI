import "./admin.css";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Sidebar from "./components/admin/Sidebar";
import Navbar from "./components/admin/Navbar";
import AdminDashboard from "./pages/admin/AdminDashboard";
import LoanApplications from "./pages/admin/LoanApplications";
import { DocumentVerification } from "./pages/admin/DocumentVerification";
import ComplaintManagement from "./pages/admin/ComplaintManagement";
import FraudCentre from "./pages/admin/FraudCentre";
import Customers from "./pages/admin/Customers";
import Analytics from "./pages/admin/Analytics";
import Settings from "./pages/admin/Settings";
import { Toast } from "./components/admin/UI";

export default function AdminApp({ session, setSession }) {
  const [page, setPage] = useState("dashboard");
  const [dark, setDark] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [toast, setToast] = useState(null);

  const token = session?.access_token;
  const adminName = session?.user?.full_name || "Admin";
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    Promise.all([
      fetch("http://localhost:8000/api/v1/admin/stats", { headers }).then((r) => r.json()).catch(() => null),
      fetch("http://localhost:8000/api/v1/admin/users", { headers }).then((r) => r.json()).catch(() => []),
      fetch("http://localhost:8000/api/v1/admin/complaints", { headers }).then((r) => r.json()).catch(() => []),
    ]).then(([s, u, c]) => {
      if (s) setStats(s);
      if (Array.isArray(u)) setUsers(u);
      if (Array.isArray(c)) setComplaints(c);
    });
  }, []);

  const logout = () => { localStorage.removeItem("bankmind_session"); setSession(null); };

  const renderPage = () => {
    const props = { token, stats, users, complaints, adminName, setPage };
    const pages = {
      dashboard: <AdminDashboard {...props} />,
      loans: <LoanApplications token={token} />,
      documents: <DocumentVerification token={token} />,
      complaints: <ComplaintManagement token={token} complaints={complaints} />,
      fraud: <FraudCentre token={token} />,
      customers: <Customers users={users} />,
      analytics: <Analytics />,
      settings: <Settings adminName={adminName} />,
    };
    return pages[page] || pages.dashboard;
  };

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 font-sans`}>
      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-30 transition-transform duration-200 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <Sidebar page={page} setPage={(p) => { setPage(p); setSidebarOpen(false); }} onLogout={logout} />
      </div>

      {/* Main */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <Navbar page={page} adminName={adminName} dark={dark} setDark={setDark} onMenuClick={() => setSidebarOpen(true)} />
        <main className="flex-1 p-5 lg:p-7">
          <AnimatePresence mode="wait">
            <motion.div key={page} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.18 }}>
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      </AnimatePresence>
    </div>
  );
}
