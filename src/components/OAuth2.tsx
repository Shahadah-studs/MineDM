import React, { useEffect, useState } from 'react';
import { supabase, Profile } from '../lib/supabase';
import { ShieldCheck, ExternalLink } from 'lucide-react';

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

export const OAuth2: React.FC<Props> = ({ currentUser }) => {
  const [authRequest, setAuthRequest] = useState<{
    app: OAuthApp;
    redirectUri: string;
    stateParam: string;
  } | null>(null);

  useEffect(() => {
    const checkOAuthRoute = async () => {
      const hash = window.location.hash;
      if (!hash.startsWith('#/oauth/authorize')) return;

      const queryStr = hash.split('?')[1] || '';
      const params = new URLSearchParams(queryStr);
      const clientId = params.get('client_id');
      const reqRedirect = params.get('redirect_uri');
      const stateParam = params.get('state') || '';

      if (!clientId || !reqRedirect) return;

      const { data: app } = await supabase
        .from('oauth_apps')
        .select('*')
        .eq('client_id', clientId)
        .single();

      if (app && app.redirect_uri === reqRedirect) {
        setAuthRequest({ app, redirectUri: reqRedirect, stateParam });
      } else {
        alert('Invalid MineDM OAuth2 client_id or mismatched redirect_uri!');
      }
    };

    checkOAuthRoute();
    window.addEventListener('hashchange', checkOAuthRoute);
    return () => window.removeEventListener('hashchange', checkOAuthRoute);
  }, []);

  if (!authRequest) return null;

  const handleAuthorize = () => {
    const payload = btoa(
      JSON.stringify({
        id: currentUser.id,
        username: currentUser.username,
        avatar_url: currentUser.avatar_url,
        global_role: currentUser.global_role,
        issued_at: Date.now(),
      })
    );

    const target = new URL(authRequest.redirectUri);
    target.searchParams.set('minedm_token', payload);
    target.searchParams.set('username', currentUser.username);
    if (authRequest.stateParam) target.searchParams.set('state', authRequest.stateParam);

    window.location.href = target.toString();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4">
      <div className="bg-[#313338] w-full max-w-md rounded-2xl border border-[#1e1f22] p-6 shadow-2xl text-center space-y-5">
        <div className="flex items-center justify-center gap-3">
          <img src="./favicon.svg" alt="MineDM" className="w-12 h-12 rounded-xl bg-[#2b2d31] p-1.5 pixel-art" />
          <ExternalLink className="w-5 h-5 text-[#949ba4]" />
          <div className="w-12 h-12 rounded-xl bg-[#5865f2] text-white font-extrabold flex items-center justify-center text-lg">
            {authRequest.app.name.slice(0, 2).toUpperCase()}
          </div>
        </div>

        <div>
          <div className="text-xs font-bold uppercase text-[#4ade80] mb-1">Sign in with MineDM</div>
          <h2 className="text-xl font-extrabold text-white">
            {authRequest.app.name} wants to access your account
          </h2>
          {authRequest.app.description && (
            <p className="text-xs text-[#b5bac1] mt-1">{authRequest.app.description}</p>
          )}
        </div>

        <div className="bg-[#2b2d31] p-4 rounded-xl border border-[#1e1f22] text-left space-y-2 text-xs">
          <div className="font-bold text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#3ba55c]" /> Signed in as {currentUser.username}
          </div>
          <ul className="text-[#b5bac1] space-y-1 pl-5 list-disc">
            <li>Read your MineDM username &amp; player ID</li>
            <li>Read your Minecraft avatar &amp; global role badge</li>
          </ul>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              setAuthRequest(null);
              window.history.replaceState(null, '', window.location.pathname);
            }}
            className="flex-1 py-2.5 rounded-lg bg-[#4e5058] hover:bg-[#6d6f78] text-white text-xs font-bold"
          >
            Cancel
          </button>
          <button
            onClick={handleAuthorize}
            className="flex-1 py-2.5 rounded-lg bg-[#3ba55c] hover:bg-[#2d7d46] text-white text-xs font-extrabold"
          >
            Authorize
          </button>
        </div>
      </div>
    </div>
  );
};
