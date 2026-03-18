import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, BookOpen, Sun, Activity, Calendar, HandHeart, Navigation, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

// Pages that have their own full header (don't add the global back bar)
const PAGES_WITH_OWN_HEADER = ["/quran/"];

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  const isHome = location === "/";
  const hasSelfHeader = PAGES_WITH_OWN_HEADER.some(p => location.startsWith(p) && location !== "/quran");
  const showTopBar = !isHome && !hasSelfHeader;

  const handleBack = () => window.history.back();

  return (
    <div className="mx-auto w-full max-w-md min-h-screen bg-background relative shadow-2xl overflow-hidden flex flex-col">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 z-0 opacity-10 pointer-events-none bg-repeat mix-blend-overlay"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/islamic-pattern.png)` }}
      />

      {/* Global Top Bar — back button + page title */}
      <AnimatePresence>
        {showTopBar && (
          <motion.div
            key="topbar"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="relative z-20 flex items-center px-3 pt-3 pb-1"
          >
            <button
              onClick={handleBack}
              className="flex items-center gap-1.5 pl-1 pr-3 py-2 rounded-full bg-card border border-border text-foreground hover:border-primary/50 hover:text-primary active:scale-95 transition-all duration-150"
              style={{ fontFamily: "'Cairo', sans-serif" }}
            >
              <ChevronRight size={18} />
              <span className="text-xs font-bold leading-none">رجوع</span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 relative z-10 overflow-y-auto pb-[5rem] scroll-smooth">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="min-h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation — 7 items */}
      <nav className="absolute bottom-0 w-full z-50 bg-card/95 backdrop-blur-xl border-t border-border">
        <div className="flex items-center h-[4.2rem] overflow-x-auto scrollbar-none px-1 gap-0">
          <NavItem href="/"         icon={<Home size={18} />}        label="الرئيسية" active={location === "/"} />
          <NavItem href="/quran"    icon={<BookOpen size={18} />}    label="القرآن"   active={location.startsWith("/quran")} />
          <NavItem href="/azkar"    icon={<Sun size={18} />}         label="الأذكار"  active={location === "/azkar"} />
          <NavItem href="/dua"      icon={<HandHeart size={18} />}   label="الأدعية"  active={location === "/dua"} />
          <NavItem href="/tasbeeh"  icon={<Activity size={18} />}    label="التسبيح"  active={location === "/tasbeeh"} />
          <NavItem href="/qibla"    icon={<Navigation size={18} />}  label="القبلة"   active={location === "/qibla"} />
          <NavItem href="/calendar" icon={<Calendar size={18} />}    label="التقويم"  active={location === "/calendar"} />
        </div>
      </nav>
    </div>
  );
}

function NavItem({
  href, icon, label, active,
}: {
  href: string; icon: ReactNode; label: string; active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center justify-center flex-1 h-full gap-0.5 min-w-0 transition-all duration-200 px-1",
        active ? "text-primary" : "text-muted-foreground"
      )}
    >
      <div className={cn(
        "transition-transform duration-200",
        active ? "transform -translate-y-0.5 drop-shadow-[0_0_7px_rgba(74,222,128,0.6)]" : ""
      )}>
        {icon}
      </div>
      <span
        className={cn(
          "leading-none truncate w-full text-center",
          active ? "opacity-100 font-bold" : "opacity-55",
        )}
        style={{ fontFamily: "'Cairo', sans-serif", fontSize: "8.5px" }}
      >
        {label}
      </span>
    </Link>
  );
}
