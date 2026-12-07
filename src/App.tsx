import { MarkdownMessage } from './components/MarkdownMessage';
import { LandingPage } from './components/LandingPage';
import { NeoBot } from './components/NeoBot';
import React, { useEffect, useState, useRef } from 'react';
import { supabase, Profile, Server, Channel, Message } from './lib/supabase';
import { AuthScreen } from './components/AuthScreen';
import { OwnerAdminPanel } from './components/OwnerAdminPanel';
import { UserProfileModal } from './components/UserProfileModal';
import { Explore } from './components/Explore';
import { DMs } from './components/dms';
import { InviteModal } from './components/InviteModal';
import { KlipyPicker } from './components/KlipyPicker';
import { NavDrawer } from './components/NavDrawer';
import { PresenceTracker } from './components/PresenceTracker';
import { ServerActionsMenu, StatusPickerButton } from './components/ChatControls';
import { censorProfanity } from './lib/filterwords';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { CraftingWiki } from './components/CraftingWiki';
import { NotificationsInbox } from './components/NotificationsInbox';
import { LinkPreviewCard } from './components/LinkPreviewCard';
import { DevPortal } from './components/DevPortal';
import { OAuth2 } from './components/OAuth2';

import {
  Hash,
  Volume2,
  Plus,
  Send,
  Shield,
  Crown,
  Flag,
  LogOut,
  Users,
  Pickaxe,
  Trash2,
  MessageSquare,
  Mic,
  Reply,
  Image as ImageIcon,
  X,
} from 'lucide-react';
const REACTION_EMOJIS = ['💎', '⚔️', '🧨', '❤️', '👍'];

