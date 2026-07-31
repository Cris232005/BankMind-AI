import { useState } from "react";
import { Save, Eye, EyeOff } from "lucide-react";
import { Btn } from "../../components/admin/UI";

const Section = ({ title, children }) => (
  <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-700">
    <h3 className="font-bold text-slate-800 dark:text-white mb-5">{title}</h3>
    {children}
  </div>
);

const Field = ({ label, type = "text", defaultValue = "", placeholder = "" }) => (
  <label className="block">
    <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">{label}</span>
    <input type={type} defaultValue={defaultValue} placeholder={placeholder}
      className="mt-1.5 w-full px-4 py-2.5 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:border-blue-500 transition" />
  </label>
);

export default function Settings({ adminName }) {
  const [showPw, setShowPw] = useState(false);
  const [aiEnabled, setAiEnabled] = useState(true);
  const [fraudThreshold, setFraudThreshold] = useState(70);
  const [loanThreshold, setLoanThreshold] = useState(60);

  return (
    <div className="space-y-5 max-w-3xl">
      <div><h2 className="text-xl font-bold text-slate-800 dark:text-white">Settings</h2><p className="text-sm text-slate-500">Manage your admin preferences and system configuration</p></div>

      <Section title="Admin Profile">
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center text-white text-xl font-bold">
            {adminName?.charAt(0) || "A"}
          </div>
          <div><p className="font-semibold text-slate-800 dark:text-white">{adminName}</p><p className="text-sm text-slate-400">Administrator</p></div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Full Name" defaultValue={adminName} />
          <Field label="Email" type="email" defaultValue="admin@bankmind.ai" />
          <Field label="Phone" defaultValue="+91 98765 43210" />
          <Field label="Department" defaultValue="Banking Operations" />
        </div>
        <div className="mt-4"><Btn variant="primary"><Save size={15} />Save Profile</Btn></div>
      </Section>

      <Section title="Bank Details">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Bank Name" defaultValue="BankMind National Bank" />
          <Field label="Branch Code" defaultValue="BKMN0001248" />
          <Field label="IFSC Code" defaultValue="BKMN0001248" />
          <Field label="RBI License No." defaultValue="RBI/2024/BKMN/001" />
        </div>
        <div className="mt-4"><Btn variant="primary"><Save size={15} />Save Details</Btn></div>
      </Section>

      <Section title="AI Configuration">
        <div className="space-y-5">
          <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
            <div><p className="font-semibold text-slate-700 dark:text-white text-sm">AI Decision Engine</p><p className="text-xs text-slate-400 mt-0.5">Enable AI-powered loan and fraud decisions</p></div>
            <button onClick={() => setAiEnabled(!aiEnabled)} className={`w-12 h-6 rounded-full transition-colors ${aiEnabled ? "bg-blue-600" : "bg-slate-300"} relative`}>
              <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${aiEnabled ? "translate-x-6" : "translate-x-0.5"}`} />
            </button>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Fraud Detection Threshold: {fraudThreshold}%</label>
            <input type="range" min={50} max={95} value={fraudThreshold} onChange={(e) => setFraudThreshold(+e.target.value)} className="w-full mt-2 accent-blue-600" />
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>50% (Sensitive)</span><span>95% (Strict)</span></div>
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Loan Auto-Approval Threshold: {loanThreshold}%</label>
            <input type="range" min={50} max={95} value={loanThreshold} onChange={(e) => setLoanThreshold(+e.target.value)} className="w-full mt-2 accent-blue-600" />
            <div className="flex justify-between text-xs text-slate-400 mt-1"><span>50% (Lenient)</span><span>95% (Strict)</span></div>
          </div>
          <Btn variant="primary"><Save size={15} />Save AI Config</Btn>
        </div>
      </Section>

      <Section title="Change Password">
        <div className="space-y-4">
          <Field label="Current Password" type="password" placeholder="Enter current password" />
          <div className="relative">
            <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">New Password</label>
            <div className="relative mt-1.5">
              <input type={showPw ? "text" : "password"} placeholder="Enter new password"
                className="w-full px-4 py-2.5 pr-10 text-sm border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 dark:text-white focus:outline-none focus:border-blue-500" />
              <button onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>
          <Field label="Confirm New Password" type="password" placeholder="Confirm new password" />
          <Btn variant="primary"><Save size={15} />Update Password</Btn>
        </div>
      </Section>
    </div>
  );
}
