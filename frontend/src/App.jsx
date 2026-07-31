import { useEffect, useMemo, useRef, useState } from "react";
import AdminApp from "./AdminApp";
import AuthScreen from "./AuthScreen";
import {
  Bell, Bot, Calculator, ChevronDown, CircleHelp, CreditCard, FileCheck2,
  Landmark, LayoutDashboard, LogOut, Menu, Moon, Search, Send,
  ShieldAlert, Sparkles, X, AlertTriangle, CheckCircle, Clock, Upload,
} from "lucide-react";

const navigation = [
  ["Overview", LayoutDashboard], ["AI Assistant", Bot], ["Loans", Landmark],
  ["EMI Calculator", Calculator], ["Documents", FileCheck2], ["Complaints", CircleHelp],
  ["Fraud Centre", ShieldAlert],
];

const quickActions = [
  ["Apply for a loan", "Check eligibility in minutes", Landmark, "blue"],
  ["Calculate EMI", "Plan your monthly payment", Calculator, "violet"],
  ["Verify document", "Secure OCR verification", FileCheck2, "green"],
  ["Talk to BankMind", "Your 24/7 AI banking agent", Bot, "amber"],
];

function MetricCard({ label, value, note, tone = "blue", icon: Icon }) {
  return <article className="metric-card"><div className={`metric-icon ${tone}`}><Icon size={20} /></div><p>{label}</p><h3>{value}</h3><span>{note}</span></article>;
}

function Overview({ setPage, userName }) {
  const firstName = userName.split(" ")[0];
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const transactions = [
    ["GreenLeaf Market", "Today, 10:42 AM", "- ₹1,842.00", "debit"],
    ["Salary Credit", "Yesterday, 09:00 AM", "+ ₹84,500.00", "credit"],
    ["StreamPlus", "2 days ago, 07:18 PM", "- ₹699.00", "debit"],
    ["Interest Credit", "3 days ago, 12:01 AM", "+ ₹1,125.42", "credit"],
  ];
  return <>
    <section className="hero"><div><p className="eyebrow">{today}</p><h1>{greeting}, {firstName} <span>✦</span></h1><p className="hero-copy">Here's a clear view of your banking today.</p></div><button className="primary" onClick={() => setPage("AI Assistant")}><Sparkles size={18} /> Ask BankMind</button></section>
    <section className="metrics">
      <MetricCard label="Total savings" value="₹4,82,650" note="↑ 8.2% from last month" icon={CreditCard} />
      <MetricCard label="Credit score" value="782" note="Excellent · updated today" tone="green" icon={ShieldAlert} />
      <MetricCard label="Active loan" value="₹12.4L" note="Next EMI · 12 Aug" tone="violet" icon={Landmark} />
      <MetricCard label="Rewards earned" value="2,480" note="Worth ₹248 in rewards" tone="amber" icon={Sparkles} />
    </section>
    <section className="content-grid">
      <div className="panel account-panel"><div className="panel-head"><div><p className="eyebrow">Primary account</p><h2>Everyday Savings</h2></div><button className="icon-button" aria-label="Account options"><ChevronDown size={18}/></button></div><div className="balance"><span>Available balance</span><strong>₹4,82,650.00</strong></div><div className="account-footer"><span>•••• 4829</span><span>IFSC BKMN0001248</span><button>View details</button></div></div>
      <div className="panel insight"><div className="panel-head"><div><p className="eyebrow">AI insight</p><h2>Your spending is on track</h2></div><Bot className="bot-mark" size={25}/></div><p>You've spent 14% less on dining this month. At this pace, you can reach your savings goal 11 days early.</p><button onClick={() => setPage("AI Assistant")}>View insights <span>→</span></button></div>
    </section>
    <section><div className="section-heading"><div><p className="eyebrow">Shortcuts</p><h2>What would you like to do?</h2></div></div><div className="quick-grid">{quickActions.map(([title, copy, Icon, tone]) => <button className="quick-card" key={title} onClick={() => setPage(title === "Talk to BankMind" ? "AI Assistant" : title === "Apply for a loan" ? "Loans" : title === "Verify document" ? "Documents" : "EMI Calculator")}><div className={`quick-icon ${tone}`}><Icon size={21}/></div><div><strong>{title}</strong><small>{copy}</small></div><span>→</span></button>)}</div></section>
    <section className="panel transactions"><div className="panel-head"><div><p className="eyebrow">Recent activity</p><h2>Transactions</h2></div><button>View all</button></div><div className="transaction-list">{transactions.map(([name, date, amount, kind]) => <div className="transaction" key={name+date}><div className={`transaction-avatar ${kind}`}>{name.charAt(0)}</div><div><strong>{name}</strong><small>{date}</small></div><b className={kind}>{amount}</b></div>)}</div></section>
  </>;
}

