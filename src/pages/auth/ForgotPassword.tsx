import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, MailCheck, Send } from "lucide-react";
import { MinimalAuthLayout } from "@/components/layout/MinimalAuthLayout";
import { Button, Input } from "@/components/ui";
import { authService } from "@/services/authService";
import { apiMessage } from "@/lib/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await authService.forgotPassword(email);
      setSent(true);
    } catch (err) {
      // Surface the error but still confirm to avoid leaking which emails exist.
      setError(apiMessage(err));
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <MinimalAuthLayout>
        <div className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary-light text-primary">
            <MailCheck size={26} />
          </span>
          <h1 className="mt-4 text-xl font-bold text-ink">Check your inbox</h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            If an account exists for <span className="font-semibold text-ink">{email}</span>, we've sent
            a link to reset your password.
          </p>
          <Link to="/login">
            <Button variant="outline" fullWidth className="mt-6" leftIcon={<ArrowLeft size={16} />}>
              Back to Login
            </Button>
          </Link>
        </div>
      </MinimalAuthLayout>
    );
  }

  return (
    <MinimalAuthLayout>
      <h1 className="text-xl font-bold text-ink">Forgot your password?</h1>
      <p className="mt-2 text-sm text-muted">
        Enter the email linked to your account and we'll send you a secure reset link.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <Input
          label="Email address"
          type="email"
          placeholder="you@school.edu"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError("");
          }}
          error={error}
        />
        <Button type="submit" variant="gold" fullWidth size="lg" isLoading={loading} leftIcon={<Send size={18} />}>
          Send Reset Link
        </Button>
      </form>
      <Link
        to="/login"
        className="mt-6 flex items-center justify-center gap-1.5 text-[13px] font-medium text-muted hover:text-ink"
      >
        <ArrowLeft size={15} /> Back to Login
      </Link>
    </MinimalAuthLayout>
  );
}
