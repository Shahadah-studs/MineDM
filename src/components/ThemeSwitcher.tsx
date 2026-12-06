import React, { useEffect, useState } from 'react';
import { Palette, X, Check } from 'lucide-react';

interface ThemeOption {
  id: string;
  name: string;
  preview: string;
  bgMain: string;
  bgSidebar: string;
  bgRail: string;
  bgInput: string;
}

const THEMES: ThemeOption[] = [
  {
    id: 'classic',
    name: 'Classic Discord Dark',
    preview: '#313338',
    bgMain: '#313338',
    bgSidebar: '#2b2d31',
    bgRail: '#1e1f22',
    bgInput: '#383a40',
  },
  {
    id: 'nether',
    name: 'Nether Crimson',
    preview: '#7f1d1d',
    bgMain: '#2a1618',
    bgSidebar: '#211113',
    bgRail: '#160b0c',
    bgInput: '#361c1f',
  },
  {
    id: 'end',
    name: 'End Void',
    preview: '#581c87',
    bgMain: '#23192d',
    bgSidebar: '#1b1324',
    bgRail: '#120c18',
    bgInput: '#2e213b',
  },
  {
    id: 'lush',
    name: 'Lush Caves Moss',
    preview: '#14532d',
    bgMain: '#192920',
    bgSidebar: '#132019',
    bgRail: '#0c1611',
    bgInput: '#21362a',
  },
  {
    id: 'diamond',
    name: 'Diamond Ore',
    preview: '#0e7490',
    bgMain: '#16262e',
    bgSidebar: '#111e24',
    bgRail: '#0a1317',
    bgInput: '#1d323d',
  },
];

export const ThemeSwitcher: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>(() => localStorage.getItem('minedm_theme') || 'classic');

  useEffect(() => {
    const theme = THEMES.find((t) => t.id === activeId) || THEMES[0];
    localStorage.setItem('minedm_theme', theme.id);

    let styleTag = document.getElementById('minedm-dynamic-theme') as HTMLStyleElement | null;
    if (!styleTag) {
      styleTag = document.createElement('style');
      styleTag.id = 'minedm-dynamic-theme';
      document.head.appendChild(styleTag);
    }

    if (theme.id === 'classic') {
      styleTag.innerHTML = '';
    } else {
      styleTag.innerHTML = `
        body, .bg-\\[\\#313338\\] { background-color: ${theme.bgMain} !important; }
        .bg-\\[\\#2b2d31\\], .bg-\\[\\#232428\\] { background-color: ${theme.bgSidebar} !important; }
        .bg-\\[\\#1e1f22\\] { background-color: ${theme.bgRail} !important; }
        .bg-\\[\\#383a40\\] { background-color: ${theme.bgInput} !important; }
      `;
    }
  }, [activeId]);

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Switch Minecraft Theme"
        className="fixed bottom-4 right-4 z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#5865f2] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <Palette className="w-3.5 h-3.5" /> Themes
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#2b2d31] w-full max-w-sm rounded-xl border border-[#1e1f22] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-white font-extrabold text-sm uppercase flex items-center gap-2">
                <Palette className="w-4 h-4 text-[#3ba55c]" /> MineDM Themes
              </h3>
              <button onClick={() => setOpen(false)} className="text-[#949ba4] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setActiveId(t.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-sm font-semibold transition ${
                    activeId === t.id
                      ? 'bg-[#404249] border-[#3ba55c] text-white'
                      : 'bg-[#1e1f22] border-transparent text-[#dbdee1] hover:bg-[#35373c]'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full border border-white/30"
                      style={{ backgroundColor: t.preview }}
                    />
                    {t.name}
                  </span>
                  {activeId === t.id && <Check className="w-4 h-4 text-[#3ba55c]" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
