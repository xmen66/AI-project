import React from "react";

interface StudioLayoutProps {
  children: React.ReactNode; // The Preview / Output area (Left/Center)
  controls: React.ReactNode; // The Input / Settings area (Right Sidebar)
  title?: string;
}

export function StudioLayout({ children, controls, title }: StudioLayoutProps) {
  return (
    <div className="flex h-full w-full overflow-hidden bg-background text-foreground">
      {/* --- Center / Left: Canvas Area --- */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        {/* Optional Title Bar for the Canvas */}
        {title && (
          <header className="h-14 flex items-center px-6 border-b border-white/5 bg-background/50 backdrop-blur-md z-10 shrink-0">
            <h1 className="font-semibold text-lg tracking-tight text-white/90">
              {title}
            </h1>
          </header>
        )}

        {/* The Content (Scrollable if needed, but ideally fits screen) */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 flex items-center justify-center bg-grid-white/[0.02]">
          <div className="w-full h-full max-w-5xl mx-auto flex flex-col">
            {children}
          </div>
        </div>
      </div>

      {/* --- Right: Controls Sidebar --- */}
      <aside className="w-[360px] md:w-[400px] h-full border-l border-white/10 bg-card/30 backdrop-blur-xl flex flex-col shadow-2xl z-20 shrink-0 transition-all duration-300">
        <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
          {controls}
        </div>
      </aside>
    </div>
  );
}
