import React, { useEffect, useState } from 'react';
import { supabase, Profile, Server } from '../lib/supabase';
import { Link2, Copy, Check, Lock, Globe, UserPlus, X } from 'lucide-react';

interface Props {
  currentUser: Profile;
  activeServer: Server | null;
  onJoinedServer: (server: Server) => void;
}

export const InviteModal: React.FC<Props> = ({ currentUser, activeServer, onJoinedServer }) => {
  const [showInviteBox, setShowInviteBox] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [copied, setCopied] = useState(false);
  const [isPublic, setIsPublic] = useState(activeServer?.is_public ?? true);

  useEffect(() => {
    setIsPublic(activeServer?.is_public ?? true);
  }, [activeServer]);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash.startsWith('#/invite/')) {
      const code = hash.replace('#/invite/', '').trim();
      if (code) joinByCode(code);
    }
  }, []);

  const inviteLink = activeServer?.invite_code
    ? `${window.location.origin}${window.location.pathname}#/invite/${activeServer.invite_code}`
    : '';

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const togglePrivacy = async () => {
    if (!activeServer || activeServer.owner_id !== currentUser.id) return;
    const nextState = !isPublic;
    setIsPublic(nextState);
    await supabase.from('servers').update({ is_public: nextState }).eq('id', activeServer.id);
  };

  const joinByCode = async (rawInput: string) => {
    const cleanCode = rawInput.split('/').pop()?.trim();
    if (!cleanCode) return;

    const { data: targetServer, error } = await supabase
      .from('servers')
      .select('*')
      .eq('invite_code', cleanCode)
      .eq('is_banned', false)
      .single();

    if (error || !targetServer) {
      alert('Invalid or expired invite link!');
      return;
    }

    await supabase
      .from('server_members')
      .upsert({ server_id: targetServer.id, user_id: currentUser.id, role: 'member' });

    window.history.replaceState(null, '', window.location.pathname);
    setShowInviteBox(false);
    setJoinCode('');
    onJoinedServer(targetServer);
  };

  return (
    <>
      <button
        onClick={() => setShowInviteBox(true)}
        className="fixed top-2 right-44 z-40 flex items-center gap-1.5 bg-[#5865f2] hover:bg-[#4752c4] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <Link2 className="w-3.5 h-3.5" />
        {activeServer ? 'Invite / Join' : 'Join via Invite'}
      </button>

      {showInviteBox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setShowInviteBox(false)}
        >
          <div
            className="bg-[#313338] w-full max-w-md rounded-xl border border-[#1e1f22] p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-white flex items-center gap-2">
                <UserPlus className="w-5 h-5 text-[#5865f2]" /> Server Invites
              </h2>
              <button onClick={() => setShowInviteBox(false)} className="text-[#949ba4] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {activeServer && (
              <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#1e1f22] space-y-3">
                <div className="text-xs font-bold uppercase text-[#b5bac1]">
                  Invite Friends to {activeServer.name}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    readOnly
                    value={inviteLink}
                    className="flex-1 bg-[#1e1f22] text-white text-xs px-3 py-2 rounded border border-black/30"
                  />
                  <button
                    onClick={copyLink}
                    className="px-3 py-2 bg-[#5865f2] hover:bg-[#4752c4] text-white text-xs font-bold rounded flex items-center gap-1"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    {copied ? 'Copied' : 'Copy'}
                  </button>
                </div>

                {activeServer.owner_id === currentUser.id && (
                  <button
                    onClick={togglePrivacy}
                    className="w-full flex items-center justify-between px-3 py-2 rounded bg-[#1e1f22] text-xs font-semibold text-[#dbdee1] hover:bg-[#35373c]"
                  >
                    <span className="flex items-center gap-2">
                      {isPublic ? (
                        <>
                          <Globe className="w-4 h-4 text-[#3ba55c]" /> Public (Listed in Explore)
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4 text-amber-400" /> Private (Invite Link Only)
                        </>
                      )}
                    </span>
                    <span className="text-[#00a8fc] underline">Switch</span>
                  </button>
                )}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                joinByCode(joinCode);
              }}
              className="bg-[#2b2d31] p-4 rounded-lg border border-[#1e1f22] space-y-2"
            >
              <label className="block text-xs font-bold uppercase text-[#b5bac1]">
                Have an Invite Link or Code?
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder="Paste invite link or 8-digit code..."
                  className="flex-1 bg-[#1e1f22] text-white text-xs px-3 py-2 rounded border border-black/30 focus:outline-none focus:border-[#3ba55c]"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#3ba55c] hover:bg-[#2d7d46] text-white text-xs font-bold rounded"
                >
                  Join
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
