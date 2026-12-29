import { FormEvent, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { KeyRound, ShieldCheck, UserCog } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import {
  Avatar,
  Button,
  Card,
  CardBody,
  CardHeader,
  Input,
  PasswordInput,
  PasswordStrength,
  RoleBadge,
  StatusBadge,
  scorePassword,
} from "@/components/ui";
import { authService } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { apiMessage } from "@/lib/api";
import { cn, formatDateTime } from "@/lib/utils";

const NAV = [
  { key: "personal", label: "Personal Info", icon: UserCog },
  { key: "password", label: "Change Password", icon: KeyRound },
  { key: "account", label: "Account", icon: ShieldCheck },
];

function PersonalInfo() {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [firstName, setFirstName] = useState(user?.firstName ?? "");
  const [lastName, setLastName] = useState(user?.lastName ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [address, setAddress] = useState(user?.address ?? "");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await authService.updateProfile({ firstName, lastName, phone, address });
      setUser(updated);
      toast.success("Profile updated.");
    } catch (err) {
      toast.error(apiMessage(err, "Could not update profile."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Personal Information" subtitle="Update your name and contact details." />
      <CardBody>
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={`${firstName} ${lastName}`} size="xl" />
          <div>
            <p className="text-sm font-semibold text-ink">Profile photo</p>
            <p className="text-[13px] text-muted">Your initials are shown across SchoolSync.</p>
          </div>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input label="First Name" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
            <Input label="Last Name" value={lastName} onChange={(e) => setLastName(e.target.value)} />
            <Input label="Phone" value={phone ?? ""} onChange={(e) => setPhone(e.target.value)} />
            <Input label="Address" value={address ?? ""} onChange={(e) => setAddress(e.target.value)} />
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={saving}>
              Save Changes
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function ChangePassword() {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!current) errs.current = "Enter your current password";
    if (scorePassword(next).score < 2) errs.next = "Choose a stronger password";
    if (confirm !== next) errs.confirm = "Passwords do not match";
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      await authService.changePassword({ currentPassword: current, newPassword: next });
      toast.success("Password changed successfully.");
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      toast.error(apiMessage(err, "Could not change password."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader title="Change Password" subtitle="Choose a strong, unique password. Your other devices will be logged out." />
      <CardBody>
        <form onSubmit={handleSubmit} className="max-w-md space-y-4">
          <PasswordInput label="Current Password" value={current} onChange={(e) => setCurrent(e.target.value)} error={errors.current} />
          <div>
            <PasswordInput label="New Password" value={next} onChange={(e) => setNext(e.target.value)} error={errors.next} />
            <PasswordStrength password={next} />
          </div>
          <PasswordInput label="Confirm New Password" value={confirm} onChange={(e) => setConfirm(e.target.value)} error={errors.confirm} />
          <div className="flex justify-end">
            <Button type="submit" isLoading={saving}>
              Update Password
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function AccountInfo() {
  const { user } = useAuth();
  if (!user) return null;
  const rows: { label: string; value: React.ReactNode }[] = [
    { label: "Email Address", value: user.email },
    { label: "Role", value: <RoleBadge role={user.role} /> },
    { label: "Account Status", value: <StatusBadge status={user.status} /> },
    { label: "Email Verified", value: user.emailVerified ? "Yes" : "No" },
    { label: "Last Login", value: user.lastLoginAt ? formatDateTime(user.lastLoginAt) : "—" },
    { label: "Member Since", value: formatDateTime(user.createdAt) },
  ];
  return (
    <Card>
      <CardHeader title="Account" subtitle="Read-only account details." />
      <ul className="divide-y divide-line">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center justify-between px-5 py-3.5">
            <span className="text-sm text-muted">{r.label}</span>
            <span className="text-sm font-medium text-ink">{r.value}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export default function SettingsPage() {
  const [params, setParams] = useSearchParams();
  const active = params.get("tab") ?? "personal";

  return (
    <div>
      <PageHeader title="Settings" description="Manage your profile, password, and account." />
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {NAV.map((item) => {
            const isActive = active === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setParams({ tab: item.key }, { replace: true })}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors",
                  isActive ? "bg-white text-primary shadow-card" : "text-muted hover:bg-white/60 hover:text-ink",
                )}
              >
                <item.icon size={18} />
                {item.label}
                {isActive && <span className="ml-auto hidden h-1.5 w-1.5 rounded-full bg-gold lg:block" />}
              </button>
            );
          })}
        </nav>

        <div>
          {active === "personal" && <PersonalInfo />}
          {active === "password" && <ChangePassword />}
          {active === "account" && <AccountInfo />}
        </div>
      </div>
    </div>
  );
}
