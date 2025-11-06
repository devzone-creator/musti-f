import { Facebook, Instagram, Twitter, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-2xl font-bold text-primary mb-4">ATC AfriGlam</h3>
            <p className="text-sm opacity-90 mb-4">
              Elevate your style with authentic African fashion. Celebrating heritage, culture, and creativity.
            </p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-accent transition-smooth">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-accent transition-smooth">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="hover:text-accent transition-smooth">
                <Twitter className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/" className="hover:text-accent transition-smooth">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-accent transition-smooth">
                  About Us
                </Link>
              </li>
              <li>
                <Link to="/shop" className="hover:text-accent transition-smooth">
                  Shop
                </Link>
              </li>
              <li>
                <a href="#faq" className="hover:text-accent transition-smooth">
                  FAQs
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-start gap-2">
                <MapPin className="w-5 h-5 mt-0.5 flex-shrink-0" />
                <span className="text-sm">123 African Fashion Street, Lagos, Nigeria</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">+234 123 456 7890</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-5 h-5 flex-shrink-0" />
                <span className="text-sm">info@atcafriglam.com</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-secondary-foreground/20 mt-8 pt-6 text-center text-sm opacity-80">
          <p>&copy; 2025 ATC AfriGlam. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
