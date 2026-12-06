import React, { useEffect, useRef, useState } from 'react';
import { Send, X, Sparkles, Trash2 } from 'lucide-react';

interface NeoMessage {
  id: string;
  sender: 'user' | 'neo';
  text: string;
  time: string;
}

interface Props {
  username: string;
}

const INITIAL_MESSAGES: NeoMessage[] = [
  {
    id: 'welcome',
    sender: 'neo',
    text: "Hey crafter! 👋 I'm Neo, your private MineDM bot. Nobody else can see this chat! Try typing /help, /nether 800 -400, /roll, /tip, or just talk to me!",
    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  },
];

const MC_TIPS = [
  'Mining at Y = -59 gives you the highest chance of finding Diamonds in modern Minecraft!',
  'Always carry a Water Bucket in your hotbar to clutch MLG falls or turn lava into obsidian.',
  'Place a bed near the End Portal frame in the Stronghold before jumping in!',
  'Use F3 + G in Java Edition to toggle chunk borders when building redstone farms.',
  'Golden Carrots are one of the best saturation foods for long Nether trips.',
];

export const NeoBot: React.FC<Props> = ({ username }) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<NeoMessage[]>(() => {
    try {
      const saved = localStorage.getItem(`minedm_neo_chat_${username}`);
      return saved ? JSON.parse(saved) : INITIAL_MESSAGES;
    } catch {
      return INITIAL_MESSAGES;
    }
  });

  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem(`minedm_neo_chat_${username}`, JSON.stringify(messages));
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, username, open]);

  const generateNeoReply = (raw: string): string => {
    const cmd = raw.trim().toLowerCase();

    if (cmd === '/help' || cmd === 'help') {
      return [
        '🤖 **Neo Private Commands:**',
        '• `/nether X Z` — Convert Overworld coords to Nether coords',
        '• `/overworld X Z` — Convert Nether coords to Overworld coords',
        '• `/roll` — Roll a 1–100 lucky dice',
        '• `/tip` — Get a pro Minecraft survival tip',
        '• `/owner` — Check MineDM Owner info',
        '• Or just chat with me normally!',
      ].join('\n');
    }

    if (cmd.startsWith('/nether')) {
      const parts = raw.trim().split(/\s+/);
      const x = Number(parts[1]);
      const z = Number(parts[2]);
      if (isNaN(x) || isNaN(z)) {
        return 'Usage: `/nether 800 -400` (enter your Overworld X and Z coordinates).';
      }
      return `🔥 Overworld (${x}, ${z}) = **Nether (${Math.floor(x / 8)}, ${Math.floor(z / 8)})**!`;
    }

    if (cmd.startsWith('/overworld')) {
      const parts = raw.trim().split(/\s+/);
      const x = Number(parts[1]);
      const z = Number(parts[2]);
      if (isNaN(x) || isNaN(z)) {
        return 'Usage: `/overworld 100 -50` (enter your Nether X and Z coordinates).';
      }
      return `🌍 Nether (${x}, ${z}) = **Overworld (${x * 8}, ${z * 8})**!`;
    }

    if (cmd === '/roll' || cmd.includes('roll')) {
      const num = Math.floor(Math.random() * 100) + 1;
      return `🎲 ${username} rolled **${num}** out of 100!`;
    }

    if (cmd === '/tip' || cmd.includes('tip')) {
      const pick = MC_TIPS[Math.floor(Math.random() * MC_TIPS.length)];
      return `⛏️ **Pro Tip:** ${pick}`;
    }

    if (cmd === '/owner' || cmd.includes('shahadah')) {
      return '👑 MineDM was created and is owned by **Shahadah_Studios** (Shahadah Studios Elite)!';
    }

    if (cmd.includes('hello') || cmd.includes('hi') || cmd.includes('hey') || cmd.includes('yo')) {
      return `Hey ${username}! Ready to mine some diamonds or hang out on MineDM today? Type /help to see what I can do!`;
    }

    if (cmd.includes('creeper')) {
      return '💥 Aww man! Watch your back and keep a shield ready!';
    }

    return `Beep boop! I heard "${raw}". Remember, this chat is 100% private between you and me. Type /help for Minecraft commands!`;
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: NeoMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: input.trim(),
      time: now,
    };

    const replyMsg: NeoMessage = {
      id: (Date.now() + 1).toString(),
      sender: 'neo',
      text: generateNeoReply(input),
      time: now,
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput('');
  };

  const clearHistory = () => {
    setMessages(INITIAL_MESSAGES);
    localStorage.removeItem(`minedm_neo_chat_${username}`);
  };

  return (
    <>
      {/* FLOATING NEO BOT BUTTON */}
      <button
        onClick={() => setOpen(!open)}
        title="Chat Privately with Neo Bot"
        className="fixed bottom-16 right-4 z-40 flex items-center gap-2 bg-[#2b2d31] hover:bg-[#3ba55c] border-2 border-[#3ba55c] text-white px-3 py-1.5 rounded-full text-xs font-extrabold shadow-xl transition"
      >
        <img src="./neo-bot.svg" alt="Neo" className="w-5 h-5 pixel-art" />
        <span>Ask Neo</span>
      </button>

      {/* PRIVATE NEO CHAT WINDOW (LOCAL ONLY — NEVER SENT TO SERVER) */}
      {open && (
        <div className="fixed bottom-28 right-4 z-50 w-80 sm:w-96 h-[440px] bg-[#2b2d31] border-2 border-[#3ba55c]/70 rounded-xl shadow-2xl flex flex-col overflow-hidden">
          {/* Header */}
          <div className="h-12 px-4 bg-[#1e1f22] border-b border-[#35373c] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <img src="./neo-bot.svg" alt="Neo" className="w-7 h-7 pixel-art" />
              <div>
                <div className="text-xs font-extrabold text-white flex items-center gap-1.5">
                  <span>Neo</span>
                  <span className="text-[9px] bg-[#5865f2] text-white px-1.5 py-0.2 rounded">BOT</span>
                </div>
                <div className="text-[10px] text-[#4ade80] flex items-center gap-1">
                  <Sparkles className="w-2.5 h-2.5" /> Private Local Chat (Only You)
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={clearHistory}
                title="Clear Private Chat"
                className="p-1.5 text-[#949ba4] hover:text-[#f23f43] rounded"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setOpen(false)}
                className="p-1.5 text-[#949ba4] hover:text-white rounded"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 select-text bg-[#313338]">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-line ${
                    m.sender === 'user'
                      ? 'bg-[#5865f2] text-white'
                      : 'bg-[#2b2d31] border border-[#1e1f22] text-[#dbdee1]'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[9px] text-[#949ba4] mt-0.5 px-1">
                  {m.sender === 'neo' ? 'Neo • ' : 'You • '}
                  {m.time}
                </span>
              </div>
            ))}
            <div ref={endRef} />
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="p-2.5 bg-[#232428] border-t border-[#1e1f22] flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Message Neo privately (/help)..."
              className="flex-1 bg-[#1e1f22] text-white text-xs px-3 py-2 rounded-lg focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-2 bg-[#3ba55c] hover:bg-[#2d7d46] text-white rounded-lg transition"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
