import React, { useState } from 'react';
import { supabase, Profile } from '../lib/supabase';
import { censorProfanity, containsProfanity } from '../lib/filterwords';
import { X, Crown, Shield, Check, Sparkles, Image as ImageIcon, Flag, User } from 'lucide-react';

interface Props {
  targetProfile: Profile;
  currentUser: Profile;
  onUpdateOwnProfile: (updated: Profile) => void;
  onReportUser: (userId: string, username: string) => void;
  onClose: () => void;
}

export const UserProfileModal: React.FC<Props> = ({
  targetProfile,
  currentUser,
  onUpdateOwnProfile,
  onReportUser,
  onClose,
}) => {
  const isOwnProfile = targetProfile.id === currentUser.id;
  const [newUsername, setNewUsername] = useState(targetProfile.username);
  const [mcSkinName, setMcSkinName] = useState(targetProfile.username);
  const [customUrl, setCustomUrl] = useState(targetProfile.avatar_url);
  const [saving, setSaving] = useState(false);

  const previewAvatar = isOwnProfile
    ? customUrl.trim() || `https://mc-heads.net{mcSkinName.trim() || 'Steve'}/100`
    : targetProfile.avatar_url;

  const applyMcSkin = () => {
    const name = mcSkinName.trim() || 'Steve';
    setCustomUrl(`https://mc-heads.net{name}/100`);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwnProfile) return;

    const cleanName = censorProfanity(newUsername.trim().replace(/\s+/g, '_'));
    if (cleanName.length < 3 || cleanName.length > 24) {
      alert('Username must be between 3 and 24 characters.');
      return;
    }
    if (containsProfanity(cleanName)) {
      alert('Please choose an appropriate username.');
      return;
    }

    setSaving(true);

    const { data, error } = await supabase
      .from('profiles')
      .update({
        username: cleanName,
        avatar_url: previewAvatar,
      })
      .eq('id', currentUser.id)
      .select()
      .single();

    setSaving(false);
    if (error) {
      if (error.message.toLowerCase().includes('unique')) {
        alert('That username is already taken by another player!');
      } else {
        alert(error.message);
      }
      return;
    }
    if (data) {
      onUpdateOwnProfile(data);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div
        className="bg-[#232428] w-full max-w-md rounded-xl overflow-hidden border border-[#1e1f22] shadow-2xl max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Banner */}
        <div
          className={`h-24 relative z-0 shrink-0 ${
            targetProfile.global_role === 'owner'
              ? 'bg-gradient-to-r from-amber-500 via-yellow-500 to-orange-500'
              : 'bg-gradient-to-r from-[#3ba55c] to-[#5865f2]'
          }`}
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 bg-black/40 hover:bg-black/70 text-white p-1.5 rounded-full transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Avatar & Role Badge */}
        <div className="px-6 pb-6 relative z-10 overflow-y-auto">
          <div className="-mt-12 mb-3 flex items-end justify-between">
            <img
              src={previewAvatar}
              alt={targetProfile.username}
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = 'https://mc-heads.net';
              }}
              className="w-24 h-24 rounded-2xl border-4 border-[#232428] bg-[#1e1f22] object-cover object-top shadow-lg relative z-10"
            />
            <span
              className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase flex items-center gap-1.5 border ${
                targetProfile.global_role === 'owner'
                  ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                  : targetProfile.global_role === 'admin'
                  ? 'bg-red-500/20 text-red-400 border-red-500/40'
                  : targetProfile.global_role === 'moderator'
                  ? 'bg-blue-500/20 text-blue-400 border-blue-500/40'
                  : 'bg-[#2b2d31] text-[#b5bac1] border-[#1e1f22]'
              }`}
            >
              {targetProfile.global_role === 'owner' ? (
                <Crown className="w-3.5 h-3.5" />
              ) : (
                <Shield className="w-3.5 h-3.5" />
              )}
              {targetProfile.global_role}
            </span>
          </div>

          {/* Full Uncut Username */}
          <h2 className="text-xl font-bold text-white break-all">{targetProfile.username}</h2>
          <p className="text-xs text-[#949ba4] mb-4">MineDM Player ID: {targetProfile.id.slice(0, 8)}...</p>

          {/* If Viewing Another Player: Show Report Button */}
          {!isOwnProfile && (
            <div className="bg-[#2b2d31] p-4 rounded-lg border border-[#1e1f22] flex items-center justify-between">
              <div className="text-xs text-[#b5bac1]">
                Minecraft Player on <strong className="text-white">MineDM</strong>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onReportUser(targetProfile.id, targetProfile.username);
                }}
                className="px-3 py-1.5 bg-[#f23f43] hover:bg-[#da373c] text-white text-xs font-bold rounded flex items-center gap-1.5 transition"
              >
                <Flag className="w-3.5 h-3.5" /> Report Player
              </button>
            </div>
          )}

          {/* If Viewing Own Profile: Edit Username & PFP */}
          {isOwnProfile && (
            <form onSubmit={handleSave} className="space-y-4 bg-[#2b2d31] p-4 rounded-lg border border-[#1e1f22]">
              <div>
                <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">
                  Display / Minecraft Username
                </label>
                <div className="flex items-center gap-2 bg-[#1e1f22] px-3 py-2 rounded border border-black/30">
                  <User className="w-4 h-4 text-[#949ba4] shrink-0" />
                  <input
                    type="text"
                    required
                    maxLength={24}
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    placeholder="Choose your MineDM username"
                    className="w-full bg-transparent text-white text-sm focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">
                  Minecraft Skin Head (Enter Any IGN)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={mcSkinName}
                    onChange={(e) => setMcSkinName(e.target.value)}
                    placeholder="e.g. Dream, Technoblade, Notch"
                    className="flex-1 bg-[#1e1f22] text-white text-sm px-3 py-2 rounded border border-black/30 focus:outline-none focus:border-[#3ba55c]"
                  />
                  <button
                    type="button"
                    onClick={applyMcSkin}
                    className="px-3 py-2 bg-[#4e5058] hover:bg-[#6d6f78] text-white text-xs font-bold rounded flex items-center gap-1"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Load Head
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">
                  Or Custom Avatar URL
                </label>
                <div className="flex items-center gap-2 bg-[#1e1f22] px-3 py-2 rounded border border-black/30">
                  <ImageIcon className="w-4 h-4 text-[#949ba4] shrink-0" />
                  <input
                    type="url"
                    value={customUrl}
                    onChange={(e) => setCustomUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full bg-transparent text-white text-sm focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving}
                className="w-full bg-[#3ba55c] hover:bg-[#2d7d46] text-white font-bold py-2.5 rounded text-sm flex items-center justify-center gap-1.5 transition"
              >
                <Check className="w-4 h-4" />
                {saving ? 'Saving Profile...' : 'Save Profile Changes'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
