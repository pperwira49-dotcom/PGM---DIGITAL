import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Wallet, History, User, ShoppingBag } from "lucide-react";
import { motion } from "framer-motion";

interface MobileShellProps {
  children: React.ReactNode;
}

export function MobileShell({ children }: MobileShellProps) {
  const [location] = useLocation();

  const showNav = ["/dashboard", "/wallet", "/history", "/profile", "/merchant"].includes(location);

  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-black/90 p-4 sm:p-8">
      {/* Device Frame */}
      <div className="relative w-full max-w-[375px] h-[812px] bg-black rounded-[40px] shadow-[0_0_50px_rgba(121,40,202,0.15)] ring-1 ring-white/10 overflow-hidden flex flex-col">
        {/* Status Bar Mock */}
        <div className="h-12 w-full flex items-center justify-between px-6 z-50 text-white/80 text-[11px] font-medium absolute top-0 left-0 bg-gradient-to-b from-black/50 to-transparent pointer-events-none">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-2.5 bg-white/80 rounded-[2px]" />
            <div className="w-3.5 h-2.5 bg-white/80 rounded-[2px]" />
            <div className="w-5 h-2.5 border border-white/80 rounded-[3px] p-[1px]">
              <div className="w-full h-full bg-white/80 rounded-[1px]" />
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto no-scrollbar relative z-10 pb-20">
          {children}
        </div>

        {/* Bottom Navigation */}
        {showNav && (
          <div className="absolute bottom-0 w-full h-[84px] bg-card/80 backdrop-blur-xl border-t border-white/5 flex items-center justify-around px-2 z-50 pb-5">
            <NavItem href="/dashboard" icon={<Home size={22} />} label="Home" active={location === "/dashboard"} />
            <NavItem href="/merchant" icon={<ShoppingBag size={22} />} label="Merchant" active={location === "/merchant"} />
            
            {/* Center Action Button */}
            <Link href="/scan" className="relative -top-5 flex flex-col items-center justify-center">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#FF0080] via-[#7928CA] to-[#0070F3] p-[2px] shadow-[0_0_20px_rgba(121,40,202,0.4)]">
                <div className="w-full h-full rounded-full bg-black flex items-center justify-center">
                  <div className="w-6 h-6 rounded-sm border-2 border-white flex items-center justify-center">
                    <div className="w-full h-0.5 bg-primary animate-pulse" />
                  </div>
                </div>
              </div>
            </Link>

            <NavItem href="/wallet" icon={<Wallet size={22} />} label="Wallet" active={location === "/wallet"} />
            <NavItem href="/profile" icon={<User size={22} />} label="Profile" active={location === "/profile"} />
          </div>
        )}

        {/* Home Indicator */}
        <div className="absolute bottom-1 w-full flex justify-center z-50 pointer-events-none">
          <div className="w-32 h-1 bg-white/30 rounded-full" />
        </div>
      </div>
    </div>
  );
}

function NavItem({ href, icon, label, active }: { href: string; icon: React.ReactNode; label: string; active: boolean }) {
  return (
    <Link href={href} className={`flex flex-col items-center justify-center gap-1 w-16 transition-colors ${active ? 'text-primary' : 'text-muted-foreground hover:text-white'}`}>
      {active && (
        <motion.div layoutId="nav-pill" className="absolute top-0 w-8 h-1 bg-primary rounded-b-full shadow-[0_0_10px_rgba(121,40,202,0.8)]" />
      )}
      <div className={active ? 'drop-shadow-[0_0_8px_rgba(121,40,202,0.8)]' : ''}>
        {icon}
      </div>
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}
