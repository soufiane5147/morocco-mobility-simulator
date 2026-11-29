import { CheckCircle2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import ErrorMessage from "../components/ErrorMessage";
import PageHeader from "../components/PageHeader";
import { useAuth } from "../hooks/useAuth";
import { usersApi } from "../services/endpoints";
import { formatDate } from "../utils/format";
import { getErrorMessage } from "../utils/errors";

function SuccessMessage({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
    >
      <CheckCircle2 className="h-4 w-4" /> {message}
    </div>
  );
}

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [nameMsg, setNameMsg] = useState<{ ok?: string; err?: string }>({});
  const [savingName, setSavingName] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [pwMsg, setPwMsg] = useState<{ ok?: string; err?: string }>({});
  const [savingPw, setSavingPw] = useState(false);

  if (!user) return null;

  const saveName = async (e: FormEvent) => {
    e.preventDefault();
    setNameMsg({});
    setSavingName(true);
    try {
      setUser(await usersApi.update({ full_name: fullName.trim() }));
      setNameMsg({ ok: "Profile updated." });
    } catch (err) {
      setNameMsg({ err: getErrorMessage(err) });
    } finally {
      setSavingName(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg({});
    setSavingPw(true);
    try {
      await usersApi.changePassword({ current_password: currentPw, new_password: newPw });
      setCurrentPw("");
      setNewPw("");
      setPwMsg({ ok: "Password changed." });
    } catch (err) {
      setPwMsg({ err: getErrorMessage(err) });
    } finally {
      setSavingPw(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile" subtitle="Manage your account details." />
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card">
          <h2 className="mb-4 text-lg font-semibold text-navy-900">Account</h2>
          <dl className="mb-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd>{user.email}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Member since</dt><dd>{formatDate(user.created_at)}</dd></div>
          </dl>
          <form onSubmit={saveName} className="space-y-3">
            <SuccessMessage message={nameMsg.ok ?? null} />
            <ErrorMessage message={nameMsg.err ?? null} />
            <div>
              <label htmlFor="fullName" className="label">Full name</label>
              <input
                id="fullName"
                required
                maxLength={120}
                className="input"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <button className="btn-primary" disabled={savingName}>
              {savingName ? "Saving…" : "Save changes"}
            </button>
          </form>
        </section>

        <section className="card">
          <h2 className="mb-4 text-lg font-semibold text-navy-900">Change password</h2>
          <form onSubmit={savePassword} className="space-y-3">
            <SuccessMessage message={pwMsg.ok ?? null} />
            <ErrorMessage message={pwMsg.err ?? null} />
            <div>
              <label htmlFor="currentPw" className="label">Current password</label>
              <input
                id="currentPw"
                type="password"
                required
                autoComplete="current-password"
                className="input"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
              />
            </div>
            <div>
              <label htmlFor="newPw" className="label">New password</label>
              <input
                id="newPw"
                type="password"
                required
                minLength={8}
                maxLength={72}
                autoComplete="new-password"
                className="input"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
              />
            </div>
            <button className="btn-primary" disabled={savingPw}>
              {savingPw ? "Updating…" : "Update password"}
            </button>
          </form>
        </section>

        <section className="card lg:col-span-2">
          <h2 className="mb-2 text-lg font-semibold text-navy-900">Session</h2>
          <p className="mb-3 text-sm text-slate-500">
            Logging out removes your access token from this browser.
          </p>
          <button
            className="btn-secondary"
            onClick={() => {
              logout();
              navigate("/login", { replace: true });
            }}
          >
            Log out
          </button>
        </section>
      </div>
    </>
  );
}