function AIAssistant({ token }) {
  const [messages, setMessages] = useState([{ role: "assistant", text: "Hi! I'm BankMind AI. Ask me anything about your account, loans, EMI, or banking in general." }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages]);
  const send = async () => {
    const text = input.trim();
    if (!text) return;
    setMessages((m) => [...m, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/v1/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ message: text }),
      });
      const data = await res.json();
      setMessages((m) => [...m, { role: "assistant", text: data.response || data.detail || "Sorry, I couldn't process that." }]);
    } catch {
      setMessages((m) => [...m, { role: "assistant", text: "I'm having trouble connecting right now. Please try again." }]);
    }
    setLoading(false);
  };
  return <div className="chat-page">
    <div className="chat-messages">
      {messages.map((m, i) => <div key={i} className={`chat-bubble ${m.role}`}><div className="bubble-inner">{m.text}</div></div>)}
      {loading && <div className="chat-bubble assistant"><div className="bubble-inner typing"><span/><span/><span/></div></div>}
      <div ref={bottomRef}/>
    </div>
    <div className="chat-input-row">
      <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Ask BankMind anything..." />
      <button className="send-btn" onClick={send} disabled={loading}><Send size={18}/></button>
    </div>
  </div>;
}

function Loans({ token }) {
  const [form, setForm] = useState({ amount: "", tenure: "", income: "", employment: "salaried" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setResult(null);
    try {
      const res = await fetch("http://localhost:8000/api/v1/loans/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ loan_amount: +form.amount, tenure_months: +form.tenure, monthly_income: +form.income, employment_type: form.employment }),
      });
      setResult(await res.json());
    } catch { setResult({ error: true }); }
    setLoading(false);
  };
  return <div className="feature-page">
    <p className="eyebrow">Loan eligibility</p><h1 className="feature-title">Check your loan eligibility</h1>
    <div className="feature-grid">
      <form className="panel feature-form" onSubmit={submit}>
        <label>Loan amount (₹)<input name="amount" type="number" value={form.amount} onChange={update} placeholder="e.g. 500000" required /></label>
        <label>Tenure (months)<input name="tenure" type="number" value={form.tenure} onChange={update} placeholder="e.g. 36" required /></label>
        <label>Monthly income (₹)<input name="income" type="number" value={form.income} onChange={update} placeholder="e.g. 50000" required /></label>
        <label>Employment type
          <select name="employment" value={form.employment} onChange={update}>
            <option value="salaried">Salaried</option>
            <option value="self_employed">Self Employed</option>
            <option value="business">Business</option>
          </select>
        </label>
        <button className="primary" type="submit" disabled={loading}>{loading ? "Checking..." : "Check eligibility"}</button>
      </form>
      <div className="panel feature-result">
        {!result && <div className="result-empty"><Landmark size={36}/><p>Fill the form to check your loan eligibility.</p></div>}
        {result?.error && <div className="result-error"><AlertTriangle size={28}/><p>Could not connect to the server. Please try again.</p></div>}
        {result && !result.error && <div className={`result-verdict ${result.eligible ? "approved" : "rejected"}`}>
          {result.eligible ? <CheckCircle size={40}/> : <X size={40}/>}
          <h2>{result.eligible ? "Eligible!" : "Not Eligible"}</h2>
          <p>{result.message || (result.eligible ? "You qualify for this loan." : "You do not qualify based on current details.")}</p>
          {result.max_amount && <p className="result-note">Max eligible amount: <strong>₹{result.max_amount.toLocaleString("en-IN")}</strong></p>}
          {result.confidence && <p className="result-note">Model confidence: <strong>{result.confidence}%</strong></p>}
        </div>}
      </div>
    </div>
  </div>;
}

