import React from "react";
import { Link, useLocation, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Film,
  Image as ImageIcon,
  Zap,
  Sparkles,
  CreditCard,
  History,
  Settings,
  Menu,
} from "lucide-react";
import { useUserStore } from "../store/userStore";

export function MainLayout() {
  const location = useLocation();
  const { user } = useUserStore();
  const credits = user?.credits || 0;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Text to Image", href: "/text-to-image", icon: ImageIcon },
    { name: "Text to Video", href: "/text-to-video", icon: Film },
    { name: "Animation", href: "/animation", icon: Zap },
    { name: "Upscale", href: "/upscale", icon: Sparkles },
    { name: "History", href: "/history", icon: History },
    { name: "Pricing", href: "/pricing", icon: CreditCard },
  ];

  return (
    <div className="flex h-screen w-screen bg-background overflow-hidden relative">
      {/* --- Mobile Menu Trigger --- */}
      <button
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="fixed top-4 left-4 z-50 md:hidden p-2 bg-secondary rounded-full shadow-lg"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* --- Left Navigation Sidebar (Desktop: Fixed 64px, Mobile: Slide-over) --- */}
      <aside
        className={`fixed md:relative z-40 h-full w-[240px] md:w-[72px] flex-shrink-0 flex flex-col items-center bg-card border-r border-border transition-transform duration-300 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Logo Area */}
        <div className="h-16 w-full flex items-center justify-center border-b border-border/50">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center font-bold text-xl text-white shadow-[0_0_15px_rgba(124,58,237,0.5)]">
            A
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 w-full py-6 flex flex-col gap-2 overflow-y-auto px-2">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`group relative flex items-center justify-center w-full h-12 rounded-xl transition-all duration-200 ${
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/20"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
                title={item.name}
              >
                <item.icon className={`w-5 h-5 ${isActive ? "scale-110" : ""}`} />
                
                {/* Mobile Label (Hidden on Desktop usually, but let's show tooltip on hover) */}
                <span className="md:hidden ml-3 text-sm font-medium absolute left-14 whitespace-nowrap bg-popover px-2 py-1 rounded shadow border border-border">
                    {item.name}
                </span>

                {/* Desktop Tooltip */}
                <div className="hidden md:group-hover:block absolute left-full ml-2 px-2 py-1 bg-popover text-popover-foreground text-xs rounded shadow-lg border border-border whitespace-nowrap z-50">
                  {item.name}
                </div>
              </Link>
            );
          })}
        </nav>

        {/* User / Credits Footer */}
        <div className="w-full p-4 border-t border-border/50 flex flex-col items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-bold border border-border">
                {credits}
            </div>
            <Link to="/settings" className="p-2 text-muted-foreground hover:text-foreground rounded-lg hover:bg-secondary transition-colors">
                <Settings className="w-5 h-5" />
            </Link>
        </div>
      </aside>

      {/* --- Main Content Area (Fills remaining space) --- */}
      <main className="flex-1 h-full overflow-hidden relative bg-background/50">
        <Outlet />
      </main>
    </div>
  );
}
