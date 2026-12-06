import React from 'react';
import { MessageSquare, ShieldCheck, Compass, Sparkles, ArrowRight, Users } from 'lucide-react';

interface Props {
  onEnterApp: () => void;
}

export const LandingPage: React.FC<Props> = ({ onEnterApp }) => {
  return (
    <div className="h-screen w-screen bg-[#1e1f22] text-white overflow-y-auto overflow-x-hidden select-none flex flex-col">
      {/* TOP NAVBAR */}
      <header className="w-full max-w-6xl mx-auto px-6 py-5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <img
            src="./favicon.svg"
            alt="MineDM Logo"
            className="w-10 h-10 rounded-lg shadow-lg bg-[#2b2d31] p-1 pixel-art"
          />
          <span className="font-extrabold text-xl tracking-tight text-white">MineDM</span>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#dbdee1]">
          <a href="#features" className="hover:text-white transition">Features</a>
          <a href="#neo" className="hover:text-white transition">Meet Neo</a>
          <a href="#safety" className="hover:text-white transition">Safety</a>
        </nav>

        <button
          onClick={onEnterApp}
          className="bg-white hover:bg-[#dbdee1] text-[#1e1f22] font-bold text-sm px-5 py-2.5 rounded-full shadow-lg transition"
        >
          Log In
        </button>
      </header>

      {/* HERO SECTION */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-10 relative">
        <div className="relative z-10 max-w-3xl mx-auto flex flex-col items-center">
          <img
            src="./favicon.svg"
            alt="MineDM Icon"
            className="w-24 h-24 rounded-2xl shadow-2xl mb-6 border-2 border-[#3ba55c]/50 bg-[#2b2d31] p-2 pixel-art"
          />

          <div className="inline-flex items-center gap-2 bg-[#3ba55c]/15 border border-[#3ba55c]/40 text-[#4ade80] text-xs font-extrabold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-5">
            <Sparkles className="w-3.5 h-3.5" /> Built for Minecraft Players &amp; SMPs
          </div>

          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white uppercase leading-tight mb-5">
            Chat, Chill &amp; Take Minecraft Further
          </h1>

          <p className="text-base sm:text-lg text-[#b5bac1] max-w-2xl leading-relaxed mb-8">
            Where your SMP crew, Bedwars squad, or building guild can hang out. Create public or private invite-only servers, share screenshots, and chat in real time.
          </p>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto bg-[#3ba55c] hover:bg-[#2d7d46] text-white font-extrabold text-base px-8 py-4 rounded-full shadow-xl flex items-center justify-center gap-2.5 transition transform hover:scale-105"
            >
              Open MineDM Now <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto bg-[#2b2d31] hover:bg-[#35373c] text-white font-bold text-base px-8 py-4 rounded-full border border-[#3f4147] transition"
            >
              Create an Account
            </button>
          </div>

          {/* NEO MASCOT BOT SPOTLIGHT */}
          <div
            id="neo"
            className="mt-12 bg-[#2b2d31] border-2 border-[#3ba55c]/60 rounded-2xl p-5 max-w-lg w-full mx-auto flex items-center gap-4 text-left shadow-xl"
          >
            <div className="w-16 h-16 bg-[#1e1f22] border border-[#3ba55c]/40 rounded-lg p-2 flex items-center justify-center shrink-0">
              <img
                src="./neo-bot.svg"
                alt="Neo Mascot Bot"
                className="w-12 h-12 pixel-art"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold uppercase text-[#4ade80]">Meet Neo</span>
                <span className="text-[10px] bg-[#5865f2] text-white font-bold px-1.5 py-0.5 rounded">
                  MASCOT BOT
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#dbdee1] mt-1 leading-relaxed">
                "Hey crafter! I'm Neo, MineDM's official pixel bot. I help keep chats safe, guide new players, and watch over your SMP servers!"
              </p>
            </div>
          </div>
        </div>

        {/* FEATURE CARDS */}
        <section
          id="features"
          className="relative z-10 w-full max-w-5xl mx-auto mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left"
        >
          <div className="bg-[#2b2d31] border border-[#1e1f22] p-6 rounded-2xl shadow-xl">
            <div className="w-12 h-12 rounded-xl bg-[#5865f2]/20 text-[#5865f2] flex items-center justify-center mb-4">
              <MessageSquare className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-white mb-2">Real-Time Chat &amp; DMs</h3>
            <p className="text-sm text-[#b5bac1] leading-relaxed">
              Send instant messages, react with Minecraft items, quote replies, and chat privately with friends in Direct Messages.
            </p>
          </div>

          <div id="community" className="bg-[#2b2d31] border border-[#1e1f22] p-6 rounded-2xl shadow-xl">
            <div className="w-12 h-12 rounded-xl bg-[#3ba55c]/20 text-[#3ba55c] flex items-center justify-center mb-4">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-white mb-2">Public &amp; Invite-Only Servers</h3>
            <p className="text-sm text-[#b5bac1] leading-relaxed">
              Discover active Minecraft communities in Explore Servers or lock down your private SMP with custom invite links.
            </p>
          </div>

          <div id="safety" className="bg-[#2b2d31] border border-[#1e1f22] p-6 rounded-2xl shadow-xl">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mb-4">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-extrabold text-white mb-2">Safe &amp; Actively Moderated</h3>
            <p className="text-sm text-[#b5bac1] leading-relaxed">
              Built-in profanity filtering, instant player &amp; server reporting, and dedicated moderation led by Shahadah_Studios.
            </p>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#2b2d31] py-6 px-6 text-center text-xs text-[#949ba4] shrink-0">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-white">
            <Users className="w-4 h-4 text-[#3ba55c]" /> MineDM • Shahadah Studios Elite
          </div>
          <div>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</div>
        </div>
      </footer>
    </div>
  );
};
