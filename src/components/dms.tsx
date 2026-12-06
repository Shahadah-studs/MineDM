import React, { useEffect, useState, useRef } from 'react';
import { supabase, Profile, Channel, Message } from '../lib/supabase';
import { censorProfanity } from '../lib/filterwords';
import { MessageCircle, Send, X, Users, Crown, Shield, Pickaxe } from 'lucide-react';

interface Props {
  currentUser: Profile;
}

export const DMs: React.FC<Props> = ({ currentUser }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [players, setPlayers] = useState<Profile[]>([]);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [dmChannel, setDmChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [dmLimit, setDmLimit] = useState(5);
  const [hasMoreDms, setHasMoreDms] = useState(false);
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncRoute = () => {
      if (window.location.pathname.endsWith('/dms') || window.location.hash === '#/dms') {
        openDMs();
      }
    };
    syncRoute();
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  const openDMs = async () => {
    setIsOpen(true);
    window.history.replaceState(null, '', '#/dms');
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .neq('id', currentUser.id)
      .order('username');
    if (data) setPlayers(data);
  };

  const closeDMs = () => {
    setIsOpen(false);
    if (window.location.hash === '#/dms') {
      window.history.replaceState(null, '', window.location.pathname);
    }
  };

  const fetchDmMessages = async (channelId: string, limitCount = dmLimit) => {
    const { data } = await supabase
      .from('messages')
      .select('*, profiles(*)')
      .eq('channel_id', channelId)
      .order('created_at', { ascending: false })
      .limit(limitCount + 1);

    if (data) {
      setHasMoreDms(data.length > limitCount);
      setMessages((data.slice(0, limitCount).reverse() as Message[]) || []);
    }
  };

  const openConversation = async (target: Profile) => {
    setSelectedUser(target);
    setMessages([]);
    setDmLimit(5);
    const [u1, u2] = [currentUser.id, target.id].sort();

    let { data: existing } = await supabase
      .from('channels')
      .select('*')
      .eq('type', 'dm')
      .eq('dm_user1', u1)
      .eq('dm_user2', u2)
      .maybeSingle();

    if (!existing) {
      const { data: created } = await supabase
        .from('channels')
        .insert({
          server_id: null,
          name: `dm-${u1.slice(0, 4)}-${u2.slice(0, 4)}`,
          type: 'dm',
          dm_user1: u1,
          dm_user2: u2,
        })
        .select()
        .single();
      existing = created;
    }

    if (existing) {
      setDmChannel(existing);
      await fetchDmMessages(existing.id, 5);
    }
  };

  useEffect(() => {
    if (!dmChannel) return;

    const sub = supabase
      .channel(`dm:${dmChannel.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages', filter: `channel_id=eq.${dmChannel.id}` },
        () => {
          fetchDmMessages(dmChannel.id, dmLimit);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sub);
    };
  }, [dmChannel, dmLimit]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !dmChannel) return;
    const text = censorProfanity(input.trim());
    setInput('');
    await supabase.from('messages').insert({
      channel_id: dmChannel.id,
      user_id: currentUser.id,
      content: text,
    });
  };

  return (
    <>
      <button
        onClick={openDMs}
        className="fixed top-2 left-1/2 translate-x-[10px] z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#5865f2] text-white px-3.5 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <MessageCircle className="w-3.5 h-3.5" /> Direct Messages (/dms)
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={closeDMs}>
          <div
            className="bg-[#313338] w-full max-w-5xl h-[82vh] rounded-xl border border-[#1e1f22] flex overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-64 bg-[#2b2d31] border-r border-[#1e1f22] flex flex-col">
              <div className="h-14 px-4 border-b border-[#1e1f22] flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-2 text-sm">
                  <Pickaxe className="w-4 h-4 text-[#3ba55c]" /> Direct Messages
                </span>
                <span className="text-[10px] bg-[#1e1f22] text-[#949ba4] px-2 py-0.5 rounded">/dms</span>
              </div>

              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                <div className="text-[11px] font-bold uppercase text-[#949ba4] px-2 py-1 flex items-center gap-1">
                  <Users className="w-3 h-3" /> Players ({players.length})
                </div>
                {players.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => openConversation(p)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition ${
                      selectedUser?.id === p.id
                        ? 'bg-[#404249] text-white'
                        : 'text-[#b5bac1] hover:bg-[#35373c]'
                    }`}
                  >
                    <img src={p.avatar_url} alt={p.username} className="w-8 h-8 rounded" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold truncate flex items-center gap-1">
                        <span className="truncate">{p.username}</span>
                        {p.global_role === 'owner' && <Crown className="w-3 h-3 text-amber-400 shrink-0" />}
                        {p.global_role === 'admin' && <Shield className="w-3 h-3 text-red-400 shrink-0" />}
                      </div>
                      <div className="text-[10px] text-[#949ba4] uppercase">{p.global_role}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1 flex flex-col bg-[#313338]">
              <div className="h-14 px-5 border-b border-[#1e1f22] flex items-center justify-between">
                {selectedUser ? (
                  <div className="flex items-center gap-2.5">
                    <img src={selectedUser.avatar_url} alt="" className="w-7 h-7 rounded" />
                    <span className="font-bold text-white">@{selectedUser.username}</span>
                  </div>
                ) : (
                  <span className="text-sm text-[#949ba4]">Select a player on the left to start a private DM</span>
                )}
                <button onClick={closeDMs} className="text-[#b5bac1] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {selectedUser && hasMoreDms && dmChannel && (
                  <div className="flex justify-center pb-1">
                    <button
                      onClick={() => {
                        const next = dmLimit + 5;
                        setDmLimit(next);
                        fetchDmMessages(dmChannel.id, next);
                      }}
                      className="px-3 py-1 bg-[#2b2d31] hover:bg-[#35373c] text-[#dbdee1] text-xs font-bold rounded-full border border-[#1e1f22]"
                    >
                      Load Older DMs (+5)
                    </button>
                  </div>
                )}

                {selectedUser &&
                  messages.map((m) => (
                    <div key={m.id} className="flex items-start gap-3">
                      <img
                        src={m.profiles?.avatar_url || 'https://mc-heads.net'}
                        alt=""
                        className="w-9 h-9 rounded mt-0.5"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white text-sm">{m.profiles?.username}</span>
                          <span className="text-[11px] text-[#949ba4]">
                            {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                        <p className="text-sm text-[#dbdee1]">{m.content}</p>
                      </div>
                    </div>
                  ))}
                <div ref={endRef} />
              </div>

              {selectedUser && (
                <form onSubmit={sendMessage} className="p-4 pt-0">
                  <div className="bg-[#383a40] rounded-lg px-4 py-2.5 flex items-center gap-3">
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={`Message @${selectedUser.username}`}
                      className="flex-1 bg-transparent text-white text-sm focus:outline-none"
                    />
                    <button type="submit" className="text-[#b5bac1] hover:text-white">
                      <Send className="w-5 h-5" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
