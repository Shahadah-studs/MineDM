import React, { useState } from 'react';
import { supabase, Profile, Server, StatusType } from '../lib/supabase';
import { LogOut, Trash2, Smile, Check, X } from 'lucide-react';

interface ServerActionsProps {
  currentUser: Profile;
  activeServer: Server;
  onServerRemoved: () => void;
}

export const ServerActionsMenu: React.FC<ServerActionsProps> = ({
  currentUser,
  activeServer,
  onServerRemoved,
}) => {
  const isOwner = activeServer.owner_id === currentUser.id;
  const isGlobalStaff = ['owner', 'admin'].includes(currentUser.global_role);

  const handleLeaveServer = async () => {
    if (!confirm(`Leave "${activeServer.name}"? You will need an invite link to rejoin if it is private.`)) {
      return;
    }
    await supabase
      .from('server_members')
      .delete()
      .eq('server_id', activeServer.id)
      .eq('user_id', currentUser.id);
    onServerRemoved();
  };

  const handleDeleteServer = async () => {
    const typed = prompt(`Type "${activeServer.name}" to permanently DELETE this server:`);
    if (typed !== activeServer.name) return;

    const { error } = await supabase.from('servers').delete().eq('id', activeServer.id);
    if (error) {
      alert(error.message);
      return;
    }
    onServerRemoved();
  };

  return (
    <div className="flex items-center gap-1">
      {!isOwner && (
        <button
          onClick={handleLeaveServer}
          title="Leave Server"
          className="text-[#949ba4] hover:text-[#f23f43] p-1 transition"
        >
          <LogOut className="w-4 h-4" />
        </button>
      )}
      {(isOwner || isGlobalStaff) && (
        <button
          onClick={handleDeleteServer}
          title="Delete Server Permanently"
          className="text-[#949ba4] hover:text-[#f23f43] p-1 transition"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

interface StatusPickerProps {
  profile: Profile;
  onUpdate: (updated: Profile) => void;
}

export const StatusPickerButton: React.FC<StatusPickerProps> = ({ profile, onUpdate }) => {
  const [open, setOpen] = useState(false);
  const [statusType, setStatusType] = useState<StatusType>(profile.status_type || 'online');
  const [customStatus, setCustomStatus] = useState(profile.custom_status || '');

  const saveStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    const { data } = await supabase
      .from('profiles')
      .update({ status_type: statusType, custom_status: customStatus.trim() })
      .eq('id', profile.id)
      .select()
      .single();

    if (data) onUpdate(data);
    setOpen(false);
  };

  const dotColor =
    (profile.status_type || 'online') === 'online'
      ? 'bg-[#23a55a]'
      : profile.status_type === 'idle'
      ? 'bg-[#f0b232]'
      : profile.status_type === 'dnd'
      ? 'bg-[#f23f43]'
      : 'bg-[#80848e]';

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        title="Set Online & Custom Minecraft Status"
        className="p-1.5 hover:bg-[#35373c] rounded relative"
      >
        <Smile className="w-4 h-4" />
        <span className={`w-2 h-2 rounded-full ${dotColor} absolute bottom-1 right-1`} />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <form
            onSubmit={saveStatus}
            onClick={(e) => e.stopPropagation()}
            className="bg-[#2b2d31] w-full max-w-sm rounded-xl border border-[#1e1f22] p-5 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-white font-bold text-sm uppercase">Set Player Status</h3>
              <button type="button" onClick={() => setOpen(false)} className="text-[#949ba4] hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {(['online', 'idle', 'dnd', 'offline'] as StatusType[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusType(st)}
                  className={`px-3 py-2 rounded text-xs font-bold uppercase flex items-center gap-2 border ${
                    statusType === st
                      ? 'bg-[#404249] border-[#3ba55c] text-white'
                      : 'bg-[#1e1f22] border-transparent text-[#b5bac1]'
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      st === 'online'
                        ? 'bg-[#23a55a]'
                        : st === 'idle'
                        ? 'bg-[#f0b232]'
                        : st === 'dnd'
                        ? 'bg-[#f23f43]'
                        : 'bg-[#80848e]'
                    }`}
                  />
                  {st === 'dnd' ? 'Do Not Disturb' : st}
                </button>
              ))}
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#b5bac1] mb-1">
                Custom Minecraft Activity
              </label>
              <input
                type="text"
                maxLength={50}
                value={customStatus}
                onChange={(e) => setCustomStatus(e.target.value)}
                placeholder="e.g. Mining Diamonds on Hypixel"
                className="w-full bg-[#1e1f22] text-white text-sm px-3 py-2 rounded border border-black/30 focus:outline-none focus:border-[#3ba55c]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#3ba55c] hover:bg-[#2d7d46] text-white font-bold py-2 rounded text-xs flex items-center justify-center gap-1"
            >
              <Check className="w-4 h-4" /> Save Status
            </button>
          </form>
        </div>
      )}
    </>
  );
};
