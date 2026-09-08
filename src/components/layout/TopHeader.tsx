import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, Menu, ChevronDown, UserCog, KeyRound, LogOut } from "lucide-react";
import { Avatar, RoleBadge } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { useClickOutside } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const notifications = [
  { title: "New admission: Chidi Eze", meta: "JSS 1B · 2 hours ago", tone: "bg-primary" },
  { title: "Fee payment received — ₦45,000", meta: "Tuition · 5 hours ago", tone: "bg-success" },
  { title: "Grades published for SSS 2A", meta: "Mathematics · 1 day ago", tone: "bg-gold" },
];

export function TopHeader({ title, onOpenMobileSidebar }: { title: string; onOpenMobileSidebar: () => void }) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const bellRef = useClickOutside<HTMLDivElement>(() => setBellOpen(false));
  const menuRef = useClickOutside<HTMLDivElement>(() => setMenuOpen(false));

  async function handleLogout() {
    await logout();
    toast.info("You've been logged out.");
    navigate("/login");
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-line bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="rounded-lg p-2 text-muted hover:bg-canvas hover:text-ink lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={22} />
        </button>
        <h1 className="text-lg font-bold tracking-tight text-ink sm:text-xl">{title}</h1>
      </div>

      <div className="flex items-center gap-2">
        {/* Notifications */}
        <div className="relative" ref={bellRef}>
          <button
            onClick={() => setBellOpen((o) => !o)}
            className="relative rounded-lg p-2 text-muted transition-colors hover:bg-canvas hover:text-ink"
            aria-label="Notifications"
          >
            <Bell size={20} />
            <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-gold text-[10px] font-bold text-navy">
              {notifications.length}
            </span>
          </button>
          {bellOpen && (
            <div className="absolute right-0 mt-2 w-80 animate-scale-in overflow-hidden rounded-xl border border-line bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-line px-4 py-3">
                <p className="text-sm font-semibold text-ink">Notifications</p>
                <span className="rounded-full bg-gold-tint px-2 py-0.5 text-[11px] font-bold text-gold-dark">
                  {notifications.length} new
                </span>
              </div>
              <ul className="max-h-80 overflow-y-auto">
                {notifications.map((n, i) => (
                  <li key={i} className="flex gap-3 border-b border-line/70 px-4 py-3 hover:bg-canvas">
                    <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.tone)} />
                    <div>
                      <p className="text-[13px] font-medium text-ink">{n.title}</p>
                      <p className="text-[12px] text-muted">{n.meta}</p>
                    </div>
                  </li>
                ))}
              </ul>
              <button className="w-full py-2.5 text-[13px] font-semibold text-primary hover:bg-canvas">
                View all notifications
              </button>
            </div>
          )}
        </div>

        {/* Avatar menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="flex items-center gap-2 rounded-lg p-1 pr-2 transition-colors hover:bg-canvas"
          >
            <Avatar name={user ? `${user.firstName} ${user.lastName}` : "User"} size="sm" />
            <span className="hidden text-left sm:block">
              <span className="block text-[13px] font-semibold leading-tight text-ink">
                {user?.firstName} {user?.lastName}
              </span>
              <span className="block text-[11px] capitalize leading-tight text-muted">{user?.role}</span>
            </span>
            <ChevronDown size={16} className="text-muted" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 mt-2 w-60 animate-scale-in overflow-hidden rounded-xl border border-line bg-white shadow-lg">
              <div className="border-b border-line px-4 py-3">
                <div className="flex items-center gap-3">
                  <Avatar name={user ? `${user.firstName} ${user.lastName}` : "User"} size="md" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="truncate text-[12px] text-muted">{user?.email}</p>
                  </div>
                </div>
                {user && (
                  <div className="mt-2">
                    <RoleBadge role={user.role} />
                  </div>
                )}
              </div>
              <div className="p-1.5">
                <MenuLink icon={<UserCog size={17} />} label="Profile" onClick={() => { setMenuOpen(false); navigate("/settings"); }} />
                <MenuLink icon={<KeyRound size={17} />} label="Change Password" onClick={() => { setMenuOpen(false); navigate("/settings?tab=password"); }} />
                <MenuLink icon={<LogOut size={17} />} label="Logout" danger onClick={handleLogout} />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

function MenuLink({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
  danger?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
        danger ? "text-error hover:bg-red-50" : "text-ink hover:bg-canvas",
      )}
    >
      {icon}
      {label}
    </button>
  );
}
