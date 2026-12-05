import React, { useEffect, useState } from 'react';
import { supabase, Profile, Server } from '../lib/supabase';
import { Compass, Search, X, ArrowRight } from 'lucide-react';

interface Props {
  onSelectServer: (server: Server) => void;
}

export const Explore: React.FC<Props> = ({ onSelectServer }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [servers, setServers] = useState<(Server & { owner?: Profile })[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const syncRoute = () => {
      if (window.location.hash === '#/explore') openExplore();
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  const openExplore = async () => {
    setIsOpen(true);
    window.history.replaceState(null, '', '#/explore');
    const { data } = await supabase
      .from('servers')
      .select('*, owner:profiles!servers_owner_id_fkey(*)')
      .eq('is_banned', false)
      .eq('is_public', true)
      .order('created_at', { ascending: false });
    if (data) setServers(data as any);
  };

  const closeExplore = () => {
    setIsOpen(false);
    if (window.location.hash === '#/explore') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const handleJoinPublicServer = async (srv: Server) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from('server_members')
        .upsert({ server_id: srv.id, user_id: user.id, role: 'member' });
    }
    onSelectServer(srv);
    closeExplore();
  };

  const filtered = servers.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <button
        onClick={openExplore}
        className="fixed top-2 left-1/2 -translate-x-[170px] z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#3ba55c] text-white px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <Compass className="w-3.5 h-3.5" /> Explore Servers
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={closeExplore}>
          <div
            className="bg-[#313338] w-full max-w-4xl h-[80vh] rounded-xl border border-[#1e1f22] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6 bg-gradient-to-r from-[#3ba55c] to-[#2d7d46] flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-2">
                  <Compass className="w-7 h-7" /> Explore MineDM Servers
                </h2>
                <p className="text-white/90 text-sm">Browse and join all public Minecraft servers on MineDM</p>
              </div>
              <button onClick={closeExplore} className="bg-black/30 hover:bg-black/50 text-white p-2 rounded-full">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-[#2b2d31] border-b border-[#1e1f22]">
              <div className="flex items-center gap-2 bg-[#1e1f22] px-3 py-2 rounded-lg">
                <Search className="w-4 h-4 text-[#949ba4]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search public Minecraft servers..."
                  className="w-full bg-transparent text-white text-sm focus:outline-none"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.length === 0 ? (
                <div className="col-span-full text-center text-[#949ba4] py-12">
                  No public servers found. Create one or join a private server using an invite link!
                </div>
              ) : (
                filtered.map((srv) => (
                  <div
                    key={srv.id}
                    className="bg-[#2b2d31] border border-[#1e1f22] rounded-xl p-4 flex flex-col justify-between hover:border-[#3ba55c] transition"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-12 h-12 rounded-xl bg-[#5865f2] text-white font-extrabold flex items-center justify-center text-lg shrink-0">
                        {srv.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-white truncate">{srv.name}</h3>
                        <p className="text-xs text-[#949ba4] truncate">
                          Owner: {srv.owner?.username || 'Player'}
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => handleJoinPublicServer(srv)}
                      className="w-full mt-2 bg-[#3ba55c] hover:bg-[#2d7d46] text-white text-xs font-bold py-2 rounded-lg flex items-center justify-center gap-1.5 transition"
                    >
                      Join Server <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
