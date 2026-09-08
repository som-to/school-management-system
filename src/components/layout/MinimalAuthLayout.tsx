import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Logo } from "./Logo";

export function MinimalAuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas px-4 py-12">
      <Link to="/">
        <Logo theme="dark" size={40} />
      </Link>
      <div className="mt-8 w-full max-w-md rounded-2xl border border-line bg-white p-8 shadow-card">
        {children}
      </div>
      <p className="mt-6 text-[13px] text-muted">© 2026 SchoolSync · Built for educators</p>
    </div>
  );
}
