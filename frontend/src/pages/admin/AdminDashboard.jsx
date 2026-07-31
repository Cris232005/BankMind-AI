import { Users, FileText, FileCheck2, ShieldAlert, MessageSquare, TrendingUp, Activity } from "lucide-react";
import SummaryCard from "../../components/admin/SummaryCard";
import { AIInsight, Badge } from "../../components/admin/UI";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { motion } from "framer-motion";

const loanTrend = [
  { month: "Feb", loans: 28 }, { month: "Mar", loans: 35 }, { month: "Apr", loans: 30 },
  { month: "May", loans: 42 }, { month: "Jun", loans: 38 }, { month: "Jul", loans: 50 },
];

const recentActivity = [
  { id: "LA-1042", name: "Rahul Sharma", type: "Home Loan", amount: "₹45L", status: "pending", time: "2 min ago" },
  { id: "DOC-882", name: "Priya Mehta", type: "PAN Verification", amount: "—", status: "verified", time: "8 min ago" },
  { id: "FR-221", name: "Amit Patel", type: "Fraud Alert", amount: "₹1.2L", status: "flagged", time: "15 min ago" },
  { id: "CMP-109", name: "Sneha Rao", type: "Complaint", amount: "—", status: "open", time: "22 min ago" },
  { id: "LA-1041", name: "Vikram Singh", type: "Personal Loan", amount: "₹8L", status: "approved", time: "1 hr ago" },
];

const cards = [
  { label: "Total Customers", value: "5,240", note: "Registered accounts", growth: 12, tone: "blue", icon: Users },
  { label: "Pending Loans", value: "32", note: "Awaiting review", growth: -4, tone: "amber", icon: FileText },
  { label: "Docs Pending", value: "18", note: "Awaiting verification", growth: 8, tone: "violet", icon: FileCheck2 },
  { label: "Fraud Alerts", value: "6", note: "Needs investigation", growth: -15, tone: "red", icon: ShieldAlert },
  { label: "Pending Complaints", value: "12", note: "Open tickets", growth: 3, tone: "green", icon: MessageSquare },
];

export default function AdminDashboard({ stats, setPage }) {
  const displayCards = stats ? [
    { ...cards[0], value: stats.total_users?.toLocaleString() || cards[0].value },
    { ...cards[1], value: stats.open_complaints?.toString() || cards[1].value },
    ...cards.slice(2),
  ] : cards;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-800 dark:text-white">Platform Overview</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">Real-time banking operations summary</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {displayCards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
            <SummaryCard {...c} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="font-bold text-slate-800 dark:text-white">Loan Applications Trend</p>
              <p className="text-xs text-slate-400">Last 6 months</p>
            </div>
            <div className="flex items-center gap-1 text-green-600 text-sm font-semibold">
              <TrendingUp size={15} /> +18% this month
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={loanTrend}>
              <defs>
                <linearGradient id="loanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
              <Area type="monotone" dataKey="loans" stroke="#2563EB" strokeWidth={2.5} fill="url(#loanGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 mb-4">
            <Activity size={16} className="text-blue-600" />
            <p className="font-bold text-slate-800 dark:text-white">Recent Activity</p>
          </div>
          <div className="space-y-3">
            {recentActivity.map((a) => (
              <div key={a.id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-600 dark:text-slate-300 flex-none">
                  {a.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-slate-700 dark:text-white truncate">{a.name}</p>
                  <p className="text-xs text-slate-400">{a.type} · {a.time}</p>
                </div>
                <Badge label={a.status} variant={a.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
        <p className="font-bold text-slate-800 dark:text-white mb-3">AI Insights</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <AIInsight text="3 loan applications have high approval probability (>85%) based on income and credit score. Recommend fast-track review." />
          <AIInsight text="Fraud detection model flagged 2 new transactions in the last hour. Confidence level: 91%. Immediate review recommended." />
          <AIInsight text="Document verification backlog increased by 18% this week. Consider assigning additional verification agents." />
          <AIInsight text="Customer complaint resolution time improved by 22% this month. Average resolution: 1.8 days." />
        </div>
      </div>
    </div>
  );
}
