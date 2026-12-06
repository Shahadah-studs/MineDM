import React from 'react';
import { ExternalLink, Globe, Youtube, Github, Gamepad2 } from 'lucide-react';

interface Props {
  content: string;
}

export const LinkPreviewCard: React.FC<Props> = ({ content }) => {
  // Find all http:// or https:// links in the message
  const urlRegex = /(https?:\/\/[^\s<]+)/g;
  const matches = content.match(urlRegex);

  if (!matches || matches.length === 0) return null;

  // Deduplicate links in the same message
  const uniqueUrls = Array.from(new Set(matches));

  const getSiteInfo = (rawUrl: string) => {
    try {
      const parsed = new URL(rawUrl);
      const host = parsed.hostname.replace(/^www\./, '');
      const path = parsed.pathname === '/' ? '' : parsed.pathname;

      if (host.includes('youtube.com') || host.includes('youtu.be')) {
        return {
          siteName: 'YouTube',
          title: `Watch Video on YouTube (${host}${path})`,
          accent: 'border-l-[#ff0000]',
          icon: <Youtube className="w-5 h-5 text-[#ff0000] shrink-0" />,
        };
      }

      if (host.includes('github.com')) {
        return {
          siteName: 'GitHub',
          title: `View Repository on GitHub (${path || host})`,
          accent: 'border-l-[#8b949e]',
          icon: <Github className="w-5 h-5 text-white shrink-0" />,
        };
      }

      if (host.includes('minecraft.net') || host.includes('modrinth.com') || host.includes('curseforge.com')) {
        return {
          siteName: host,
          title: `Minecraft Resource — ${host}${path}`,
          accent: 'border-l-[#3ba55c]',
          icon: <Gamepad2 className="w-5 h-5 text-[#3ba55c] shrink-0" />,
        };
      }

      return {
        siteName: host,
        title: `${host}${path}`,
        accent: 'border-l-[#5865f2]',
        icon: <Globe className="w-5 h-5 text-[#5865f2] shrink-0" />,
      };
    } catch {
      return null;
    }
  };

  return (
    <div className="mt-2 space-y-2 max-w-md">
      {uniqueUrls.map((url) => {
        const info = getSiteInfo(url);
        if (!info) return null;

        return (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={`block bg-[#2b2d31] hover:bg-[#35373c] border border-[#1e1f22] border-l-4 ${info.accent} rounded-r-lg p-3 transition shadow-md group`}
          >
            <div className="flex items-center justify-between gap-2 mb-1">
              <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase text-[#949ba4]">
                {info.icon}
                <span>{info.siteName}</span>
              </div>
              <span className="text-[10px] font-bold text-[#00a8fc] flex items-center gap-1 group-hover:underline">
                Open Tab <ExternalLink className="w-3 h-3" />
              </span>
            </div>

            <div className="text-xs sm:text-sm font-bold text-[#00a8fc] group-hover:underline truncate">
              {info.title}
            </div>

            <div className="text-[11px] text-[#b5bac1] truncate mt-0.5">{url}</div>
          </a>
        );
      })}
    </div>
  );
};
