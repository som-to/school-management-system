import { useNavigate } from "react-router-dom";
import { ArrowLeft, ShieldX } from "lucide-react";
import { Button } from "@/components/ui";

export function Forbidden403() {
  const navigate = useNavigate();
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-6 text-center">
      <div className="relative">
        <div className="absolute inset-0 -z-10 m-auto h-40 w-40 rounded-full bg-gold-tint blur-2xl" />
        <svg width="160" height="120" viewBox="0 0 160 120" fill="none" aria-hidden="true">
          <text x="80" y="86" textAnchor="middle" className="fill-navy" style={{ fontSize: 72, fontWeight: 800, letterSpacing: "-0.03em" }}>
            403
          </text>
          <circle cx="124" cy="34" r="20" className="fill-gold" />
          <g transform="translate(124 34)">
            <ShieldX x={-11} y={-11} width={22} height={22} className="text-navy" stroke="currentColor" />
          </g>
        </svg>
      </div>
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Access denied</h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        You don't have permission to view this page. If you believe this is a mistake, please contact
        your school administrator.
      </p>
      <Button className="mt-6" leftIcon={<ArrowLeft size={18} />} onClick={() => navigate("/dashboard")}>
        Back to Dashboard
      </Button>
    </div>
  );
}
