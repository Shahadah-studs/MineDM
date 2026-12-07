import React, { useState } from 'react';
import {
  Menu,
  X,
  MessageCircle,
  Link2,
  Bell,
  Wrench,
  Hammer,
  Palette,
  Code2,
  Compass,
  ChevronDown,
} from 'lucide-react';

export const NavDrawer: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);

  // Programmatically click the hidden existing floating buttons so all modals work seamlessly
  const triggerSelector = (selector: string) => {
    setToolsOpen(false);
    setSidebarOpen(false);
    const btn = document.querySelector(selector) as HTMLButtonElement | null;
    if (btn) btn.click();
  };

  return (
    <>
      {/* UNIFIED TOP HEADER BAR */}
      <header className="minedm-topbar fixed top-0 left-0 right-0 h-11 bg-[#1e1f22] border-b border-[#2b2d31] px-3 flex items-center justify-between z-40 select-none">
        {/* Left: Mobile Sidebar Toggle + Brand */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title="Toggle Servers & Channels"
            className="lg:hidden p-1.5 rounded-lg bg-[#2b2d31] hover:bg-[#35373c] text-white transition"
          >
            {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>

          <div className="flex items-center gap-2">
            <img src="./favicon.svg" alt="MineDM" className="w-5 h-5 pixel-art" />
            <span className="font-extrabold text-xs sm:text-sm text-white tracking-tight">MineDM</span>
            <span className="hidden sm:inline text-[10px] bg-[#3ba55c]/20 text-[#4ade80] font-bold px-1.5 py-0.5 rounded">
              v0.5
            </span>
          </div>
        </div>

        {/* Center/Right: Primary Actions + Unified Tools Dropdown */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => triggerSelector('button.fixed.top-2.-translate-x-\\[170px\\]')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2b2d31] hover:bg-[#3ba55c] text-[#dbdee1] hover:text-white text-xs font-bold transition"
          >
            <Compass className="w-3.5 h-3.5 text-[#3ba55c]" />
            <span className="hidden md:inline">Explore</span>
          </button>

          <button
            onClick={() => triggerSelector('button.fixed.top-2.translate-x-\\[10px\\]')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2b2d31] hover:bg-[#5865f2] text-[#dbdee1] hover:text-white text-xs font-bold transition"
          >
            <MessageCircle className="w-3.5 h-3.5 text-[#5865f2]" />
            <span>DMs</span>
          </button>

          <button
            onClick={() => triggerSelector('button.fixed.top-2.right-44')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#5865f2] hover:bg-[#4752c4] text-white text-xs font-bold transition"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Invite / Join</span>
            <span className="sm:hidden">Invite</span>
          </button>

          <button
            onClick={() => triggerSelector('button.fixed.top-2.right-12')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2b2d31] hover:bg-[#35373c] text-[#dbdee1] hover:text-white text-xs font-bold transition"
          >
            <Bell className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden md:inline">Inbox</span>
          </button>

          {/* TOOLS DROPDOWN (Neo Bot, Crafting Guide, Themes, Dev Portal) */}
          <div className="relative">
            <button
              onClick={() => setToolsOpen(!toolsOpen)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#2b2d31] hover:bg-[#35373c] border border-[#3f4147] text-white text-xs font-bold transition"
            >
              <Wrench className="w-3.5 h-3.5 text-[#38bdf8]" />
              <span>Tools</span>
              <ChevronDown className="w-3 h-3 opacity-80" />
            </button>

            {toolsOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setToolsOpen(false)} />
                <div className="absolute right-0 mt-1.5 w-48 bg-[#2b2d31] border border-[#1e1f22] rounded-xl shadow-2xl py-1.5 z-50 text-xs font-semibold">
                  <button
                    onClick={() => triggerSelector('button.fixed.bottom-16.right-4')}
                    className="w-full px-3 py-2 text-left text-[#dbdee1] hover:bg-[#3ba55c] hover:text-white flex items-center gap-2 transition"
                  >
                    <img src="./neo-bot.svg" alt="" className="w-4 h-4 pixel-art" />
                    <span>Ask Neo Bot</span>
                  </button>

                  <button
                    onClick={() => triggerSelector('button.fixed.bottom-4.right-28')}
                    className="w-full px-3 py-2 text-left text-[#dbdee1] hover:bg-[#5865f2] hover:text-white flex items-center gap-2 transition"
                  >
                    <Hammer className="w-4 h-4 text-[#3ba55c]" />
                    <span>Crafting &amp; Potions</span>
                  </button>

                  <button
                    onClick={() => triggerSelector('button.fixed.bottom-4.right-4')}
                    className="w-full px-3 py-2 text-left text-[#dbdee1] hover:bg-[#5865f2] hover:text-white flex items-center gap-2 transition"
                  >
                    <Palette className="w-4 h-4 text-purple-400" />
                    <span>Minecraft Themes</span>
                  </button>

                  <div className="my-1 border-t border-[#1e1f22]" />

                  <button
                    onClick={() => triggerSelector('button.fixed.bottom-4.left-20')}
                    className="w-full px-3 py-2 text-left text-[#dbdee1] hover:bg-[#5865f2] hover:text-white flex items-center gap-2 transition"
                  >
                    <Code2 className="w-4 h-4 text-[#38bdf8]" />
                    <span>Dev Portal (OAuth2)</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* MOBILE DRAWER BACKDROP */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0 top-11 bg-black/60 z-30 backdrop-blur-[1px]"
        />
      )}

      {/* Dynamic class toggle on body so CSS slides the mobile sidebar cleanly */}
      <style>{`
        ${
          sidebarOpen
            ? `
          @media (max-width: 1023px) {
            .w-\\[72px\\], .w-60 {
              transform: translateX(0) !important;
            }
          }
        `
            : ''
        }
      `}</style>
    </>
  );
};
