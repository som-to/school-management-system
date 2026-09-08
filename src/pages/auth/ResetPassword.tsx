import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { CheckCircle2, KeyRound } from "lucide-react";
import { MinimalAuthLayout } from "@/components/layout/MinimalAuthLayout";
import { Button, PasswordInput, PasswordStrength, scorePassword } from "@/components/ui";
import { authService } from "@/services/authService";
import { apiMessage } from "@/lib/api";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") ?? "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string }>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (scorePassword(password).score < 2) next.password = "Choose a stronger password";
    if (confirm !== password) next.confirm = "Passwords do not match";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    setFormError("");
    try {
      await authService.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setFormError(apiMessage(err, "This reset link is invalid or has expired."));
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <MinimalAuthLayout>
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-success">
            <CheckCircle2 size={28} />
          </span>
          <h1 className="mt-4 text-xl font-bold text-ink">Password updated</h1>
          <p className="mt-2 text-sm text-muted">
            Your password has been changed successfully. You can now log in with your new password.
          </p>
          <Button fullWidth size="lg" className="mt-6" onClick={() => navigate("/login")}>
            Go to Login
          </Button>
        </div>
      </MinimalAuthLayout>
    );
  }

  return (
    <MinimalAuthLayout>
      <h1 className="text-xl font-bold text-ink">Set a new password</h1>
      <p className="mt-2 text-sm text-muted">Choose a strong password you haven't used before.</p>

      {!token && (
        <div className="mt-4 rounded-lg border border-warning/30 bg-amber-50 px-4 py-3 text-[13px] text-warning">
          This reset link is missing its token. Please use the link from your email.
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {formError && (
          <div className="rounded-lg border border-error/20 bg-red-50 px-4 py-3 text-sm font-medium text-error">
            {formError}
          </div>
        )}
        <div>
          <PasswordInput
            label="New Password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
          />
          <PasswordStrength password={password} />
        </div>
        <PasswordInput
          label="Confirm Password"
          placeholder="Re-enter new password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={errors.confirm}
        />
        <Button
          type="submit"
          variant="gold"
          fullWidth
          size="lg"
          isLoading={loading}
          leftIcon={<KeyRound size={18} />}
        >
          Reset Password
        </Button>
      </form>
      <Link
        to="/login"
        className="mt-6 block text-center text-[13px] font-medium text-muted hover:text-ink"
      >
        Back to Login
      </Link>
    </MinimalAuthLayout>
  );
}