function EMICalculator() {
  const [form, setForm] = useState({ principal: "", rate: "", tenure: "" });
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const p = +form.principal, r = +form.rate / 12 / 100, n = +form.tenure;
  const emi = p && r && n ? Math.round((p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1)) : 0;
  const total = emi * n;
  const interest = total - p;
  return <div className="feature-page">
    <p className="eyebrow">EMI Calculator</p><h1 className="feature-title">Plan your monthly payments</h1>
    <div className="feature-grid">
      <div className="panel feature-form">
        <label>Loan amount (₹)<input name="principal" type="number" value={form.principal} onChange={update} placeholder="e.g. 500000" /></label>
        <label>Annual interest rate (%)<input name="rate" type="number" value={form.rate} onChange={update} placeholder="e.g. 8.5" step="0.1" /></label>
        <label>Tenure (months)<input name="tenure" type="number" value={form.tenure} onChange={update} placeholder="e.g. 36" /></label>
      </div>
      <div className="panel feature-result">
        {!emi ? <div className="result-empty"><Calculator size={36}/><p>Enter loan details to calculate your EMI.</p></div> :
        <div className="emi-result">
          <p className="eyebrow">Monthly EMI</p>
          <h2 className="emi-amount">₹{emi.toLocaleString("en-IN")}</h2>
          <div className="emi-breakdown">
            <div><span>Principal</span><strong>₹{p.toLocaleString("en-IN")}</strong></div>
            <div><span>Total interest</span><strong>₹{interest.toLocaleString("en-IN")}</strong></div>
            <div><span>Total payment</span><strong>₹{total.toLocaleString("en-IN")}</strong></div>
          </div>
        </div>}
      </div>
    </div>
  </div>;
}

function Documents({ token }) {
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState("aadhaar");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); if (!file) return;
    setLoading(true); setResult(null);
    const fd = new FormData();
    fd.append("file", file); fd.append("doc_type", docType);
    try {
      const res = await fetch("http://localhost:8000/api/v1/documents/verify", {
        method: "POST", headers: { Authorization: `Bearer ${token}` }, body: fd,
      });
      setResult(await res.json());
    } catch { setResult({ error: true }); }
    setLoading(false);
  };
  return <div className="feature-page">
    <p className="eyebrow">Document verification</p><h1 className="feature-title">Verify your documents</h1>
    <div className="feature-grid">
      <form className="panel feature-form" onSubmit={submit}>
        <label>Document type
          <select value={docType} onChange={(e) => setDocType(e.target.value)}>
            <option value="aadhaar">Aadhaar Card</option>
            <option value="pan">PAN Card</option>
            <option value="salary_slip">Salary Slip</option>
            <option value="bank_statement">Bank Statement</option>
          </select>
        </label>
        <label>Upload document
          <div className="upload-area" onClick={() => document.getElementById("doc-upload").click()}>
            <Upload size={24}/><span>{file ? file.name : "Click to upload (PDF / Image)"}</span>
            <input id="doc-upload" type="file" accept="image/*,.pdf" style={{display:"none"}} onChange={(e) => setFile(e.target.files[0])} />
          </div>
        </label>
        <button className="primary" type="submit" disabled={loading || !file}>{loading ? "Verifying..." : "Verify document"}</button>
      </form>
      <div className="panel feature-result">
        {!result && <div className="result-empty"><FileCheck2 size={36}/><p>Upload a document to verify its authenticity.</p></div>}
        {result?.error && <div className="result-error"><AlertTriangle size={28}/><p>Verification failed. Please try again.</p></div>}
        {result && !result.error && <div className={`result-verdict ${result.verified ? "approved" : "rejected"}`}>
          {result.verified ? <CheckCircle size={40}/> : <AlertTriangle size={40}/>}
          <h2>{result.verified ? "Verified" : "Unverified"}</h2>
          {result.extracted && <div className="extracted-data">{Object.entries(result.extracted).map(([k, v]) => <div key={k}><span>{k}</span><strong>{v}</strong></div>)}</div>}
        </div>}
      </div>
    </div>
  </div>;
}

