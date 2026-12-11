import { useState } from "react";
import { Link } from "react-router-dom";
import AuthShell, { Alert, Field, Submit } from "../components/AuthShell";
import api, { errorMessage } from "../api/client";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr(""); setMsg("");
    try { setMsg((await api.post("/auth/forgot-password", { email })).data.message); }
    catch (x) { setErr(errorMessage(x)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we'll send a reset link."
      footer={<Link className="text-signal font-medium" to="/login">Back to sign in</Link>}>
      <form onSubmit={submit}>
        <Alert>{err}</Alert>
        <Alert kind="ok">{msg}</Alert>
        <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        <Submit busy={busy}>Send reset link</Submit>
      </form>
    </AuthShell>
  );
}
