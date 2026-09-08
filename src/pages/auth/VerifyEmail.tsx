import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { XCircle } from "lucide-react";
import { MinimalAuthLayout } from "@/components/layout/MinimalAuthLayout";
import { Button, Spinner } from "@/components/ui";
import { authService } from "@/services/authService";
import { apiMessage } from "@/lib/api";

function AnimatedCheck() {
  return (
    <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gold-tint">
      <svg width="48" height="48" viewBox="0 0 52 52" fill="none">
        <circle cx="26" cy="26" r="24" stroke="#F0A500" strokeWidth="3" opacity="0.35" />
        <path
          d="M16 27l7 7 13-14"
          stroke="#F0A500"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="48"
          className="animate-draw-check"
        />
      </svg>
    </span>
  );
}

export default function VerifyEmail() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const token = params.get("token") ?? "";
  const [state, setState] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("");
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (!token) {
      setState("error");
      setMessage("This verification link is missing its token.");
      return;
    }
    authService
      .verifyEmail(token)
      .then(() => setState("success"))
      .catch((err) => {
        setState("error");
        setMessage(apiMessage(err, "This verification link is invalid or has expired."));
      });
  }, [token]);

  return (
    <MinimalAuthLayout>
      <div className="text-center">
        {state === "loading" && (
          <>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-primary-light text-primary">
              <Spinner size={32} />
            </span>
            <h1 className="mt-4 text-xl font-bold text-ink">Verifying your email…</h1>
            <p className="mt-2 text-sm text-muted">This will only take a moment.</p>
          </>
        )}

        {state === "success" && (
          <>
            <AnimatedCheck />
            <h1 className="mt-4 text-xl font-bold text-ink">Email verified!</h1>
            <p className="mt-2 text-sm text-muted">
              Your email has been verified successfully. You can now log in to your account.
            </p>
            <Button fullWidth size="lg" className="mt-6" onClick={() => navigate("/login")}>
              Go to Login
            </Button>
          </>
        )}

        {state === "error" && (
          <>
            <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-error">
              <XCircle size={36} />
            </span>
            <h1 className="mt-4 text-xl font-bold text-ink">Verification failed</h1>
            <p className="mt-2 text-sm text-muted">{message}</p>
            <Link to="/login">
              <Button variant="outline" fullWidth size="lg" className="mt-6">
                Back to Login
              </Button>
            </Link>
          </>
        )}
      </div>
    </MinimalAuthLayout>
  );
}
