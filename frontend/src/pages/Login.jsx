import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthShell, { Alert, Field, Submit } from "../components/AuthShell";
import { errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [f, setF] = useState({ email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await login(f.email, f.password); nav(loc.state?.from || "/dashboard", { replace: true }); }
    catch (x) { setErr(errorMessage(x)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to pick up where you left off."
      footer={<>New here? <Link className="text-signal font-medium" to="/register">Create an account</Link></>}>
      <form onSubmit={submit}>
        <Alert>{err}</Alert>
        <Field label="Email" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field label="Password" type="password" required autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <div className="mb-5 -mt-2 text-right text-sm"><Link className="text-signal" to="/forgot-password">Forgot password?</Link></div>
        <Submit busy={busy}>Sign in</Submit>
      </form>
    </AuthShell>
  );
}
