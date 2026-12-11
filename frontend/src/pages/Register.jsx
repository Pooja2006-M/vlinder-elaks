import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthShell, { Alert, Field, Submit } from "../components/AuthShell";
import { errorMessage } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await register(f.name, f.email, f.password); nav("/dashboard", { replace: true }); }
    catch (x) { setErr(errorMessage(x)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Free to start. Takes under a minute."
      footer={<>Already have an account? <Link className="text-signal font-medium" to="/login">Sign in</Link></>}>
      <form onSubmit={submit}>
        <Alert>{err}</Alert>
        <Field label="Full name" required minLength={2} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <Field label="Email" type="email" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
        <Field label="Password (8+ characters)" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} />
        <Submit busy={busy}>Create account</Submit>
      </form>
    </AuthShell>
  );
}
