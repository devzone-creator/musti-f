import { Link } from "react-router-dom";
import { ShoppingCart, Menu, User, LogOut } from "lucide-react";
import { useState } from "react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const Header = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { totalItems } = useCart();
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 bg-card shadow-md z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-3xl font-bold text-primary">
            ATC AfriGlam
          </Link>

          <nav className="hidden md:flex gap-8">
            <Link to="/" className="text-foreground font-semibold hover:text-accent transition-smooth">
              Home
            </Link>
            <Link to="/about" className="text-foreground font-semibold hover:text-accent transition-smooth">
              About Us
            </Link>
            <Link to="/shop" className="text-foreground font-semibold hover:text-accent transition-smooth">
              Shop
            </Link>
            <Link to="#faq" className="text-foreground font-semibold hover:text-accent transition-smooth">
              FAQs
            </Link>
            <Link to="#contact" className="text-foreground font-semibold hover:text-accent transition-smooth">
              Contact Us
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/cart" className="relative text-foreground hover:text-primary transition-smooth">
              <ShoppingCart className="w-6 h-6" />
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center animate-scale-in">
                  {totalItems}
                </span>
              )}
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full">
                    <User className="w-6 h-6" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem asChild>
                    <Link to="/profile" className="cursor-pointer">
                      <User className="w-4 h-4 mr-2" />
                      Profile
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} className="cursor-pointer">
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Sign In
                </Button>
              </Link>
            )}

            <button
              className="md:hidden text-foreground"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              <Menu className="w-6 h-6" />
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <nav className="md:hidden flex flex-col gap-4 mt-4 pb-4">
            <Link
              to="/"
              className="text-foreground font-semibold hover:text-accent transition-smooth"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/about"
              className="text-foreground font-semibold hover:text-accent transition-smooth"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              About Us
            </Link>
            <Link
              to="/shop"
              className="text-foreground font-semibold hover:text-accent transition-smooth"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Shop
            </Link>
            <Link
              to="#faq"
              className="text-foreground font-semibold hover:text-accent transition-smooth"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              FAQs
            </Link>
            <Link
              to="#contact"
              className="text-foreground font-semibold hover:text-accent transition-smooth"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              Contact Us
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
