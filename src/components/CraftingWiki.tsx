import React, { useState } from 'react';
import { Hammer, Search, X, FlaskConical } from 'lucide-react';

interface Recipe {
  name: string;
  category: 'Tools & Combat' | 'Redstone & Utility' | 'Brewing';
  grid: string[]; // 9 slots for 3x3 crafting grid
  result: string;
  notes: string;
}

const RECIPES: Recipe[] = [
  {
    name: 'Diamond Pickaxe',
    category: 'Tools & Combat',
    grid: ['💎', '💎', '💎', '', '🪵', '', '', '🪵', ''],
    result: '⛏️ Diamond Pickaxe',
    notes: '3 Diamonds across the top + 2 Sticks down the center.',
  },
  {
    name: 'Enchanting Table',
    category: 'Tools & Combat',
    grid: ['', '📖', '', '💎', '🟪', '💎', '🟪', '🟪', '🟪'],
    result: '✨ Enchanting Table',
    notes: '1 Book top-center, 2 Diamonds middle sides, 4 Obsidian base.',
  },
  {
    name: 'Beacon',
    category: 'Redstone & Utility',
    grid: ['🪟', '🪟', '🪟', '🪟', '⭐', '🪟', '🟪', '🟪', '🟪'],
    result: '🔦 Beacon',
    notes: '5 Glass, 1 Nether Star center, 3 Obsidian across bottom.',
  },
  {
    name: 'Piston',
    category: 'Redstone & Utility',
    grid: ['🪵', '🪵', '🪵', '🪨', '⬜', '🪨', '🪨', '🔴', '🪨'],
    result: '⚙️ Piston',
    notes: '3 Planks top, 4 Cobblestone, 1 Iron Ingot center, 1 Redstone bottom.',
  },
  {
    name: 'Hopper',
    category: 'Redstone & Utility',
    grid: ['⬜', '', '⬜', '⬜', '📦', '⬜', '', '⬜', ''],
    result: '📥 Hopper',
    notes: '5 Iron Ingots in a V-shape around 1 Chest.',
  },
  {
    name: 'End Crystal',
    category: 'Tools & Combat',
    grid: ['🪟', '🪟', '🪟', '🪟', '👁️', '🪟', '🪟', '💧', '🪟'],
    result: '🔮 End Crystal',
    notes: '7 Glass, 1 Eye of Ender center, 1 Ghast Tear bottom-center.',
  },
];

const POTIONS = [
  { name: 'Potion of Healing II', base: 'Awkward Potion', ingredient: 'Glistering Melon + Glowstone Dust' },
  { name: 'Potion of Swiftness II', base: 'Awkward Potion', ingredient: 'Sugar + Glowstone Dust' },
  { name: 'Potion of Strength II', base: 'Awkward Potion', ingredient: 'Blaze Powder + Glowstone Dust' },
  { name: 'Potion of Fire Resistance', base: 'Awkward Potion', ingredient: 'Magma Cream (+ Redstone for 8:00)' },
  { name: 'Potion of Invisibility', base: 'Night Vision Potion', ingredient: 'Fermented Spider Eye (+ Redstone)' },
  { name: 'Potion of Slow Falling', base: 'Awkward Potion', ingredient: 'Phantom Membrane (+ Redstone for 4:00)' },
];

export const CraftingWiki: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'crafting' | 'brewing'>('crafting');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<Recipe>(RECIPES[0]);

  const filteredRecipes = RECIPES.filter((r) =>
    r.name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Minecraft Crafting & Brewing Guide"
        className="fixed bottom-4 right-28 z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#3ba55c] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <Hammer className="w-3.5 h-3.5" /> Crafting Guide
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#313338] w-full max-w-2xl rounded-xl border border-[#1e1f22] overflow-hidden shadow-2xl flex flex-col max-h-[82vh]"
          >
            <div className="h-14 px-5 bg-[#2b2d31] border-b border-[#1e1f22] flex items-center justify-between">
              <div className="flex items-center gap-2 font-extrabold text-white">
                <Hammer className="w-5 h-5 text-[#3ba55c]" />
                <span>Minecraft Crafting & Potion Guide</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-[#949ba4] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex gap-2 p-3 bg-[#2b2d31] border-b border-[#1e1f22]">
              <button
                onClick={() => setTab('crafting')}
                className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 ${
                  tab === 'crafting' ? 'bg-[#3ba55c] text-white' : 'bg-[#1e1f22] text-[#b5bac1]'
                }`}
              >
                <Hammer className="w-3.5 h-3.5" /> 3x3 Crafting Recipes
              </button>
              <button
                onClick={() => setTab('brewing')}
                className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1.5 ${
                  tab === 'brewing' ? 'bg-purple-600 text-white' : 'bg-[#1e1f22] text-[#b5bac1]'
                }`}
              >
                <FlaskConical className="w-3.5 h-3.5" /> Potion Brewing Chart
              </button>
            </div>

            {tab === 'crafting' ? (
              <div className="p-5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 bg-[#1e1f22] px-3 py-2 rounded-lg">
                    <Search className="w-4 h-4 text-[#949ba4]" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search recipes..."
                      className="w-full bg-transparent text-white text-xs focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5 max-h-60 overflow-y-auto">
                    {filteredRecipes.map((rec) => (
                      <button
                        key={rec.name}
                        onClick={() => setSelected(rec)}
                        className={`w-full text-left px-3 py-2 rounded-lg text-xs font-bold flex items-center justify-between ${
                          selected.name === rec.name
                            ? 'bg-[#5865f2] text-white'
                            : 'bg-[#2b2d31] text-[#dbdee1] hover:bg-[#35373c]'
                        }`}
                      >
                        <span>{rec.result}</span>
                        <span className="text-[10px] opacity-75">{rec.category}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 3x3 Visual Crafting Table */}
                <div className="bg-[#2b2d31] p-4 rounded-xl border border-[#1e1f22] flex flex-col items-center justify-center">
                  <div className="text-sm font-extrabold text-white mb-3">{selected.result}</div>
                  <div className="grid grid-cols-3 gap-1.5 bg-[#1e1f22] p-2.5 rounded-lg border border-black/40 mb-3">
                    {selected.grid.map((slot, idx) => (
                      <div
                        key={idx}
                        className="w-12 h-12 bg-[#313338] border border-[#4e5058]/40 rounded flex items-center justify-center text-2xl"
                      >
                        {slot}
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-[#b5bac1] text-center">{selected.notes}</p>
                </div>
              </div>
            ) : (
              <div className="p-5 overflow-y-auto space-y-2">
                {POTIONS.map((p) => (
                  <div
                    key={p.name}
                    className="bg-[#2b2d31] p-3 rounded-lg border border-[#1e1f22] flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                  >
                    <span className="font-bold text-purple-300 text-sm">🧪 {p.name}</span>
                    <span className="text-xs text-[#b5bac1]">
                      {p.base} + <strong className="text-white">{p.ingredient}</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
