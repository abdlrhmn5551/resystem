import { Link } from 'react-router';
import { Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[var(--card)] border-t border-[var(--border)] mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-[var(--primary)] to-[var(--accent)] rounded-lg" />
              <span className="font-bold text-xl">RestaurantPOS</span>
            </div>
            <p className="text-[var(--muted-foreground)] text-sm">
              Modern restaurant management system for the future.
            </p>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Product</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/features" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">Features</Link></li>
              <li><Link to="/pricing" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">Pricing</Link></li>
              <li><Link to="/about" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">About</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Support</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/contact" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">Contact</Link></li>
              <li><a href="#" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">Documentation</a></li>
              <li><a href="#" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">Help Center</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Follow Us</h4>
            <div className="flex gap-4">
              <a href="#" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">
                <Twitter className="w-5 h-5" />
              </a>
              <a href="#" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="text-[var(--muted-foreground)] hover:text-[var(--primary)]">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-[var(--border)] mt-8 pt-8 text-center text-sm text-[var(--muted-foreground)]">
          <p>&copy; 2026 RestaurantPOS. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
