import React, { useEffect, useState } from 'react';
import { supabase, Profile, Server, Report, GlobalRole } from '../lib/supabase';
import {
  Crown,
  Ban,
  CheckCircle,
  Users,
  Server as ServerIcon,
  Flag,
  X,
  UserPlus,
  Unlock,
} from 'lucide-react';

interface Props {
  currentUser: Profile;
  onClose: () => void;
}

export const OwnerAdminPanel: React.FC<Props> = ({ currentUser, onClose }) => {
  const [activeTab, setActiveTab] = useState<'reports' | 'users' | 'servers' | 'staff'>('reports');
  const [reports, setReports] = useState<Report[]>([]);
  const [users, setUsers] = useState<Profile[]>([]);
  const [servers, setServers] = useState<Server[]>([]);

  const isOwner = currentUser.global_role === 'owner';

  const fetchData = async () => {
    const [repRes, usrRes, srvRes] = await Promise.all([
      supabase.from('reports').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('username'),
      supabase.from('servers').select('*').order('created_at', { ascending: false }),
    ]);
    if (repRes.data) setReports(repRes.data);
    if (usrRes.data) setUsers(usrRes.data);
    if (srvRes.data) setServers(srvRes.data);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const toggleUserBan = async (user: Profile) => {
    if (user.global_role === 'owner') return alert('Cannot ban the Owner!');
    const reason = user.is_banned
      ? null
      : prompt(`Enter ban reason for ${user.username}:`) || 'Violated MineDM TOS';
    if (!user.is_banned && !reason) return;

    await supabase
      .from('profiles')
      .update({ is_banned: !user.is_banned, ban_reason: reason })
      .eq('id', user.id);
    fetchData();
  };

  const toggleServerBan = async (server: Server) => {
    const reason = server.is_banned
      ? null
      : prompt(`Enter ban reason for server "${server.name}":`) || 'Server violated rules';
    if (!server.is_banned && !reason) return;

    await supabase
      .from('servers')
      .update({ is_banned: !server.is_banned, ban_reason: reason })
      .eq('id', server.id);
    fetchData();
  };

  const changeUserRole = async (userId: string, newRole: GlobalRole) => {
    if (!isOwner) return alert('Only Shahadah_Studios (Owner) can hire or demote staff.');
    await supabase.from('profiles').update({ global_role: newRole }).eq('id', userId);
    fetchData();
  };

  const updateReportStatus = async (reportId: string, status: 'resolved' | 'dismissed') => {
    await supabase.from('reports').update({ status }).eq('id', reportId);
    fetchData();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
      <div className="bg-[#313338] w-full max-w-5xl h-[85vh] rounded-xl border border-[#1e1f22] flex overflow-hidden shadow-2xl">
        <div className="w-60 bg-[#2b2d31] p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-amber-400 font-bold text-lg mb-6 px-2">
              <Crown className="w-6 h-6" />
              <span>MineDM Staff</span>
            </div>

            <nav className="space-y-1">
              <button
                onClick={() => setActiveTab('reports')}
                className={`w-full flex items-center justify-between px-3 py-2 rounded text-sm font-medium ${
                  activeTab === 'reports' ? 'bg-[#404249] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Flag className="w-4 h-4 text-[#f23f43]" /> Reports
                </span>
                <span className="bg-[#f23f43] text-white text-xs px-1.5 py-0.5 rounded-full">
                  {reports.filter((r) => r.status === 'open').length}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm font-medium ${
                  activeTab === 'users' ? 'bg-[#404249] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'
                }`}
              >
                <Users className="w-4 h-4 text-[#00a8fc]" /> Manage Users
              </button>

              <button
                onClick={() => setActiveTab('servers')}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm font-medium ${
                  activeTab === 'servers' ? 'bg-[#404249] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'
                }`}
              >
                <ServerIcon className="w-4 h-4 text-[#3ba55c]" /> Manage Servers
              </button>

              {isOwner && (
                <button
                  onClick={() => setActiveTab('staff')}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded text-sm font-medium ${
                    activeTab === 'staff' ? 'bg-[#404249] text-white' : 'text-[#b5bac1] hover:bg-[#35373c]'
                  }`}
                >
                  <UserPlus className="w-4 h-4 text-amber-400" /> Hire Mods & Admins
                </button>
              )}
            </nav>
          </div>

          <div className="p-3 bg-[#1e1f22] rounded text-xs text-[#949ba4]">
            Logged in as <strong className="text-white">{currentUser.username}</strong>
            <div className="uppercase text-amber-400 font-bold mt-0.5">{currentUser.global_role}</div>
          </div>
        </div>
        <div className="flex-1 flex flex-col">
          <div className="h-14 border-b border-[#1e1f22] px-6 flex items-center justify-between">
            <h2 className="text-white font-bold uppercase tracking-wider text-sm">
              {activeTab === 'reports' && 'Incoming User & Server Reports'}
              {activeTab === 'users' && 'Global User Moderation'}
              {activeTab === 'servers' && 'Global Server Moderation'}
              {activeTab === 'staff' && 'Owner Staff Hiring & Permissions'}
            </h2>
            <button onClick={onClose} className="text-[#b5bac1] hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-3">
            {activeTab === 'reports' &&
              reports.map((rep) => (
                <div
                  key={rep.id}
                  className="bg-[#2b2d31] p-4 rounded-lg border border-[#1e1f22] flex items-center justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs uppercase font-bold px-2 py-0.5 rounded ${
                          rep.target_type === 'server'
                            ? 'bg-purple-500/20 text-purple-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {rep.target_type}
                      </span>
                      <span className="font-bold text-white">{rep.target_name}</span>
                      <span className="text-xs text-[#949ba4]">
                        • {new Date(rep.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-[#dbdee1] mt-1">Reason: {rep.reason}</p>
                    <span className="text-xs uppercase font-semibold text-amber-400">Status: {rep.status}</span>
                  </div>

                  {rep.status === 'open' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateReportStatus(rep.id, 'resolved')}
                        className="px-3 py-1.5 bg-[#3ba55c] hover:bg-[#2d7d46] text-white text-xs font-bold rounded flex items-center gap-1"
                      >
                        <CheckCircle className="w-4 h-4" /> Resolve
                      </button>
                      <button
                        onClick={() => updateReportStatus(rep.id, 'dismissed')}
                        className="px-3 py-1.5 bg-[#4e5058] hover:bg-[#6d6f78] text-white text-xs font-bold rounded"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}

            {activeTab === 'users' &&
              users.map((u) => (
                <div key={u.id} className="bg-[#2b2d31] p-3 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <img src={u.avatar_url} alt={u.username} className="w-10 h-10 rounded" />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white">{u.username}</span>
                        <span className="text-xs bg-[#1e1f22] px-2 py-0.5 rounded text-amber-400 uppercase">
                          {u.global_role}
                        </span>
                        {u.is_banned && (
                          <span className="text-xs bg-[#f23f43] text-white px-2 py-0.5 rounded font-bold">
                            BANNED: {u.ban_reason}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {u.global_role !== 'owner' && (
                    <button
                      onClick={() => toggleUserBan(u)}
                      className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1 ${
                        u.is_banned
                          ? 'bg-[#3ba55c] text-white hover:bg-[#2d7d46]'
                          : 'bg-[#f23f43] text-white hover:bg-[#da373c]'
                      }`}
                    >
                      {u.is_banned ? <Unlock className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                      {u.is_banned ? 'Unban User' : 'Ban User'}
                    </button>
                  )}
                </div>
              ))}

            {activeTab === 'servers' &&
              servers.map((srv) => (
                <div key={srv.id} className="bg-[#2b2d31] p-3 rounded-lg flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{srv.name}</span>
                      {srv.is_banned && (
                        <span className="text-xs bg-[#f23f43] text-white px-2 py-0.5 rounded font-bold">
                          BANNED: {srv.ban_reason}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-[#949ba4]">Server ID: {srv.id}</div>
                  </div>

                  <button
                    onClick={() => toggleServerBan(srv)}
                    className={`px-3 py-1.5 rounded text-xs font-bold flex items-center gap-1 ${
                      srv.is_banned
                        ? 'bg-[#3ba55c] text-white hover:bg-[#2d7d46]'
                        : 'bg-[#f23f43] text-white hover:bg-[#da373c]'
                    }`}
                  >
                    {srv.is_banned ? <Unlock className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                    {srv.is_banned ? 'Unban Server' : 'Ban Server'}
                  </button>
                </div>
              ))}

            {activeTab === 'staff' &&
              isOwner &&
              users
                .filter((u) => u.global_role !== 'owner')
                .map((u) => (
                  <div key={u.id} className="bg-[#2b2d31] p-3 rounded-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <img src={u.avatar_url} alt={u.username} className="w-9 h-9 rounded" />
                      <div>
                        <div className="font-bold text-white">{u.username}</div>
                        <div className="text-xs text-[#949ba4]">Current Role: {u.global_role.toUpperCase()}</div>
                      </div>
                    </div>

                    <select
                      value={u.global_role}
                      onChange={(e) => changeUserRole(u.id, e.target.value as GlobalRole)}
                      className="bg-[#1e1f22] text-white text-xs p-2 rounded border border-black/40"
                    >
                      <option value="user">Regular User</option>
                      <option value="moderator">Moderator</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
};
