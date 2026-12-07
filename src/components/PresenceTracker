import React, { useEffect, useState } from 'react';
import { supabase, Profile } from '../lib/supabase';

interface Props {
  currentUser: Profile;
}

export const PresenceTracker: React.FC<Props> = ({ currentUser }) => {
  const [liveStatuses, setLiveStatuses] = useState<Record<string, string>>({
    [currentUser.id]: currentUser.status_type || 'online',
  });

  useEffect(() => {
    const channel = supabase.channel('minedm-live-presence', {
      config: { presence: { key: currentUser.id } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        const state = channel.presenceState();
        const updatedMap: Record<string, string> = {};

        Object.entries(state).forEach(([userId, presences]) => {
          const latest = (presences as any[])[0];
          updatedMap[userId] = latest?.status || 'online';
        });

        setLiveStatuses(updatedMap);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            status: currentUser.status_type || 'online',
          });
        }
      });

    return () => {
      supabase.removeChannel(channel);
    };
  }, [currentUser.id, currentUser.status_type]);

  useEffect(() => {
    const timer = setInterval(() => {
      const avatars = document.querySelectorAll('img[alt]');
      avatars.forEach((img) => {
        const username = img.getAttribute('alt');
        const dot = img.parentElement?.querySelector('span.rounded-full') as HTMLElement | null;
        if (!username || !dot) return;

        if (username === currentUser.username) {
          const mySt = currentUser.status_type || 'online';
          dot.style.backgroundColor =
            mySt === 'offline' ? '#80848e' : mySt === 'idle' ? '#f0b232' : mySt === 'dnd' ? '#f23f43' : '#23a55a';
        }
      });

      const rows = document.querySelectorAll('[data-player-id]');
      rows.forEach((row) => {
        const uid = row.getAttribute('data-player-id');
        const dot = row.querySelector('span.rounded-full') as HTMLElement | null;
        if (!uid || !dot) return;

        const st = liveStatuses[uid] || 'offline';
        dot.style.backgroundColor =
          st === 'offline' ? '#80848e' : st === 'idle' ? '#f0b232' : st === 'dnd' ? '#f23f43' : '#23a55a';
      });
    }, 800);

    return () => clearInterval(timer);
  }, [liveStatuses, currentUser]);

  return null;
};
