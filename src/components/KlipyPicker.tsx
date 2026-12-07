import React, { useEffect, useState } from 'react';
import { supabase, Profile, Channel } from '../lib/supabase';
import { Sparkles, Search, X, Loader2, AlertCircle } from 'lucide-react';

interface Props {
  currentUser: Profile;
  activeChannel: Channel | null;
}

interface GifItem {
  id: string;
  title: string;
  previewUrl: string;
  fullUrl: string;
}

const STARTER_MC_GIFS: GifItem[] = [
  {
    id: 'mc-1',
    title: 'Minecraft Creeper',
    previewUrl: 'https://tenor.com',
    fullUrl: 'https://tenor.com',
  },
  {
    id: 'mc-2',
    title: 'Minecraft Dance',
    previewUrl: 'https://tenor.com',
    fullUrl: 'https://tenor.com',
  },
  {
    id: 'mc-3',
    title: 'Minecraft Diamond',
    previewUrl: 'https://tenor.com',
    fullUrl: 'https://tenor.com',
  },
];

export const KlipyPicker: React.FC<Props> = ({ currentUser, activeChannel }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [gifs, setGifs] = useState<GifItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>('');

  const apiKey = (import.meta.env.VITE_KLIPY_API_KEY as string | undefined)?.trim();

  const findGifUrl = (obj: any): string | null => {
    if (!obj || typeof obj !== 'object') return null;
    const direct =
      obj?.file?.hd?.gif?.url ||
      obj?.file?.md?.gif?.url ||
      obj?.file?.sm?.gif?.url ||
      obj?.file?.xs?.gif?.url ||
      obj?.file?.hd?.webp?.url ||
      obj?.file?.md?.webp?.url ||
      obj?.media_formats?.gif?.url ||
      obj?.images?.original?.url ||
      obj?.gif?.url ||
      obj?.url;
    if (typeof direct === 'string' && direct.startsWith('http')) return direct;

    for (const val of Object.values(obj)) {
      if (typeof val === 'string' && val.startsWith('http') && /\.(gif|webp)(\?|$)/i.test(val)) {
        return val;
      }
      if (val && typeof val === 'object') {
        const nested = findGifUrl(val);
        if (nested) return nested;
      }
    }
    return null;
  };

  const extractGifList = (rawJson: any): GifItem[] => {
    const list =
      rawJson?.data?.data ||
      rawJson?.data?.items ||
      rawJson?.data ||
      rawJson?.results ||
      rawJson?.gifs ||
      [];
    if (!Array.isArray(list)) return [];

    return list
      .map((item: any, idx: number) => {
        const fullUrl = findGifUrl(item);
        if (!fullUrl) return null;
        const previewUrl =
          item?.file?.sm?.gif?.url ||
          item?.file?.xs?.gif?.url ||
          item?.file?.sm?.webp?.url ||
          fullUrl;
        return {
          id: String(item.id || idx),
          title: item.title || item.slug || 'KLIPY GIF',
          previewUrl,
          fullUrl,
        };
      })
      .filter(Boolean) as GifItem[];
  };

  const fetchKlipyGifs = async (searchTerm: string) => {
    setStatusMsg('');

    if (!apiKey) {
      setStatusMsg('Missing VITE_KLIPY_API_KEY in GitHub Actions build. Re-run workflow after adding secret.');
      setGifs(STARTER_MC_GIFS);
      return;
    }

    setLoading(true);
    try {
      const custId = encodeURIComponent(currentUser.id || 'minedm-user');
      const endpoint = searchTerm.trim()
        ? `https://klipy.com{apiKey}/gifs/search?q=${encodeURIComponent(
            searchTerm.trim()
          )}&customer_id=${custId}&per_page=18`
        : `https://klipy.com{apiKey}/gifs/trending?customer_id=${custId}&per_page=18`;

      let res: Response;
      try {
        res = await fetch(endpoint);
      } catch {
        res = await fetch(`https://corsproxy.io{encodeURIComponent(endpoint)}`);
      }

      const json = await res.json();

      if (!res.ok) {
        setStatusMsg(`KLIPY API error (${res.status}): ${json?.message || json?.error || 'Check API key'}`);
        setGifs(STARTER_MC_GIFS);
        return;
      }

      const parsed = extractGifList(json);
      if (parsed.length > 0) {
        setGifs(parsed);
      } else {
        setStatusMsg('KLIPY returned 0 parsable GIFs for this query.');
        setGifs(STARTER_MC_GIFS);
      }
    } catch (err: any) {
      setStatusMsg(`Network/CORS error calling KLIPY: ${err?.message || 'Failed to fetch'}`);
      setGifs(STARTER_MC_GIFS);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      fetchKlipyGifs(query);
    }
  }, [open]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchKlipyGifs(query);
  };

  const sendGif = async (gif: GifItem) => {
    if (!activeChannel) {
      alert('Select a text channel first!');
      return;
    }

    setOpen(false);
    await supabase.from('messages').insert({
      channel_id: activeChannel.id,
      user_id: currentUser.id,
      content: gif.title || 'GIF',
      image_url: gif.fullUrl,
    });
  };

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Send a KLIPY GIF"
        className="fixed bottom-20 left-20 z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#5865f2] text-white px-3 py-1.5 rounded-full text-xs font-extrabold shadow-xl transition"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-400" /> GIFs
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#2b2d31] w-full max-w-lg h-[72vh] rounded-xl border border-[#1e1f22] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="h-12 px-4 bg-[#1e1f22] border-b border-[#35373c] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-extrabold text-sm">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>KLIPY GIFs</span>
              </div>
              <button onClick={() => setOpen(false)} className="text-[#949ba4] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {statusMsg && (
              <div className="px-3 py-2 bg-amber-500/20 border-b border-amber-500/40 text-amber-300 text-[11px] flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{statusMsg}</span>
              </div>
            )}

            <form onSubmit={handleSearch} className="p-3 bg-[#2b2d31] border-b border-[#1e1f22] flex gap-2">
              <div className="flex-1 flex items-center gap-2 bg-[#1e1f22] px-3 py-2 rounded-lg">
                <Search className="w-4 h-4 text-[#949ba4]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search KLIPY GIFs (e.g. Minecraft, Creeper, GG)..."
                  className="w-full bg-transparent text-white text-xs focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-[#5865f2] hover:bg-[#4752c4] text-white text-xs font-bold rounded-lg"
              >
                Search
              </button>
            </form>

            <div className="px-3 py-2 flex gap-1.5 overflow-x-auto border-b border-[#1e1f22] shrink-0">
              {['Minecraft', 'Creeper', 'GG', 'Victory', 'Meme', 'Dance'].map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    setQuery(tag);
                    fetchKlipyGifs(tag);
                  }}
                  className="px-2.5 py-1 rounded-full bg-[#1e1f22] hover:bg-[#3ba55c] text-[#dbdee1] hover:text-white text-[11px] font-bold shrink-0 transition"
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-3">
              {loading ? (
                <div className="h-full flex items-center justify-center text-[#949ba4] gap-2 text-xs">
                  <Loader2 className="w-5 h-5 animate-spin text-[#5865f2]" /> Loading KLIPY GIFs...
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {gifs.map((gif) => (
                    <button
                      key={gif.id}
                      type="button"
                      onClick={() => sendGif(gif)}
                      title={gif.title}
                      className="group relative aspect-square bg-[#1e1f22] rounded-lg overflow-hidden border border-transparent hover:border-[#3ba55c] transition"
                    >
                      <img
                        src={gif.previewUrl}
                        alt={gif.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="px-4 py-1.5 bg-[#1e1f22] text-[10px] text-[#949ba4] flex justify-between items-center">
              <span>Powered by KLIPY</span>
              <span>MineDM &bull; DB</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