function Complaints({ token }) {
  const [form, setForm] = useState({ category: "transaction", description: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [complaints, setComplaints] = useState([]);
  useEffect(() => {
    fetch("http://localhost:8000/api/v1/complaints", { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json()).then((d) => setComplaints(Array.isArray(d) ? d : [])).catch(() => {});
  }, [submitted]);
  const submit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await fetch("http://localhost:8000/api/v1/complaints", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form),
      });
      setSubmitted(true); setForm({ category: "transaction", description: "" });
    } catch {}
    setLoading(false);
  };
  const statusIcon = (s) => s === "resolved" ? <CheckCircle size={14}/> : s === "in_progress" ? <Clock size={14}/> : <AlertTriangle size={14}/>;
  return <div className="feature-page">
    <p className="eyebrow">Complaints</p><h1 className="feature-title">Raise or track a complaint</h1>
    <div className="feature-grid">
      <form className="panel feature-form" onSubmit={submit}>
        {submitted && <p className="auth-success">Complaint submitted successfully!</p>}
        <label>Category
          <select value={form.category} onChange={(e) => { setForm({ ...form, category: e.target.value }); setSubmitted(false); }}>
            <option value="transaction">Transaction issue</option>
            <option value="loan">Loan issue</option>
            <option value="account">Account issue</option>
            <option value="fraud">Fraud report</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>Description<textarea value={form.description} onChange={(e) => { setForm({ ...form, description: e.target.value }); setSubmitted(false); }} rows={5} placeholder="Describe your issue in detail..." required /></label>
        <button className="primary" type="submit" disabled={loading}>{loading ? "Submitting..." : "Submit complaint"}</button>
      </form>
      <div className="panel complaints-list">
        <p className="eyebrow" style={{marginBottom:12}}>Your complaints</p>
        {complaints.length === 0 ? <div className="result-empty"><CircleHelp size={32}/><p>No complaints raised yet.</p></div> :
        complaints.map((c) => <div className="complaint-item" key={c.id}>
          <div className={`complaint-status ${c.status}`}>{statusIcon(c.status)}{c.status}</div>
          <strong>{c.category}</strong><p>{c.description}</p>
        </div>)}
      </div>
    </div>
  </div>;
}

function FraudCentreUser({ token }) {
  const [form, setForm] = useState({ amount: "", merchant: "", location: "", time: "" });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const submit = async (e) => {
    e.preventDefault(); setLoading(true); setResult(null);
    try {
      const res = await fetch("http://localhost:8000/api/v1/fraud/detect", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ amount: +form.amount, merchant: form.merchant, location: form.location, time: form.time }),
      });
      setResult(await res.json());
    } catch { setResult({ error: true }); }
    setLoading(false);
  };
  return <div className="feature-page">
    <p className="eyebrow">Fraud detection</p><h1 className="feature-title">Analyse a suspicious transaction</h1>
    <div className="feature-grid">
      <form className="panel feature-form" onSubmit={submit}>
        <label>Transaction amount (₹)<input name="amount" type="number" value={form.amount} onChange={update} placeholder="e.g. 15000" required /></label>
        <label>Merchant name<input name="merchant" value={form.merchant} onChange={update} placeholder="e.g. Unknown Store" required /></label>
        <label>Location<input name="location" value={form.location} onChange={update} placeholder="e.g. Mumbai" /></label>
        <label>Time<input name="time" type="datetime-local" value={form.time} onChange={update} /></label>
        <button className="primary" type="submit" disabled={loading}>{loading ? "Analysing..." : "Analyse transaction"}</button>
      </form>
      <div className="panel feature-result">
        {!result && <div className="result-empty"><ShieldAlert size={36}/><p>Enter transaction details to check for fraud.</p></div>}
        {result?.error && <div className="result-error"><AlertTriangle size={28}/><p>Analysis failed. Please try again.</p></div>}
        {result && !result.error && <div className={`result-verdict ${result.is_fraud ? "rejected" : "approved"}`}>
          {result.is_fraud ? <AlertTriangle size={40}/> : <CheckCircle size={40}/>}
          <h2>{result.is_fraud ? (result.risk_level === "High" ? "High Risk!" : "Suspicious!") : "Looks Safe"}</h2>
          <p>{result.message}</p>
          <p className="result-note">Risk level: <strong>{result.risk_level || (result.is_fraud ? "Medium" : "Low")}</strong> · Score: <strong>{isNaN(result.confidence) ? "—" : Math.round(result.confidence * 100) + "%"}</strong></p>
        </div>}
      </div>
    </div>
  </div>;
}

