import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { LandingNav } from "@/components/landing/LandingNav";
import { Hero } from "@/components/landing/Hero";
import { Features } from "@/components/landing/Features";
import { HowItWorks } from "@/components/landing/HowItWorks";
import { AnnouncementsPreview } from "@/components/landing/AnnouncementsPreview";
import { RolesSection } from "@/components/landing/RolesSection";
import { Footer } from "@/components/landing/Footer";
import { Button } from "@/components/ui";

const stats = [
  { value: "50,000+", label: "Students Managed" },
  { value: "2,000+", label: "Schools Trust Us" },
  { value: "99.9%", label: "Uptime Guaranteed" },
  { value: "4.9★", label: "Average Rating" },
];

function StatsBar() {
  return (
    <div className="relative z-10 bg-white">
      <div className="mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 divide-line rounded-2xl border border-line bg-white p-6 shadow-lg sm:grid-cols-4 sm:divide-x">
          {stats.map((s, i) => (
            <div
              key={s.label}
              className={`flex flex-col items-center px-4 py-3 text-center ${
                i > 0 ? "sm:border-l sm:border-gold/40" : ""
              }`}
            >
              <span className="text-3xl font-extrabold tracking-tighter text-primary">{s.value}</span>
              <span className="mt-1 text-[13px] font-medium text-muted">{s.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function CtaBanner() {
  return (
    <section className="bg-primary">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tighter text-white sm:text-4xl">
          Ready to transform how your school operates?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-white/80">
          Join thousands of institutions running a smarter, more connected campus with SchoolSync.
        </p>
        <div className="mt-8 flex justify-center">
          <Link to="/register">
            <Button variant="gold" size="lg" rightIcon={<ArrowRight size={18} />} className="shadow-gold">
              Create Free Account
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <LandingNav />
      <main>
        <Hero />
        <StatsBar />
        <Features />
        <HowItWorks />
        <AnnouncementsPreview />
        <RolesSection />
        <CtaBanner />
      </main>
      <Footer />
    </div>
  );
}
