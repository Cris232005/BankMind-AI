import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

const loanData = [{ m: "Feb", approved: 18, rejected: 8, pending: 5 }, { m: "Mar", approved: 22, rejected: 10, pending: 8 }, { m: "Apr", approved: 19, rejected: 7, pending: 6 }, { m: "May", approved: 28, rejected: 9, pending: 10 }, { m: "Jun", approved: 24, rejected: 6, pending: 7 }, { m: "Jul", approved: 32, rejected: 11, pending: 12 }];
const fraudData = [{ m: "Feb", cases: 3 }, { m: "Mar", cases: 5 }, { m: "Apr", cases: 2 }, { m: "May", cases: 7 }, { m: "Jun", cases: 4 }, { m: "Jul", cases: 6 }];
const complaintData = [{ m: "Feb", open: 8, resolved: 12 }, { m: "Mar", open: 10, resolved: 15 }, { m: "Apr", open: 6, resolved: 18 }, { m: "May", open: 12, resolved: 20 }, { m: "Jun", open: 9, resolved: 22 }, { m: "Jul", open: 12, resolved: 25 }];
const customerGrowth = [{ m: "Feb", customers: 4200 }, { m: "Mar", customers: 4450 }, { m: "Apr", customers: 4680 }, { m: "May", customers: 4900 }, { m: "Jun", customers: 5100 }, { m: "Jul", customers: 5240 }];
const docStatus = [{ name: "Verified", value: 68, color: "#22c55e" }, { name: "Pending", value: 18, color: "#f59e0b" }, { name: "Rejected", value: 14, color: "#ef4444" }];

const ChartCard = ({ title, subtitle, children }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-700">
    <p className="font-bold text-slate-800 dark:text-white">{title}</p>
    {subtitle && <p className="text-xs text-slate-400 mb-4">{subtitle}</p>}
    <div className="mt-3">{children}</div>
  </div>
);

const tip = { contentStyle: { borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12 } };

export default function Analytics() {
  return (
    <div className="space-y-5">
      <div><h2 className="text-xl font-bold text-slate-800 dark:text-white">Analytics</h2><p className="text-sm text-slate-500">Platform performance overview — Last 6 months</p></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <ChartCard title="Loan Applications" subtitle="Approved vs Rejected vs Pending">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={loanData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="approved" fill="#22c55e" radius={[4, 4, 0, 0]} name="Approved" />
              <Bar dataKey="rejected" fill="#ef4444" radius={[4, 4, 0, 0]} name="Rejected" />
              <Bar dataKey="pending" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Pending" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Customer Growth" subtitle="Monthly registered customers">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={customerGrowth}>
              <defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#2563EB" stopOpacity={0.15} /><stop offset="95%" stopColor="#2563EB" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Area type="monotone" dataKey="customers" stroke="#2563EB" strokeWidth={2.5} fill="url(#cg)" name="Customers" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Fraud Cases" subtitle="Monthly fraud alerts detected">
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={fraudData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Line type="monotone" dataKey="cases" stroke="#ef4444" strokeWidth={2.5} dot={{ fill: "#ef4444", r: 4 }} name="Fraud Cases" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Complaint Trends" subtitle="Open vs Resolved complaints">
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={complaintData}>
              <defs>
                <linearGradient id="open" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15} /><stop offset="95%" stopColor="#f59e0b" stopOpacity={0} /></linearGradient>
                <linearGradient id="res" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22c55e" stopOpacity={0.15} /><stop offset="95%" stopColor="#22c55e" stopOpacity={0} /></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip {...tip} />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Area type="monotone" dataKey="open" stroke="#f59e0b" strokeWidth={2} fill="url(#open)" name="Open" />
              <Area type="monotone" dataKey="resolved" stroke="#22c55e" strokeWidth={2} fill="url(#res)" name="Resolved" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Document Verification Status" subtitle="Overall verification breakdown">
          <div className="flex items-center gap-6">
            <ResponsiveContainer width="50%" height={200}>
              <PieChart>
                <Pie data={docStatus} cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={3} dataKey="value">
                  {docStatus.map((e, i) => <Cell key={i} fill={e.color} />)}
                </Pie>
                <Tooltip {...tip} />
              </PieChart>
            </ResponsiveContainer>
            <div className="space-y-3">
              {docStatus.map((d) => <div key={d.name} className="flex items-center gap-2"><div className="w-3 h-3 rounded-full" style={{ background: d.color }} /><span className="text-sm text-slate-600 dark:text-slate-300">{d.name}</span><span className="ml-auto font-bold text-slate-800 dark:text-white">{d.value}%</span></div>)}
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Loan Approval Rate" subtitle="Monthly approval percentage">
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={loanData.map((d) => ({ ...d, rate: Math.round((d.approved / (d.approved + d.rejected)) * 100) }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} axisLine={false} tickLine={false} domain={[50, 100]} unit="%" />
              <Tooltip {...tip} formatter={(v) => `${v}%`} />
              <Line type="monotone" dataKey="rate" stroke="#2563EB" strokeWidth={2.5} dot={{ fill: "#2563EB", r: 4 }} name="Approval Rate" />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
