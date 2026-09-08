import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { AlertTriangle, Info, LogIn, Mail } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button, Input, PasswordInput } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState("");
  const [attempts, setAttempts] = useState(0);
  const [loading, setLoading] = useState(false);

  const sessionExpired = params.get("session") === "expired";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next: typeof errors = {};
    if (!email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) next.email = "Enter a valid email";
    if (!password) next.password = "Password is required";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    setFormError("");
    try {
      const user = await login({ email, password });
      toast.success(`Welcome back, ${user.firstName}!`);
      navigate("/dashboard");
    } catch (err) {
      setAttempts((a) => a + 1);
      setFormError(apiMessage(err, "Invalid email or password."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Log in to your SchoolSync account to continue.">
      {sessionExpired && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary-light px-4 py-3 text-sm text-primary">
          <Info size={18} className="mt-0.5 shrink-0" />
          Your session expired. Please log in again.
        </div>
      )}

      {attempts >= 5 && (
        <div className="mb-5 flex items-start gap-2.5 rounded-lg border border-warning/30 bg-amber-50 px-4 py-3 text-sm text-warning">
          <AlertTriangle size={18} className="mt-0.5 shrink-0" />
          <span>
            Too many failed attempts. For your security, please wait a moment or{" "}
            <Link to="/forgot-password" className="font-semibold underline">
              reset your password
            </Link>
            .
          </span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-lg border border-error/20 bg-red-50 px-4 py-3 text-sm font-medium text-error">
            {formError}
          </div>
        )}
        <Input
          label="Email address"
          type="email"
          placeholder="you@school.edu"
          leftIcon={<Mail size={18} />}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          autoComplete="email"
        />
        <div>
          <PasswordInput
            label="Password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={errors.password}
            autoComplete="current-password"
          />
          <div className="mt-2 text-right">
            <Link to="/forgot-password" className="text-[13px] font-semibold text-primary hover:underline">
              Forgot Password?
            </Link>
          </div>
        </div>

        <Button type="submit" fullWidth size="lg" isLoading={loading} leftIcon={<LogIn size={18} />}>
          Login
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-[13px] text-muted">
        <span className="h-px flex-1 bg-line" />
        Don't have an account?
        <span className="h-px flex-1 bg-line" />
      </div>

      <Link to="/register">
        <Button variant="outline" fullWidth size="lg">
          Create an account
        </Button>
      </Link>
    </AuthLayout>
  );
}
