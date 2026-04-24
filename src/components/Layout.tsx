import { Navbar } from './Navbar';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full relative font-sans bg-luxury-paper text-luxury-ink">
      <Navbar />
      {/* pt accounts for navbar height: utility bar ~34px + brand bar ~88px + category bar ~46px = ~168px */}
      <main className="relative z-10 pt-[168px] w-full">
        {children}
      </main>

      <footer className="border-t border-black/10 pt-8 pb-6 px-6 md:px-10 w-full">
        <div className="max-w-7xl mx-auto flex justify-between items-center flex-wrap gap-4">
          <div className="flex gap-8 text-[10px] uppercase tracking-[0.2em] opacity-40 font-bold">
            <div>© 2026 LEO SYSTEMS</div>
            <div>Tokyo / London / NYC</div>
          </div>
          <div className="flex items-center gap-4 text-[10px] opacity-60 font-mono">
            <span className="text-luxury-accent font-bold">LIVE SYNTHESIS</span>
            <div className="w-8 h-[1px] bg-black/20" />
            <span>ATELIER EDITION</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
