import { Outlet, Link, useLocation } from "react-router-dom";
import { Shield, Menu, X, ShoppingCart, User } from "lucide-react";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";

export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const location = useLocation();

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: "Contact", path: "/contact" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background text-text overflow-hidden">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none z-[-1]" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(0, 174, 239, 0.15) 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
      <div className="fixed bottom-0 -left-20 w-96 h-96 bg-primary/10 rounded-full blur-[120px] pointer-events-none z-[-1]"></div>
      <div className="fixed top-20 -right-20 w-96 h-96 bg-secondary/5 rounded-full blur-[120px] pointer-events-none z-[-1]"></div>

      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-primary/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-8 h-8 bg-gradient-to-tr from-primary to-secondary rounded-sm rotate-45 flex items-center justify-center transition-transform group-hover:rotate-90">
                <span className="-rotate-45 font-black text-background text-xs group-hover:-rotate-90 transition-transform">CC</span>
              </div>
              <span className="text-xl font-bold tracking-tighter uppercase">
                CC<span className="text-primary">SAFE</span>
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[11px] font-medium tracking-[0.2em] uppercase transition-colors hover:text-secondary ${
                    location.pathname === link.path ? "text-primary" : "text-[#8E9299]"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Action Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <Link to="/cart" className="p-2 text-[#8E9299] hover:text-secondary transition-colors relative">
                <ShoppingCart className="h-5 w-5" />
                <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-secondary"></span>
              </Link>
              <Link to="/login" className="text-[11px] font-bold tracking-widest px-5 py-2 border border-primary/40 hover:bg-primary/10 transition-all text-[#8E9299] hover:text-white uppercase">
                Login
              </Link>
              <Link
                to="/register"
                className="text-[11px] font-bold tracking-widest px-5 py-2 bg-primary text-background shadow-[0_0_15px_rgba(0,174,239,0.4)] hover:shadow-[0_0_25px_rgba(0,174,239,0.6)] transition-all uppercase"
              >
                Get Started
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="md:hidden p-2 text-gray-400 hover:text-primary"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden glass-card border-t border-primary/20"
            >
              <div className="px-4 pt-2 pb-6 space-y-4">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-primary hover:bg-navy/50 rounded-sm"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-4 border-t border-primary/20 flex flex-col gap-4">
                  <Link
                    to="/login"
                    className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/cart"
                    className="block px-3 py-2 text-base font-medium text-gray-300 hover:text-primary"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Cart
                  </Link>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-grow z-10">
        <Outlet />
      </main>

      <footer className="glass-card border-t border-primary/20 mt-20 z-10 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <Link to="/" className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold tracking-tighter">
                  CC<span className="text-primary">SAFE</span>
                </span>
              </Link>
              <p className="text-gray-400 text-sm">
                Enterprise Cybersecurity, Website Development, Monitoring, Compliance, and Digital Protection Solutions.
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Services</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/services" className="hover:text-primary transition-colors">Website Creation</Link></li>
                <li><Link to="/services" className="hover:text-primary transition-colors">Cybersecurity</Link></li>
                <li><Link to="/services" className="hover:text-primary transition-colors">Compliance Monitoring</Link></li>
                <li><Link to="/services" className="hover:text-primary transition-colors">SSL Certificates</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                <li><Link to="/privacy-policy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms-of-service" className="hover:text-primary transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-4 uppercase tracking-wider text-sm">Connect</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li>Support: support@ccsafe.io</li>
                <li>Sales: sales@ccsafe.io</li>
                <li>1-800-555-SAFE</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-primary/20 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-sm text-gray-500">© {new Date().getFullYear()} CCSAFE. All rights reserved.</p>
            <div className="flex gap-4">
               {/* admin link for demo purposes */}
               <Link to="/admin" className="text-xs text-secondary/50 hover:text-secondary transition-colors">Admin Portal</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