export default function App() {
  const [page, setPage] = useState("Overview");
  const [open, setOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [session, setSession] = useState(() => { try { return JSON.parse(localStorage.getItem("bankmind_session")); } catch { return null; } });

  useEffect(() => {
    if (!session?.access_token) return;
    fetch("http://localhost:8000/api/v1/auth/me", { headers: { Authorization: `Bearer ${session.access_token}` } })
      .then((r) => { if (!r.ok) { localStorage.removeItem("bankmind_session"); setSession(null); } })
      .catch(() => {});
  }, [session]);

  const activeIcon = useMemo(() => navigation.find(([name]) => name === page)?.[1], [page]);
  if (!session) return <AuthScreen onAuthenticated={setSession} />;

  const userName = session?.user?.full_name || "User";
  const userInitials = userName.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);
  const token = session?.access_token;
  const isAdmin = session?.user?.is_admin || false;

  if (isAdmin) return <AdminApp session={session} setSession={setSession} />;

  const renderPage = () => {
    switch (page) {
      case "Overview": return <Overview setPage={setPage} userName={userName} />;
      case "AI Assistant": return <AIAssistant token={token} />;
      case "Loans": return <Loans token={token} />;
      case "EMI Calculator": return <EMICalculator />;
      case "Documents": return <Documents token={token} />;
      case "Complaints": return <Complaints token={token} />;
      case "Fraud Centre": return <FraudCentreUser token={token} />;
      default: return null;
    }
  };

  return <div className={dark ? "app dark" : "app"}>
    <aside className={open ? "sidebar open" : "sidebar"}>
      <div className="brand"><div className="brand-mark"><Landmark size={21}/></div><span>BankMind <b>AI</b></span><button className="mobile-close" onClick={() => setOpen(false)}><X /></button></div>
      <nav>{navigation.map(([name, Icon]) => <button key={name} className={page === name ? "nav-item active" : "nav-item"} onClick={() => { setPage(name); setOpen(false); }}><Icon size={19}/><span>{name}</span>{name === "AI Assistant" && <i>New</i>}</button>)}</nav>
      <div className="sidebar-bottom">
        <button className="nav-item"><CircleHelp size={19}/><span>Support</span></button>
        <div className="user-card"><div className="avatar">{userInitials}</div><div><strong>{userName}</strong><small>Premium member</small></div><button aria-label="Log out" onClick={() => { localStorage.removeItem("bankmind_session"); setSession(null); }}><LogOut size={17}/></button></div>
      </div>
    </aside>
    <main>
      <header>
        <button className="menu-button" onClick={() => setOpen(true)}><Menu/></button>
        <div className="breadcrumb"><span>Workspace</span><span>/</span><b>{page}</b></div>
        <div className="header-actions">
          <button className="search"><Search size={18}/><span>Search anything...</span><kbd>⌘ K</kbd></button>
          <button className="round" onClick={() => setDark(!dark)} aria-label="Toggle dark mode"><Moon size={18}/></button>
          <button className="round notification" aria-label="Notifications"><Bell size={18}/><i/></button>
          <div className="header-avatar">{userInitials}</div>
        </div>
      </header>
      <div className="page">{renderPage()}</div>
    </main>
  </div>;
}
