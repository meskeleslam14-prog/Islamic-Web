import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { Home, BookOpen, Sun, Activity, Calendar } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

export function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();

  return (
    <div className="mx-auto w-full max-w-md min-h-screen bg-background relative shadow-2xl overflow-hidden flex flex-col">
      {/* Background Pattern */}
      <div 
        className="absolute inset-0 z-0 opacity-10 pointer-events-none bg-repeat mix-blend-overlay"
        style={{ backgroundImage: `url(${import.meta.env.BASE_URL}images/islamic-pattern.png)` }}
      />
      
      {/* Main Content Area */}
      <main className="flex-1 relative z-10 overflow-y-auto pb-24 scroll-smooth">
        <AnimatePresence mode="wait">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="min-h-full"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Bottom Navigation */}
      <nav className="absolute bottom-0 w-full z-50 bg-card/80 backdrop-blur-xl border-t border-border pb-safe">
        <div className="flex justify-around items-center h-20 px-2">
          <NavItem href="/" icon={<Home size={24} />} label="الرئيسية" active={location === "/"} />
          <NavItem href="/quran" icon={<BookOpen size={24} />} label="القرآن" active={location.startsWith("/quran")} />
          <NavItem href="/azkar" icon={<Sun size={24} />} label="الأذكار" active={location === "/azkar"} />
          <NavItem href="/tasbeeh" icon={<Activity size={24} />} label="التسبيح" active={location === "/tasbeeh"} />
          <NavItem href="/calendar" icon={<Calendar size={24} />} label="التقويم" active={location === "/calendar"} />
        </div>
      </nav>
    </div>
  );
}

function NavItem({ href, icon, label, active }: { href: string; icon: ReactNode; label: string; active: boolean }) {
  return (
    <Link 
      href={href} 
      className={cn(
        "flex flex-col items-center justify-center w-16 h-full gap-1.5 transition-all duration-300",
        active ? "text-primary" : "text-muted-foreground hover:text-foreground"
      )}
    >
      <div className={cn(
        "transition-transform duration-300", 
        active ? "transform -translate-y-1 drop-shadow-[0_0_8px_rgba(74,222,128,0.5)]" : ""
      )}>
        {icon}
      </div>
      <span className={cn("text-[10px] font-bold", active ? "opacity-100" : "opacity-70")}>
        {label}
      </span>
    </Link>
  );
}
