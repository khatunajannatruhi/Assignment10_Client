import Link from 'next/link';
import { Leaf, Mail, Phone, MapPin, Facebook, Instagram, Linkedin } from 'lucide-react';

function XBrandIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-forest-900 text-emerald-50">
      <div className="container py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <Link href="/" className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 ring-1 ring-emerald-400/30">
                <Leaf className="h-5 w-5 text-emerald-300" />
              </div>
              <span className="font-display text-2xl font-bold text-white">
                Eco<span className="text-emerald-300">Sort</span>
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-emerald-100/75">
              A smart waste collection and recycling platform connecting households and businesses with certified operators and transparent material recovery.
            </p>
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:border-emerald-300 hover:bg-white/10 transition-colors"
              >
                <XBrandIcon className="h-4 w-4" />
              </a>
              {[
                { icon: Facebook, label: 'Facebook', href: 'https://facebook.com' },
                { icon: Instagram, label: 'Instagram', href: 'https://instagram.com' },
                { icon: Linkedin, label: 'LinkedIn', href: 'https://linkedin.com' },
              ].map(({ icon: Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 hover:border-emerald-300 hover:bg-white/10 transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-base font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/75">
              <li><Link href="/" className="hover:text-emerald-300 transition-colors">Home</Link></li>
              <li><Link href="/about" className="hover:text-emerald-300 transition-colors">About Us</Link></li>
              <li><Link href="/services" className="hover:text-emerald-300 transition-colors">Services</Link></li>
              <li><Link href="/waste-categories" className="hover:text-emerald-300 transition-colors">Waste Categories</Link></li>
              <li><Link href="/dashboard/request-pickup" className="hover:text-emerald-300 transition-colors">Request Pickup</Link></li>
            </ul>
          </div>

          {/* Waste Category Links */}
          <div>
            <h4 className="font-display text-base font-semibold text-white mb-4">Waste Categories</h4>
            <ul className="space-y-2.5 text-sm text-emerald-100/75">
              {[
                'Plastic & Polymers',
                'Paper & Cardboard',
                'Glass & Bottles',
                'Metals & Cans',
                'E-Waste & Electronics',
                'Organic & Compostable',
              ].map((cat) => (
                <li key={cat}>
                  <Link href="/waste-categories" className="hover:text-emerald-300 transition-colors">
                    {cat}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Legal */}
          <div>
            <h4 className="font-display text-base font-semibold text-white mb-4">Contact & Legal</h4>
            <ul className="space-y-3 text-sm text-emerald-100/75">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-emerald-300 mt-0.5 shrink-0" />
                <span>Green Tower, Road 11, Banani, Dhaka 1213</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>support@ecosort.com</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-emerald-300 shrink-0" />
                <span>+880 1700-100001</span>
              </li>
            </ul>
            <div className="mt-5 flex items-center gap-4 text-xs text-emerald-200/80">
              <Link href="/privacy-policy" className="hover:text-white underline-offset-4 hover:underline">
                Privacy Policy
              </Link>
              <Link href="/terms" className="hover:text-white underline-offset-4 hover:underline">
                Terms &amp; Conditions
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-100/60">
          <p>&copy; 2026 EcoSort — Smart Waste Collection &amp; Recycling Platform. All rights reserved.</p>
          <p>Cleaner Cities. Verified Circular Recycling.</p>
        </div>
      </div>
    </footer>
  );
}
