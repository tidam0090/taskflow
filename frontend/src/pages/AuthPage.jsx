import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, CheckCircle2, Layers3 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import { getErrorMessage } from "../services/api";

export default function AuthPage({ mode }) {
  const isSignup = mode === "signup";
  const { user, login, signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  if (user) return <Navigate to="/dashboard" replace />;

  function update(e) { setForm((f) => ({ ...f, [e.target.name]: e.target.value })); }

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (isSignup) await signup(form);
      else await login({ email: form.email, password: form.password });
      toast.success(isSignup ? "Your account is ready!" : "Welcome back!");
      navigate("/dashboard", { replace: true });
    } catch (error) { toast.error(getErrorMessage(error)); }
    finally { setLoading(false); }
  }

  return <main className="auth-shell">
    <section className="auth-panel">
      <Link to="/" className="mb-14 inline-flex items-center gap-2 text-xl font-black tracking-tight text-slate-900"><span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white"><Layers3 size={19} /></span>taskflow<span className="text-indigo-600">.</span></Link>
      <div className="max-w-md">
        <p className="text-sm font-bold uppercase tracking-[.2em] text-indigo-600">{isSignup ? "Get started" : "Welcome back"}</p>
        <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950">{isSignup ? "Make room for your best work." : "Your focus starts here."}</h1>
        <p className="mt-3 leading-7 text-slate-500">{isSignup ? "Create an account and turn the things on your mind into a clear plan." : "Sign in to pick up right where you left off."}</p>
        <form onSubmit={submit} className="mt-9 space-y-4">
          {isSignup && <label className="field-label">Full name<input required name="name" value={form.name} onChange={update} autoComplete="name" className="field-input" placeholder="Your name" /></label>}
          <label className="field-label">Email address<input required type="email" name="email" value={form.email} onChange={update} autoComplete="email" className="field-input" placeholder="you@example.com" /></label>
          <label className="field-label">Password<input required type="password" minLength="8" name="password" value={form.password} onChange={update} autoComplete={isSignup ? "new-password" : "current-password"} className="field-input" placeholder="At least 8 characters" /></label>
          <button disabled={loading} className="btn-primary mt-3 w-full justify-center py-3.5">{loading ? "Please wait…" : isSignup ? "Create account" : "Sign in"} <ArrowRight size={17} /></button>
        </form>
        <p className="mt-7 text-sm text-slate-500">{isSignup ? "Already have an account?" : "New to TaskFlow?"} <Link className="font-bold text-indigo-600 hover:text-indigo-700" to={isSignup ? "/login" : "/signup"}>{isSignup ? "Sign in" : "Create an account"}</Link></p>
      </div>
      <p className="mt-auto pt-14 text-xs text-slate-400">© {new Date().getFullYear()} TaskFlow. A little more clarity, every day.</p>
    </section>
    <aside className="auth-art hidden lg:flex">
      <div className="relative z-10 max-w-lg">
        <div className="mb-8 flex -space-x-2"><span className="avatar bg-amber-200">A</span><span className="avatar bg-emerald-200">M</span><span className="avatar bg-violet-200">J</span><span className="avatar bg-white text-indigo-700">+</span></div>
        <h2 className="text-5xl font-black leading-[1.12] tracking-tight">Less juggling.<br />More doing.</h2>
        <p className="mt-5 max-w-sm text-lg leading-8 text-indigo-100">A calm space to plan your day, make progress, and keep the important things moving.</p>
        <div className="mt-10 space-y-4 text-sm text-indigo-50"><p className="flex items-center gap-3"><CheckCircle2 size={18} /> Keep every task in one place</p><p className="flex items-center gap-3"><CheckCircle2 size={18} /> See what deserves your attention</p><p className="flex items-center gap-3"><CheckCircle2 size={18} /> Celebrate the small wins</p></div>
      </div>
      <div className="art-orb orb-one" /><div className="art-orb orb-two" />
    </aside>
  </main>;
}
