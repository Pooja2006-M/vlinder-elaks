import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthShell, { Alert, Field, Submit } from "../components/AuthShell";
import api, { errorMessage } from "../api/client";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setErr("");
    try { await api.post("/auth/reset-password", { token: params.get("token") || "", new_password: pw }); nav("/login", { replace: true }); }
    catch (x) { setErr(errorMessage(x)); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Choose a new password" subtitle="Use at least 8 characters."
      footer={<Link className="text-signal font-medium" to="/login">Back to sign in</Link>}>
      <form onSubmit={submit}>
        <Alert>{err}</Alert>
        <Field label="New password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />
        <Submit busy={busy}>Update password</Submit>
      </form>
    </AuthShell>
  );
}
