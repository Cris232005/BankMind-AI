import { useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Landmark, LoaderCircle, LockKeyhole, Mail, UserRound } from "lucide-react";
import axios from "axios";

const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:8000" });

export default function AuthScreen({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ full_name: "", email: "", password: "" });
  const [error, setError] = useState(""); const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false); const [showPassword, setShowPassword] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setError(""); setMessage(""); setLoading(true);
    try {
      if (mode === "forgot") {
        await api.post("/api/v1/auth/forgot-password", { email: form.email });
        setMessage("If an account exists, reset instructions will be sent shortly."); return;
      }
      const endpoint = mode === "register" ? "/api/v1/auth/register" : "/api/v1/auth/login";
      const payload = mode === "register" ? form : { email: form.email, password: form.password };
      const { data } = await api.post(endpoint, payload);
      localStorage.setItem("bankmind_session", JSON.stringify(data)); onAuthenticated(data);
    } catch (requestError) { setError(requestError.response?.data?.detail || "We could not complete that request. Please try again."); }
    finally { setLoading(false); }
  };
  const title = mode === "login" ? "Welcome back" : mode === "register" ? "Create your account" : "Reset your password";
  const subtitle = mode === "login" ? "Sign in to your secure BankMind workspace." : mode === "register" ? "Start banking smarter with your personal AI agent." : "Enter your email and we’ll help you get back in.";
  return <div className="auth-page"><section className="auth-aside"><div className="auth-brand"><div><Landmark size={21}/></div>BankMind <b>AI</b></div><div className="auth-pitch"><p className="eyebrow">Banking, reimagined</p><h1>One intelligent place for every financial decision.</h1><p>Securely manage money, understand your finances, and get help from an AI agent that knows banking.</p><div className="trust-row"><span>✓ Bank-grade security</span><span>✓ Private by design</span></div></div><div className="auth-quote">“BankMind helps me understand my finances without the banking jargon.”<small>— Priya S., BankMind member</small></div></section><section className="auth-main"><div className="auth-card"><div className="auth-mobile-brand"><Landmark size={18}/> BankMind <b>AI</b></div>{mode === "forgot" && <button className="back-button" onClick={() => setMode("login")}><ArrowLeft size={16}/> Back to sign in</button>}<p className="eyebrow">Secure access</p><h2>{title}</h2><p className="auth-subtitle">{subtitle}</p><form onSubmit={submit}>{mode === "register" && <label>Full name<div className="input-wrap"><UserRound size={17}/><input name="full_name" value={form.full_name} onChange={update} minLength="2" required placeholder="Your full name" /></div></label>}<label>Email address<div className="input-wrap"><Mail size={17}/><input name="email" value={form.email} onChange={update} type="email" required placeholder="you@example.com" /></div></label>{mode !== "forgot" && <label>Password<div className="input-wrap"><LockKeyhole size={17}/><input name="password" value={form.password} onChange={update} type={showPassword ? "text" : "password"} minLength="8" maxLength="72" required placeholder="8–72 characters"/><button type="button" onClick={() => setShowPassword(!showPassword)} aria-label="Toggle password visibility">{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>}{mode === "login" && <button type="button" className="forgot" onClick={() => setMode("forgot")}>Forgot password?</button>}{error && <p className="auth-error">{error}</p>}{message && <p className="auth-success">{message}</p>}<button className="auth-submit" disabled={loading}>{loading ? <LoaderCircle className="spin" size={18}/> : <>{mode === "login" ? "Sign in securely" : mode === "register" ? "Create secure account" : "Send reset instructions"}<ArrowRight size={17}/></>}</button></form><p className="auth-switch">{mode === "login" ? "New to BankMind?" : mode === "register" ? "Already have an account?" : "Remembered your password?"} <button onClick={() => { setError(""); setMessage(""); setMode(mode === "login" ? "register" : "login"); }}>{mode === "login" ? "Create an account" : "Sign in"}</button></p></div></section></div>;
}