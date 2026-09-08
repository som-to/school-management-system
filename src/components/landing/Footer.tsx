import { Link } from "react-router-dom";
import { Facebook, Twitter, Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

const columns = [
  {
    title: "Product",
    links: ["Features", "Pricing", "Security", "Roadmap", "What's New"],
  },
  {
    title: "Support",
    links: ["Help Center", "Documentation", "Community", "Status", "Contact Support"],
  },
];

export function Footer() {
  return (
    <footer className="bg-navy text-white">
      <div className="h-[3px] w-full bg-gold" />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-4">
          <div>
            <Logo theme="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/65">
              The all-in-one platform helping modern schools manage students, staff, and finances with
              confidence.
            </p>
            <div className="mt-5 flex gap-2">
              {[Facebook, Twitter, Linkedin, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white/80 transition-colors hover:bg-gold hover:text-navy"
                  aria-label="Social link"
                >
                  <Icon size={17} />
                </a>
              ))}
            </div>
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-[11px] font-bold uppercase tracking-label text-gold">{col.title}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="text-sm text-white/70 transition-colors hover:text-white">
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-label text-gold">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="text-gold" /> hello@schoolsync.io
              </li>
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="text-gold" /> +234 800 123 4567
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 text-gold" /> 12 Education Avenue, Lagos, Nigeria
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-sm text-white/55 sm:flex-row">
          <p>© 2026 SchoolSync. Built for educators, by educators.</p>
          <div className="flex gap-5">
            <Link to="/login" className="hover:text-white">
              Login
            </Link>
            <a href="#" className="hover:text-white">
              Privacy
            </a>
            <a href="#" className="hover:text-white">
              Terms
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
