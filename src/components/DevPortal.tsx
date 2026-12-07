import React, { useEffect, useState } from 'react';
import { supabase, Profile } from '../lib/supabase';
import { Code2, Plus, Copy, Check, Trash2, X, Sparkles } from 'lucide-react';

interface OAuthApp {
  id: string;
  owner_id: string;
  name: string;
  description: string;
  client_id: string;
  redirect_uri: string;
}

interface Props {
  currentUser: Profile;
}

export const DevPortal: React.FC<Props> = ({ currentUser }) => {
  const [portalOpen, setPortalOpen] = useState(false);
  const [apps, setApps] = useState<OAuthApp[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [redirectUri, setRedirectUri] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadMyApps = async () => {
    const { data } = await supabase
      .from('oauth_apps')
      .select('*')
      .eq('owner_id', currentUser.id)
      .order('created_at', { ascending: false });
    if (data) setApps(data);
  };

  useEffect(() => {
    if (portalOpen) loadMyApps();
  }, [portalOpen]);

  const handleCreateApp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !redirectUri.trim()) return;

    const { error } = await supabase.from('oauth_apps').insert({
      owner_id: currentUser.id,
      name: name.trim(),
      description: description.trim(),
      redirect_uri: redirectUri.trim(),
    });

    if (error) {
      alert(error.message);
      return;
    }

    setName('');
    setDescription('');
    setRedirectUri('');
    loadMyApps();
  };

  const handleDeleteApp = async (id: string) => {
    if (!confirm('Delete this OAuth2 application?')) return;
    await supabase.from('oauth_apps').delete().eq('id', id);
    loadMyApps();
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const baseOAuthUrl = `${window.location.origin}${window.location.pathname}#/oauth/authorize`;

  return (
    <>
      <button
        onClick={() => setPortalOpen(true)}
        title="MineDM Developer Portal (OAuth2)"
        className="fixed bottom-4 left-20 z-40 flex items-center gap-1.5 bg-[#1e1f22]/95 border border-[#35373c] hover:bg-[#5865f2] text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-xl transition"
      >
        <Code2 className="w-3.5 h-3.5 text-[#38bdf8]" /> Dev Portal
      </button>

      {portalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPortalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#313338] w-full max-w-4xl h-[82vh] rounded-xl border border-[#1e1f22] flex flex-col overflow-hidden shadow-2xl"
          >
            <div className="h-14 px-6 bg-[#2b2d31] border-b border-[#1e1f22] flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-extrabold">
                <Code2 className="w-5 h-5 text-[#38bdf8]" />
                <span>MineDM Developer Portal • OAuth2</span>
              </div>
              <button onClick={() => setPortalOpen(false)} className="text-[#949ba4] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="space-y-4">
                <form
                  onSubmit={handleCreateApp}
                  className="bg-[#2b2d31] p-4 rounded-xl border border-[#1e1f22] space-y-3"
                >
                  <h3 className="text-sm font-extrabold text-white uppercase flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-[#3ba55c]" /> New OAuth2 Application
                  </h3>

                  <div>
                    <label className="block text-xs font-bold text-[#b5bac1] mb-1">App Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. SMP Website"
                      className="w-full bg-[#1e1f22] text-white text-xs px-3 py-2 rounded border border-black/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#b5bac1] mb-1">Description</label>
                    <input
                      type="text"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Short description shown on login screen"
                      className="w-full bg-[#1e1f22] text-white text-xs px-3 py-2 rounded border border-black/30"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#b5bac1] mb-1">Allowed Redirect URI</label>
                    <input
                      type="url"
                      required
                      value={redirectUri}
                      onChange={(e) => setRedirectUri(e.target.value)}
                      placeholder="https://your-site.com"
                      className="w-full bg-[#1e1f22] text-white text-xs px-3 py-2 rounded border border-black/30"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-[#3ba55c] hover:bg-[#2d7d46] text-white font-bold py-2 rounded text-xs"
                  >
                    Create Application
                  </button>
                </form>

                <div className="bg-[#2b2d31] p-4 rounded-xl border border-[#5865f2]/40 text-xs space-y-1">
                  <div className="font-extrabold text-[#c9cdfb] flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Coming Soon: KLIPY GIFs API
                  </div>
                  <p className="text-[#b5bac1]">
                    Soon you&apos;ll be able to search and drop animated KLIPY GIFs directly into MineDM channels and DMs!
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-extrabold uppercase text-[#949ba4]">
                  Your Applications ({apps.length})
                </h3>

                {apps.length === 0 ? (
                  <div className="bg-[#2b2d31] p-6 rounded-xl border border-[#1e1f22] text-center text-xs text-[#949ba4]">
                    No OAuth2 apps yet. Create one on the left to get your Client ID and Sign-In URL!
                  </div>
                ) : (
                  apps.map((app) => {
                    const loginUrl = `${baseOAuthUrl}?client_id=${app.client_id}&redirect_uri=${encodeURIComponent(
                      app.redirect_uri
                    )}`;
                    return (
                      <div
                        key={app.id}
                        className="bg-[#2b2d31] p-4 rounded-xl border border-[#1e1f22] space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white text-sm">{app.name}</span>
                          <button
                            onClick={() => handleDeleteApp(app.id)}
                            className="text-[#949ba4] hover:text-[#f23f43]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        <div className="text-[11px] text-[#b5bac1]">
                          <strong>Client ID:</strong>{' '}
                          <code className="bg-[#1e1f22] px-1.5 py-0.5 rounded text-[#38bdf8]">
                            {app.client_id}
                          </code>
                        </div>

                        <div className="text-[11px] text-[#b5bac1] truncate">
                          <strong>Redirect URI:</strong> {app.redirect_uri}
                        </div>

                        <button
                          onClick={() => copyText(loginUrl, app.id)}
                          className="w-full py-1.5 bg-[#5865f2] hover:bg-[#4752c4] text-white rounded text-xs font-bold flex items-center justify-center gap-1.5"
                        >
                          {copiedId === app.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          {copiedId === app.id ? 'Copied Sign-In URL!' : 'Copy "Sign in with MineDM" URL'}
                        </button>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
