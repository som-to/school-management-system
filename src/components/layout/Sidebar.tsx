import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Logo, LogoMark } from "./Logo";
import { navItems } from "./navConfig";
import { Avatar, RoleBadge, Tooltip } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { useToast } from "@/context/ToastContext";
import { cn } from "@/lib/utils";

export function Sidebar({
  collapsed,
  onToggleCollapse,
  onNavigate,
}: {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onNavigate?: () => void;
}) {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const visibleItems = navItems.filter((item) => (user ? item.roles.includes(user.role) : false));

  async function handleLogout() {
    await logout();
    toast.info("You've been logged out.");
    navigate("/login");
  }

  return (
    <div className="flex h-full flex-col bg-navy text-white">
      {/* Brand */}
      <div className={cn("flex h-16 items-center border-b border-white/10", collapsed ? "justify-center px-2" : "px-5")}>
        {collapsed ? <LogoMark size={34} /> : <Logo theme="light" />}
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const link = (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  "group relative flex items-center gap-3 rounded-lg py-2.5 text-sm font-medium transition-colors",
                  collapsed ? "justify-center px-0" : "px-3",
                  isActive
                    ? "bg-gold-tint text-gold"
                    : "text-white/70 hover:bg-white/5 hover:text-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute inset-y-1.5 left-0 w-[3px] rounded-r bg-gold" />
                  )}
                  <item.icon size={20} className="shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </>
              )}
            </NavLink>
          );
          return collapsed ? (
            <Tooltip key={item.path} content={item.label} side="bottom">
              {link}
            </Tooltip>
          ) : (
            link
          );
        })}
      </nav>

      {/* Collapse toggle (desktop) */}
      <button
        onClick={onToggleCollapse}
        className={cn(
          "mx-3 mb-2 hidden items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium text-white/60 transition-colors hover:bg-white/5 hover:text-white lg:flex",
          collapsed && "justify-center px-0",
        )}
      >
        {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
        {!collapsed && "Collapse"}
      </button>

      {/* User */}
      <div className="border-t border-white/10 p-3">
        <div className={cn("flex items-center gap-3", collapsed && "justify-center")}>
          <Avatar name={user ? `${user.firstName} ${user.lastName}` : "User"} size="sm" ring />
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">
                {user?.firstName} {user?.lastName}
              </p>
              {user && <RoleBadge role={user.role} />}
            </div>
          )}
          {!collapsed && (
            <Tooltip content="Log out" side="top">
              <button
                onClick={handleLogout}
                className="rounded-lg p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
                aria-label="Log out"
              >
                <LogOut size={18} />
              </button>
            </Tooltip>
          )}
        </div>
        {collapsed && (
          <button
            onClick={handleLogout}
            className="mt-2 flex w-full justify-center rounded-lg p-2 text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Log out"
          >
            <LogOut size={18} />
          </button>
        )}
      </div>
    </div>
  );
}
