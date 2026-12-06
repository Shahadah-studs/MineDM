import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type GlobalRole = 'owner' | 'admin' | 'moderator' | 'user';
export type StatusType = 'online' | 'idle' | 'dnd' | 'offline';

export interface Profile {
  id: string;
  username: string;
  avatar_url: string;
  global_role: GlobalRole;
  status_type?: StatusType;
  custom_status?: string;
  is_banned: boolean;
  ban_reason?: string;
}

export interface Server {
  id: string;
  name: string;
  icon_url?: string;
  owner_id: string;
  invite_code?: string;
  is_public?: boolean;
  is_banned: boolean;
  ban_reason?: string;
}

export interface Channel {
  id: string;
  server_id: string | null;
  name: string;
  type: 'text' | 'voice' | 'dm';
  dm_user1?: string | null;
  dm_user2?: string | null;
}

export interface MessageReaction {
  id: string;
  message_id: string;
  user_id: string;
  emoji: string;
}

export interface Message {
  id: string;
  channel_id: string;
  user_id: string;
  content: string;
  reply_to_id?: string | null;
  image_url?: string | null;
  created_at: string;
  profiles?: Profile;
  message_reactions?: MessageReaction[];
}

export interface Report {
  id: string;
  reporter_id: string;
  target_type: 'user' | 'server';
  target_id: string;
  target_name: string;
  reason: string;
  status: 'open' | 'resolved' | 'dismissed';
  created_at: string;
}
