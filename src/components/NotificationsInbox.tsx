import React, { useEffect, useState } from 'react';
import { supabase, Profile } from '../lib/supabase';
import { Bell, AtSign, Reply, MessageCircle, X, CheckCheck } from 'lucide-react';

interface NotifItem {
  id: string;
  type: 'mention' | 'reply' | 'dm';
  senderName: string;
  senderAvatar: string;
  content: string;
  channelName: string;
  createdAt: string;
  unread: boolean;
}

interface Props {
  currentUser: Profile;
}

export const NotificationsInbox: React.FC<Props> = ({ currentUser }) => {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotifItem[]>([]);

  const playXpChime = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.25);
    } catch {
      // Ignore if audio blocked before user interaction
    }
  };

  // Load recent mentions, replies, and DMs (lightweight limit of 10 for low egress)
  const loadRecentNotifications = async () => {
    const [dmChannelsRes, recentMsgsRes] = await Promise.all([
      supabase
        .from('channels')
        .select('id')
        .eq('type', 'dm')
        .or(`dm_user1.eq.${currentUser.id},dm_user2.eq.${currentUser.id}`),
      supabase
        .from('messages')
        .select('id, content, created_at, user_id, reply_to_id, channel_id, profiles(username, avatar_url), channels(name, type)')
        .neq('user_id', currentUser.id)
        .order('created_at', { ascending: false })
        .limit(15),
    ]);

    const myDmIds = new Set((dmChannelsRes.data || []).map((c: any) => c.id));
    const collected: NotifItem[] = [];

    for (const m of (recentMsgsRes.data || []) as any[]) {
      const isDm = myDmIds.has(m.channel_id);
      const isMention = m.content?.toLowerCase().includes(`@${currentUser.username.toLowerCase()}`);

      let isReplyToMe = false;
      if (m.reply_to_id && !isDm && !isMention) {
        const { data: parent } = await supabase
          .from('messages')
          .select('user_id')
          .eq('id', m.reply_to_id)
          .maybeSingle();
        if (parent?.user_id === currentUser.id) isReplyToMe = true;
      }

      if (isDm || isMention || isReplyToMe) {
        collected.push({
          id: m.id,
          type: isDm ? 'dm' : isReplyToMe ? 'reply' : 'mention',
          senderName: m.profiles?.username || 'Player',
          senderAvatar: m.profiles?.avatar_url || 'https://mc-heads.net',
          content: m.content,
          channelName: isDm ? 'Direct Message' : `#${m.channels?.name || 'channel'}`,
          createdAt: m.created_at,
          unread: false,
        });
      }
    }

    setItems(collected.slice(0, 10));
  };

  useEffect(() => {
    loadRecentNotifications();

    const sub = supabase
      .channel(`notifs:${currentUser.id}`)
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'messages' },
        async (payload) => {
          const msg = payload.new as any;
          if (msg.user_id === currentUser.id) return;

          const [{ data: sender }, { data: ch }, { data: parent }] = await Promise.all([
            supabase.from('profiles').select('username, avatar_url').eq('id', msg.user_id).single(),
            supabase.from('channels').select('name, type, dm_user1, dm_user2').eq('id', msg.channel_id).single(),
            msg.reply_to_id
              ? supabase.from('messages').select('user_id').eq('id', msg.reply_to_id).maybeSingle()
              : Promise.resolve({ data: null }),
          ]);

          const isDm =
            ch?.type === 'dm' && (ch.dm_user1 === currentUser.id || ch.dm_user2 === currentUser.id);
          const isMention = msg.content?.toLowerCase().includes(`@${currentUser.username.toLowerCase()}`);
          const isReply = parent?.user_id === currentUser.id;

          if (isDm || isMention || isReply) {
            playXpChime();
            const newItem: NotifItem = {
              id: msg.id,
              type: isDm ? 'dm' : isReply ? 'reply' : 'mention',
              senderName: sender?.username || 'Player',
              senderAvatar: sender?.avatar_url || 'https://mc-heads.net',
              content: msg.content,
              channelName: isDm ? 'Direct Message' : `#${ch?.name || 'channel'}`,
              createdAt: msg.created_at,
              unread: true,
            };
            setItems((prev) => [newItem, ...prev.slice(0, 14)]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(sub);
    };
  }, [currentUser.id]);

  const unreadCount = items.filter((i) => i.unread).length;

  const markAllRead = () => {
    setItems((prev) => prev.map((i) => ({ ...i, unread: false })));
  };

  return (
    <>
      {/* FLOATING INBOX BELL BUTTON */}
      <button
        onClick={() => {
          setOpen(true);
          markAllRead();
        }}
        title="Notifications Inbox (Mentions, Replies & DMs)"
        className="fixed top-2 right-12 z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#5865f2] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <Bell className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Inbox</span>
        {unreadCount > 0 && (
          <span className="bg-[#f23f43] text-white text-[10px] font-extrabold px-1.5 py-0.2 rounded-full">
            {unreadCount}
          </span>
        )}
      </button>

      {/* INBOX MODAL */}
      {open && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#313338] w-full max-w-lg max-h-[78vh] rounded-xl border border-[#1e1f22] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="h-14 px-5 bg-[#2b2d31] border-b border-[#1e1f22] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-extrabold">
                <Bell className="w-5 h-5 text-amber-400" />
                <span>MineDM Inbox</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={markAllRead}
                  className="text-xs text-[#00a8fc] hover:underline flex items-center gap-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark Read
                </button>
                <button onClick={() => setOpen(false)} className="text-[#949ba4] hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {items.length === 0 ? (
                <div className="text-center text-[#949ba4] py-12 text-sm">
                  No mentions, replies, or DMs yet!
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#2b2d31] border border-[#1e1f22] p-3 rounded-lg flex items-start gap-3"
                  >
                    <img src={item.senderAvatar} alt="" className="w-9 h-9 rounded mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 truncate">
                          {item.type === 'mention' && <AtSign className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                          {item.type === 'reply' && <Reply className="w-3.5 h-3.5 text-[#3ba55c] shrink-0" />}
                          {item.type === 'dm' && <MessageCircle className="w-3.5 h-3.5 text-[#5865f2] shrink-0" />}
                          <span className="font-bold text-white text-xs truncate">{item.senderName}</span>
                          <span className="text-[10px] bg-[#1e1f22] text-[#b5bac1] px-1.5 py-0.5 rounded">
                            {item.channelName}
                          </span>
                        </div>
                        <span className="text-[10px] text-[#949ba4] shrink-0">
                          {new Date(item.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-xs text-[#dbdee1] mt-1 break-words">{item.content}</p>
                    </div>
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
