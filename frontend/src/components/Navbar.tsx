import { Link, useNavigate } from "react-router-dom";
import { User, Menu, X, LogOut } from "lucide-react";
import { useState } from "react";
import { useAuth, getDashboardPath } from "@/contexts/AuthContext";

const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const dashboardLink = user ? getDashboardPath(user.role) : "/login";

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
      <div className="container mx-auto flex items-center justify-between h-16 px-4">
        {/* Left */}
        <div className="flex items-center gap-3 w-1/3">
          {user ? (
            <div className="flex items-center gap-2">
              <Link to={dashboardLink} className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center bg-accent/10">
                  <User className="w-4 h-4 text-accent" />
                </div>
                <span className="hidden sm:inline font-body text-sm">{user.name}</span>
              </Link>
              <button onClick={handleLogout} className="text-muted-foreground hover:text-foreground transition-colors ml-1" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
              <div className="w-9 h-9 rounded-full border border-border flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <span className="hidden sm:inline font-body text-sm">Login</span>
            </Link>
          )}
        </div>

        {/* Center */}
        <Link to="/" className="w-1/3 text-center">
          <span className="font-display text-lg md:text-xl font-semibold tracking-wide text-foreground">
            Gastro<span className="text-accent">Fest</span> USFQ
          </span>
        </Link>

        {/* Right */}
        <div className="flex items-center justify-end gap-4 w-1/3">
          <Link to="/about" className="hidden sm:inline font-body text-sm text-muted-foreground hover:text-foreground transition-colors">
            About
          </Link>
          {user && (
            <>
              <Link to={dashboardLink} className="hidden sm:inline font-body text-sm text-muted-foreground hover:text-foreground transition-colors">
                Dashboard
              </Link>
              <Link to="/profile" className="hidden sm:inline font-body text-sm text-muted-foreground hover:text-foreground transition-colors">
                Profile
              </Link>
            </>
          )}
          <button onClick={() => setMenuOpen(!menuOpen)} className="sm:hidden text-foreground">
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden bg-background border-b border-border px-4 pb-4 space-y-2 animate-fade-in">
          <Link to="/about" onClick={() => setMenuOpen(false)} className="block py-2 font-body text-sm text-muted-foreground">About</Link>
          {user && (
            <>
              <Link to={dashboardLink} onClick={() => setMenuOpen(false)} className="block py-2 font-body text-sm text-muted-foreground">Dashboard</Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="block py-2 font-body text-sm text-muted-foreground">Profile</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
