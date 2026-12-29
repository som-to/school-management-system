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

function CtaBanner() {
  return (
    <section className="bg-primary">
      <div className="mx-auto max-w-5xl px-4 py-16 text-center sm:px-6 lg:px-8">
        <h2 className="text-3xl font-bold tracking-tighter text-white sm:text-4xl">
          Ready to transform how your school operates?
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-white/80">
          Keep student records, attendance, grades and fees together in one place.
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
