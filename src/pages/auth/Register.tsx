import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MailCheck, UserPlus } from "lucide-react";
import { AuthLayout } from "@/components/layout/AuthLayout";
import { Button, Input, PasswordInput, Select, PasswordStrength, scorePassword } from "@/components/ui";
import { SIGNUP_ROLES } from "@/lib/constants";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import type { SignupRole } from "@/types";

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: SignupRole | "";
  phone: string;
};

const initial: FormState = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  role: "",
  phone: "",
};

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [formError, setFormError] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  }

  function validate() {
    const next: typeof errors = {};
    if (!form.firstName.trim()) next.firstName = "Required";
    if (!form.lastName.trim()) next.lastName = "Required";
    if (!form.email.trim()) next.email = "Email is required";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = "Enter a valid email";
    if (!form.password) next.password = "Password is required";
    else if (scorePassword(form.password).score < 2) next.password = "Choose a stronger password";
    if (!form.role) next.role = "Select a role";
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setFormError("");
    try {
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        password: form.password,
        role: form.role as SignupRole,
        phone: form.phone || undefined,
      });
      setSubmitted(true);
      toast.success("Account created. Check your email to verify.");
    } catch (err) {
      setFormError(apiMessage(err, "Could not create your account."));
    } finally {
      setLoading(false);
    }
  }

  if (submitted) {
    return (
      <AuthLayout title="Almost there!" subtitle="One quick step before you log in.">
        <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary-light px-5 py-4 text-primary">
          <MailCheck size={22} className="mt-0.5 shrink-0" />
          <p className="text-sm leading-relaxed">
            Check your email to verify your account before logging in. We sent a verification link to{" "}
            <span className="font-semibold">{form.email}</span>.
          </p>
        </div>
        <Button fullWidth size="lg" className="mt-6" onClick={() => navigate("/login")}>
          Go to Login
        </Button>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Create your account" subtitle="Get started with SchoolSync in less than a minute.">
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {formError && (
          <div className="rounded-lg border border-error/20 bg-red-50 px-4 py-3 text-sm font-medium text-error">
            {formError}
          </div>
        )}
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="First Name"
            placeholder="Adaeze"
            value={form.firstName}
            onChange={(e) => update("firstName", e.target.value)}
            error={errors.firstName}
            required
          />
          <Input
            label="Last Name"
            placeholder="Okonkwo"
            value={form.lastName}
            onChange={(e) => update("lastName", e.target.value)}
            error={errors.lastName}
            required
          />
        </div>
        <Input
          label="Email address"
          type="email"
          placeholder="you@school.edu"
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          error={errors.email}
          required
        />
        <div>
          <PasswordInput
            label="Password"
            placeholder="Create a password"
            value={form.password}
            onChange={(e) => update("password", e.target.value)}
            error={errors.password}
            required
          />
          <PasswordStrength password={form.password} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="Role"
            placeholder="Select role"
            options={SIGNUP_ROLES}
            value={form.role}
            onChange={(e) => update("role", e.target.value as SignupRole)}
            error={errors.role}
            required
          />
          <Input
            label="Phone"
            type="tel"
            placeholder="Optional"
            value={form.phone}
            onChange={(e) => update("phone", e.target.value)}
          />
        </div>

        <p className="text-[13px] text-muted">Teachers and admins: ask your school to create your account.</p>

        <Button type="submit" fullWidth size="lg" isLoading={loading} leftIcon={<UserPlus size={18} />}>
          Create Account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Already have an account?{" "}
        <Link to="/login" className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </AuthLayout>
  );
}