export function App() {
  const [session, setSession] = useState<any>(null);
  const [showAuth, setShowAuth] = useState(false);

  const [profile, setProfile] = useState<Profile | null>(null);
  const [servers, setServers] = useState<Server[]>([]);
  const [activeServer, setActiveServer] = useState<Server | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [activeChannel, setActiveChannel] = useState<Channel | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [members, setMembers] = useState<Profile[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showImageBox, setShowImageBox] = useState(false);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [showStaffPanel, setShowStaffPanel] = useState(false);
  const [viewedProfile, setViewedProfile] = useState<Profile | null>(null);
  const [inVoiceChannel, setInVoiceChannel] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const roomChannelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  const typingTimeoutRef = useRef<any>(null);
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) loadProfile(session.user.id);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) loadProfile(session.user.id);
      else setProfile(null);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const loadProfile = async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data);
    loadServers(userId);
    loadAllUsers();
  };

  const loadServers = async (userId?: string) => {
    const uid = userId || session?.user?.id;
    if (!uid) return;

    const { data } = await supabase.from('server_members').select('servers(*)').eq('user_id', uid);

    const joined = (data || [])
      .map((row: any) => row.servers)
      .filter((s: Server | null) => s && !s.is_banned);

    setServers(joined);
    if (joined.length > 0) selectServer(joined[0]);
    else selectServer(null);
  };

  const loadAllUsers = async () => {
    const { data } = await supabase.from('profiles').select('*').order('username');
    if (data) setMembers(data);
  };
  const selectServer = async (server: Server | null) => {
    setActiveServer(server);
    setReplyingTo(null);
    if (!server) {
      const { data } = await supabase.from('channels').select('*').is('server_id', null).neq('type', 'dm');
      setChannels(data || []);
      if (data && data.length > 0) selectChannel(data[0]);
      else setActiveChannel(null);
      return;
    }

    const { data } = await supabase.from('channels').select('*').eq('server_id', server.id);
    setChannels(data || []);
    if (data && data.length > 0) selectChannel(data[0]);
    else setActiveChannel(null);
  };

  const fetchChannelMessages = async (channelId: string) => {
    const { data } = await supabase
      .from('messages')
      .select('*, profiles(*), message_reactions(*)')
      .eq('channel_id', channelId)
      .order('created_at', { ascending: true });
    setMessages((data as Message[]) || []);
  };

  const selectChannel = async (channel: Channel) => {
    if (channel.type === 'voice') {
      setInVoiceChannel(channel.name);
      return;
    }
    setActiveChannel(channel);
    setReplyingTo(null);
    setTypingUsers([]);
    await fetchChannelMessages(channel.id);
  };
  useEffect(() => {
    if (!activeChannel || !profile) return;

    const room = supabase
      .channel(`room:${activeChannel.id}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `channel_id=eq.${activeChannel.id}` },
        () => {
          fetchChannelMessages(activeChannel.id);
        }
      )
      .on('postgres_changes', { event: '*', schema: 'public', table: 'message_reactions' }, () => {
        fetchChannelMessages(activeChannel.id);
      })
      .on('broadcast', { event: 'typing' }, ({ payload }) => {
        if (payload.username === profile.username) return;
        setTypingUsers((prev) => (prev.includes(payload.username) ? prev : [...prev, payload.username]));
        setTimeout(() => {
          setTypingUsers((prev) => prev.filter((u) => u !== payload.username));
        }, 3000);
      })
      .subscribe();

    roomChannelRef.current = room;

    return () => {
      supabase.removeChannel(room);
      roomChannelRef.current = null;
    };
  }, [activeChannel, profile]);

  useEffect(() => {
    const statusSub = supabase
      .channel('public:profiles')
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles' }, () => {
        loadAllUsers();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(statusSub);
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  const handleTyping = (val: string) => {
    setNewMessage(val);
    if (!roomChannelRef.current || !profile) return;
    if (!typingTimeoutRef.current) {
      roomChannelRef.current.send({
        type: 'broadcast',
        event: 'typing',
        payload: { username: profile.username },
      });
      typingTimeoutRef.current = setTimeout(() => {
        typingTimeoutRef.current = null;
      }, 2000);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !imageUrlInput.trim()) || !activeChannel || !profile) return;

   const content = censorProfanity(newMessage.trim() || 'Shared a screenshot');

    const imgUrl = imageUrlInput.trim() || null;
    const replyId = replyingTo?.id || null;

    setNewMessage('');
    setImageUrlInput('');
    setShowImageBox(false);
    setReplyingTo(null);

    await supabase.from('messages').insert({
      channel_id: activeChannel.id,
      user_id: profile.id,
      content,
      reply_to_id: replyId,
      image_url: imgUrl,
    });
  };

  const toggleReaction = async (msg: Message, emoji: string) => {
    if (!profile) return;
    const existing = msg.message_reactions?.find((r) => r.user_id === profile.id && r.emoji === emoji);
    if (existing) {
      await supabase.from('message_reactions').delete().eq('id', existing.id);
    } else {
      await supabase.from('message_reactions').insert({
        message_id: msg.id,
        user_id: profile.id,
        emoji,
      });
    }
  };
  const handleCreateServer = async () => {
    if (!profile) return;
    const name = prompt('Enter Minecraft Server Name (e.g., Hypixel Guild, SMP Survival):');
    if (!name?.trim()) return;

    const isPublic = confirm(
      'Click OK for a PUBLIC server (shown in Explore), or Cancel for a PRIVATE server (Invite Link only).'
    );

    const { data: newSrv, error } = await supabase
      .from('servers')
      .insert({ name: name.trim(), owner_id: profile.id, is_public: isPublic })
      .select()
      .single();

    if (error || !newSrv) return alert(error?.message);

    await supabase.from('server_members').insert({
      server_id: newSrv.id,
      user_id: profile.id,
      role: 'owner',
    });

    await supabase.from('channels').insert([
      { server_id: newSrv.id, name: 'general', type: 'text' },
      { server_id: newSrv.id, name: 'server-ip-and-rules', type: 'text' },
      { server_id: newSrv.id, name: 'Minecraft Voice', type: 'voice' },
    ]);

    loadServers(profile.id);
    selectServer(newSrv);
  };

  const handleCreateChannel = async () => {
    if (!activeServer) return;
    const name = prompt('Channel name:');
    if (!name?.trim()) return;
    const isVoice = confirm('Click OK for Voice Channel, Cancel for Text Channel.');

    await supabase.from('channels').insert({
      server_id: activeServer.id,
      name: name.trim().toLowerCase().replace(/\s+/g, '-'),
      type: isVoice ? 'voice' : 'text',
    });
    selectServer(activeServer);
  };

  const handleReport = async (targetType: 'user' | 'server', targetId: string, targetName: string) => {
    if (!profile) return;
    const reason = prompt(`Why are you reporting ${targetType} "${targetName}"?`);
    if (!reason?.trim()) return;

    await supabase.from('reports').insert({
      reporter_id: profile.id,
      target_type: targetType,
      target_id: targetId,
      target_name: targetName,
      reason: reason.trim(),
    });
    alert('Report sent to Shahadah_Studios and the MineDM Moderation Team.');
  };

  const handleDeleteMessage = async (msgId: string) => {
    await supabase.from('messages').delete().eq('id', msgId);
  };

  const renderMessageContent = (text: string) => {
    return text.split(/(@[a-zA-Z0-9_]+)/g).map((part, idx) =>
      part.startsWith('@') ? (
        <span
          key={idx}
          className="bg-[#5865f2]/30 text-[#c9cdfb] font-semibold px-1 rounded hover:bg-[#5865f2] hover:text-white cursor-pointer"
        >
          {part}
        </span>
      ) : (
        <span key={idx}>{part}</span>
      )
    );
  };

  const getStatusDotClass = (st?: string) => {
    if (st === 'idle') return 'bg-[#f0b232]';
    if (st === 'dnd') return 'bg-[#f23f43]';
    if (st === 'offline') return 'bg-[#80848e]';
    return 'bg-[#23a55a]';
  };
  if (!session) {
  return showAuth ? <AuthScreen /> : <LandingPage onEnterApp={() => setShowAuth(true)} />;
}


  if (!profile) {
    return (
      <div className="h-screen w-screen bg-[#1e1f22] flex flex-col items-center justify-center text-white p-6">
        <p className="text-lg font-bold mb-2">Loading your MineDM profile...</p>
        <button
          onClick={() => loadProfile(session.user.id)}
          className="px-4 py-2 bg-[#3ba55c] rounded font-bold hover:bg-[#2d7d46]"
        >
          Retry Loading Profile
        </button>
      </div>
    );
  }

  if (profile.is_banned) {
    return (
      <div className="h-screen w-screen bg-[#1e1f22] flex flex-col items-center justify-center text-center p-6">
        <Shield className="w-16 h-16 text-[#f23f43] mb-4" />
        <h1 className="text-3xl font-bold text-white mb-2">Account Suspended from MineDM</h1>
        <p className="text-[#b5bac1] max-w-md mb-6">
          Reason: <span className="text-white font-semibold">{profile.ban_reason || 'Violation of Terms'}</span>
        </p>
        <button
          onClick={() => supabase.auth.signOut()}
          className="px-4 py-2 bg-[#4e5058] text-white rounded hover:bg-[#6d6f78]"
        >
          Sign Out
        </button>
      </div>
    );
  }

  const isGlobalStaff = ['owner', 'admin', 'moderator'].includes(profile.global_role);

  return (
    <div className="h-screen w-screen flex overflow-hidden select-none">
      {/* 1. SERVER RAIL */}
      <div className="w-[72px] bg-[#1e1f22] py-3 flex flex-col items-center gap-2 shrink-0">
        <button
          onClick={() => selectServer(null)}
          title="Global Lobby"
          className={`w-12 h-12 rounded-2xl hover:rounded-xl transition-all flex items-center justify-center ${
            !activeServer
              ? 'bg-[#3ba55c] text-white rounded-xl'
              : 'bg-[#313338] text-[#dbdee1] hover:bg-[#3ba55c] hover:text-white'
          }`}
        >
          <Pickaxe className="w-6 h-6" />
        </button>

        <div className="w-8 h-[2px] bg-[#35363c] rounded-full my-1" />

        <div className="flex-1 w-full flex flex-col items-center gap-2 overflow-y-auto">
          {servers.map((srv) => (
            <button
              key={srv.id}
              onClick={() => selectServer(srv)}
              title={srv.name}
              className={`w-12 h-12 rounded-3xl hover:rounded-xl transition-all flex items-center justify-center font-bold text-sm shrink-0 ${
                activeServer?.id === srv.id
                  ? 'bg-[#5865f2] text-white rounded-xl'
                  : 'bg-[#313338] text-[#dbdee1] hover:bg-[#5865f2] hover:text-white'
              }`}
            >
              {srv.name.slice(0, 2).toUpperCase()}
            </button>
          ))}

          <button
            onClick={handleCreateServer}
            title="Add a Minecraft Server"
            className="w-12 h-12 rounded-3xl hover:rounded-xl bg-[#313338] text-[#3ba55c] hover:bg-[#3ba55c] hover:text-white transition-all flex items-center justify-center shrink-0"
          >
            <Plus className="w-6 h-6" />
          </button>
        </div>

        {isGlobalStaff && (
          <button
            onClick={() => setShowStaffPanel(true)}
            title="MineDM Staff Control Panel"
            className="w-12 h-12 rounded-xl bg-amber-500/20 border border-amber-500 text-amber-400 hover:bg-amber-500 hover:text-black transition flex items-center justify-center mt-2 shrink-0"
          >
            <Crown className="w-6 h-6" />
          </button>
        )}
      </div>
      {/* 2. CHANNEL SIDEBAR */}
      <div className="w-60 bg-[#2b2d31] flex flex-col shrink-0">
        <div className="h-12 px-4 border-b border-[#1e1f22] flex items-center justify-between shadow-sm">
          <span className="font-bold text-white truncate">
            {activeServer ? activeServer.name : 'Global Lobby'}
          </span>
          {activeServer && (
            <div className="flex items-center gap-0.5">
              <button
                onClick={() => handleReport('server', activeServer.id, activeServer.name)}
                title="Report Server to Owner"
                className="text-[#949ba4] hover:text-[#f23f43] p-1"
              >
                <Flag className="w-4 h-4" />
              </button>
              {activeServer.owner_id === profile.id && (
                <button
                  onClick={handleCreateChannel}
                  title="Create Channel"
                  className="text-[#949ba4] hover:text-white p-1"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
              <ServerActionsMenu
                currentUser={profile}
                activeServer={activeServer}
                onServerRemoved={() => loadServers(profile.id)}
              />
            </div>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {channels.map((ch) => (
            <button
              key={ch.id}
              onClick={() => selectChannel(ch)}
              className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm font-medium ${
                activeChannel?.id === ch.id
                  ? 'bg-[#404249] text-white'
                  : 'text-[#949ba4] hover:bg-[#35373c] hover:text-[#dbdee1]'
              }`}
            >
              {ch.type === 'voice' ? <Volume2 className="w-4 h-4 shrink-0" /> : <Hash className="w-4 h-4 shrink-0" />}
              <span className="truncate">{ch.name}</span>
            </button>
          ))}
        </div>

        {inVoiceChannel && (
          <div className="bg-[#232428] px-3 py-2 border-b border-[#1e1f22] flex items-center justify-between">
            <div>
              <div className="text-xs font-bold text-[#3ba55c]">Voice Connected</div>
              <div className="text-xs text-[#949ba4] truncate">{inVoiceChannel}</div>
            </div>
            <button
              onClick={() => setInVoiceChannel(null)}
              className="text-xs bg-[#f23f43] text-white px-2 py-1 rounded"
            >
              Disconnect
            </button>
          </div>
        )}

        <div className="h-[52px] bg-[#232428] px-2 flex items-center justify-between gap-1">
          <button
            onClick={() => setViewedProfile(profile)}
            title="View Profile & Change PFP"
            className="flex items-center gap-2 overflow-hidden hover:bg-[#35373c] p-1 rounded text-left flex-1 min-w-0"
          >
            <div className="relative shrink-0">
              <img src={profile.avatar_url} alt={profile.username} className="w-8 h-8 rounded" />
              <span
                className={`w-2.5 h-2.5 rounded-full border-2 border-[#232428] absolute -bottom-0.5 -right-0.5 ${getStatusDotClass(
                  profile.status_type
                )}`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold text-white flex items-center gap-1 truncate">
                <span className="truncate">{profile.username}</span>
                {profile.global_role === 'owner' && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
              </div>
              <div className="text-[10px] text-[#949ba4] truncate">
                {profile.custom_status || profile.global_role.toUpperCase()}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-0.5 text-[#b5bac1] shrink-0">
            <StatusPickerButton
              profile={profile}
              onUpdate={(updated) => {
                setProfile(updated);
                loadAllUsers();
              }}
            />
            <button className="p-1.5 hover:bg-[#35373c] rounded">
              <Mic className="w-4 h-4" />
            </button>
            <button
              onClick={() => supabase.auth.signOut()}
              title="Log Out"
              className="p-1.5 hover:bg-[#35373c] hover:text-[#f23f43] rounded"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
      {/* 3. MAIN CHAT AREA */}
      <div className="flex-1 bg-[#313338] flex flex-col min-w-0">
        <div className="h-12 px-4 border-b border-[#1e1f22] flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-2">
            <Hash className="w-5 h-5 text-[#80848e]" />
            <span className="font-bold text-white">{activeChannel?.name || 'Select a channel'}</span>
          </div>
          {isGlobalStaff && (
            <button
              onClick={() => setShowStaffPanel(true)}
              className="text-xs bg-amber-500/20 text-amber-400 border border-amber-500/50 px-2.5 py-1 rounded font-semibold hover:bg-amber-500 hover:text-black transition"
            >
              Open Staff Panel
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 select-text">
          {messages.map((msg) => {
            const sender = msg.profiles;
            const repliedMsg = msg.reply_to_id ? messages.find((m) => m.id === msg.reply_to_id) : null;
            const isMentioned = msg.content.toLowerCase().includes(`@${profile.username.toLowerCase()}`);

            const reactionGroups = REACTION_EMOJIS.map((emoji) => {
              const list = (msg.message_reactions || []).filter((r) => r.emoji === emoji);
              return { emoji, count: list.length, reacted: list.some((r) => r.user_id === profile.id) };
            }).filter((g) => g.count > 0);

            return (
              <div
                key={msg.id}
                className={`group flex flex-col hover:bg-[#2e3035] -mx-4 px-4 py-1.5 ${
                  isMentioned ? 'bg-amber-500/10 border-l-2 border-amber-400' : ''
                }`}
              >
                {repliedMsg && (
                  <div className="flex items-center gap-1.5 text-xs text-[#949ba4] ml-12 mb-1">
                    <Reply className="w-3 h-3 rotate-180" />
                    <span className="font-semibold text-white">@{repliedMsg.profiles?.username}</span>
                    <span className="truncate max-w-xs">{repliedMsg.content}</span>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <img
                    onClick={() => sender && setViewedProfile(sender)}
                    src={sender?.avatar_url || 'https://mc-heads.net'}
                    alt="avatar"
                    className="w-10 h-10 rounded mt-0.5 cursor-pointer hover:opacity-80"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        onClick={() => sender && setViewedProfile(sender)}
                        className="font-semibold text-white hover:underline cursor-pointer"
                      >
                        {sender?.username || 'Unknown Player'}
                      </span>
                      {sender?.global_role === 'owner' && (
                        <span className="text-[10px] bg-amber-500 text-black font-extrabold px-1.5 py-0.2 rounded flex items-center gap-0.5">
                          <Crown className="w-3 h-3" /> OWNER
                        </span>
                      )}
                      {sender?.global_role === 'admin' && (
                        <span className="text-[10px] bg-red-500 text-white font-bold px-1.5 py-0.2 rounded">
                          ADMIN
                        </span>
                      )}
                      {sender?.global_role === 'moderator' && (
                        <span className="text-[10px] bg-blue-500 text-white font-bold px-1.5 py-0.2 rounded">
                          MOD
                        </span>
                      )}
                      <span className="text-xs text-[#949ba4]">
                        {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>

                    <MarkdownMessage content={msg.content} />

<LinkPreviewCard content={msg.content} />

                    {msg.image_url && (
                      <img
                        src={msg.image_url}
                        alt="Minecraft screenshot"
                        className="mt-2 max-h-64 rounded-lg border border-[#1e1f22] object-contain"
                      />
                    )}
                    {reactionGroups.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-1.5">
                        {reactionGroups.map((rg) => (
                          <button
                            key={rg.emoji}
                            onClick={() => toggleReaction(msg, rg.emoji)}
                            className={`px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 border transition ${
                              rg.reacted
                                ? 'bg-[#5865f2]/20 border-[#5865f2] text-white'
                                : 'bg-[#2b2d31] border-[#1e1f22] text-[#b5bac1] hover:border-[#4e5058]'
                            }`}
                          >
                            <span>{rg.emoji}</span>
                            <span>{rg.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="opacity-0 group-hover:opacity-100 flex items-center gap-0.5 bg-[#2b2d31] border border-[#1e1f22] rounded px-1 py-0.5">
                    {REACTION_EMOJIS.map((em) => (
                      <button
                        key={em}
                        onClick={() => toggleReaction(msg, em)}
                        title={`React with ${em}`}
                        className="p-1 hover:bg-[#35373c] rounded text-xs"
                      >
                        {em}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        setReplyingTo(msg);
                        if (sender && !newMessage.includes(`@${sender.username}`)) {
                          setNewMessage(`@${sender.username} ${newMessage}`);
                        }
                      }}
                      title="Reply"
                      className="p-1 text-[#949ba4] hover:text-white"
                    >
                      <Reply className="w-4 h-4" />
                    </button>
                    {sender && sender.id !== profile.id && (
                      <button
                        onClick={() => handleReport('user', sender.id, sender.username)}
                        title="Report User"
                        className="p-1 text-[#949ba4] hover:text-[#f23f43]"
                      >
                        <Flag className="w-4 h-4" />
                      </button>
                    )}
                    {(isGlobalStaff || msg.user_id === profile.id) && (
                      <button
                        onClick={() => handleDeleteMessage(msg.id)}
                        title="Delete Message"
                        className="p-1 text-[#949ba4] hover:text-[#f23f43]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {typingUsers.length > 0 && (
          <div className="px-4 pb-1 text-xs text-[#b5bac1] italic animate-pulse">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}

        {activeChannel && (
          <form onSubmit={handleSendMessage} className="p-4 pt-1 space-y-2">
            {replyingTo && (
              <div className="bg-[#2b2d31] px-3 py-1.5 rounded-t-lg flex items-center justify-between text-xs text-[#b5bac1]">
                <span>
                  Replying to <strong className="text-white">@{replyingTo.profiles?.username}</strong>
                </span>
                <button type="button" onClick={() => setReplyingTo(null)} className="hover:text-white">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {showImageBox && (
              <div className="bg-[#2b2d31] px-3 py-2 rounded-lg flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-[#3ba55c]" />
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="Paste Minecraft screenshot image URL (https://...)..."
                  className="flex-1 bg-transparent text-white text-xs focus:outline-none"
                />
                <button type="button" onClick={() => setShowImageBox(false)} className="text-[#949ba4]">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="bg-[#383a40] rounded-lg px-4 py-2.5 flex items-center gap-3">
              <button
                type="button"
                onClick={() => setShowImageBox(!showImageBox)}
                title="Attach Screenshot URL"
                className="text-[#b5bac1] hover:text-[#3ba55c]"
              >
                <ImageIcon className="w-5 h-5" />
              </button>
              <input
                type="text"
                placeholder={`Message #${activeChannel.name} (use @username to mention)`}
                value={newMessage}
                onChange={(e) => handleTyping(e.target.value)}
                className="flex-1 bg-transparent text-white placeholder-[#80848e] focus:outline-none text-sm"
              />
              <button type="submit" className="text-[#b5bac1] hover:text-white">
                <Send className="w-5 h-5" />
              </button>
            </div>
          </form>
        )}
      </div>
      {/* 4. MEMBERS SIDEBAR */}
      <div className="w-60 bg-[#2b2d31] p-3 hidden lg:flex flex-col border-l border-[#1e1f22] overflow-y-auto">
        <div className="text-xs font-bold uppercase text-[#949ba4] mb-2 px-2 flex items-center gap-1">
          <Users className="w-3.5 h-3.5" /> Players — {members.length}
        </div>
        <div className="space-y-1">
          {members.map((m) => (
            <div
              key={m.id}
              data-player-id={m.id}
              onClick={() => setViewedProfile(m)}
              className="flex items-center justify-between px-2 py-1.5 rounded hover:bg-[#35373c] group cursor-pointer"
            >
              <div className="flex items-center gap-2.5 truncate">
                <div className="relative shrink-0">
                  <img src={m.avatar_url} alt={m.username} className="w-8 h-8 rounded" />
                  <span
                    className={`w-2.5 h-2.5 rounded-full border-2 border-[#2b2d31] absolute -bottom-0.5 -right-0.5 ${getStatusDotClass(
                      m.status_type
                    )}`}
                  />
                </div>
                <div className="truncate">
                  <div className="text-sm font-medium text-[#dbdee1] truncate flex items-center gap-1">
                    {m.username}
                    {m.global_role === 'owner' && <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                  </div>
                  <div className="text-[10px] text-[#949ba4] truncate">
                    {m.custom_status || (m.global_role !== 'user' ? m.global_role.toUpperCase() : '')}
                  </div>
                </div>
              </div>
              {m.id !== profile.id && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleReport('user', m.id, m.username);
                  }}
                  title="Report Player"
                  className="opacity-0 group-hover:opacity-100 text-[#949ba4] hover:text-[#f23f43]"
                >
                  <Flag className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* MODALS & FLOATING HUBS */}
      {showStaffPanel && <OwnerAdminPanel currentUser={profile} onClose={() => setShowStaffPanel(false)} />}
      {viewedProfile && (
        <UserProfileModal
          targetProfile={viewedProfile}
          currentUser={profile}
          onUpdateOwnProfile={(updated) => {
            setProfile(updated);
            setViewedProfile(updated);
            loadAllUsers();
          }}
          onReportUser={(userId, username) => handleReport('user', userId, username)}
          onClose={() => setViewedProfile(null)}
        />
      )}
      <Explore
        onSelectServer={(srv) => {
          loadServers(profile.id);
          selectServer(srv);
        }}
      />
      <DMs currentUser={profile} />
      <InviteModal
        currentUser={profile}
        activeServer={activeServer}
        onJoinedServer={(srv) => {
          loadServers(profile.id);
          selectServer(srv);
        }}
      />
    <ThemeSwitcher /><CraftingWiki />
      <NeoBot username={profile.username} />
<NotificationsInbox currentUser={profile} />
<DevPortal currentUser={profile} /><OAuth2 currentUser={profile} />
<KlipyPicker currentUser={profile} activeChannel={activeChannel} />
<NavDrawer /><PresenceTracker currentUser={profile} />



    </div>
  );
}

export default App;
