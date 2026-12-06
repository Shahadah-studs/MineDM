# MineDM

> A Minecraft-inspired community chat platform for players, server communities, and direct messages.

[![Live Demo](https://img.shields.io/badge/Live_Demo-MineDM-3ba55c?style=for-the-badge)](https://shahadah-studs.github.io/MineDM/)
[![React](https://img.shields.io/badge/React-18-61dafb?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ecf8e?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

**MineDM** is a real-time, Discord-style communication app built for Minecraft communities. Create or discover Minecraft servers, organize text and voice channels, chat in the global lobby, send direct messages, share screenshots, react to messages, and manage users through a built-in moderation system.

**Live app:** https://shahadah-studs.github.io/MineDM/

---

## ✨ Features

- **Minecraft community servers** — create public or invite-only communities
- **Text and voice channels** — organize conversations for each community
- **Real-time chat** — live messages, typing indicators, and status updates powered by Supabase Realtime
- **Direct messages** — private one-on-one conversations
- **Global Lobby** — a shared place for community-wide discussions
- **Explore servers** — discover public communities
- **Invite system** — invite players or join communities with invite links
- **Message tools** — replies, mentions, reactions, screenshots, and message deletion
- **Player profiles** — Minecraft-themed avatars, custom status, and presence controls
- **Profanity filtering** — automatic filtering before messages are stored
- **Theming** — switch between visual themes
- **Crafting wiki** — browse Minecraft crafting references from inside the app
- **Moderation** — reports, account suspension, server banning, role management, and staff controls
- **Responsive interface** — dedicated layouts for channel, chat, and member views

## 🖼️ Screenshots

> Add screenshots of your app to `public/screenshots/` and update this section to showcase the Global Lobby, server channels, DMs, and staff panel.

## 🧱 Tech Stack

- **Frontend:** React, TypeScript, Vite
- **Styling:** Tailwind CSS, PostCSS
- **Backend:** Supabase
- **Database:** PostgreSQL with Row Level Security
- **Realtime:** Supabase Realtime
- **Authentication:** Supabase Auth
- **Icons:** Lucide React
- **Hosting:** GitHub Pages

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or newer
- npm
- A [Supabase](https://supabase.com/) project

### 1. Clone the repository

```bash
git clone https://github.com/Shahadah-studs/MineDM.git
cd MineDM
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Copy the Supabase project URL and anon/public key from:

**Supabase Project → Settings → API**

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> Never expose a service-role key or another privileged secret in this frontend application.

### 4. Create the database schema

Open the Supabase SQL Editor and execute:

```text
supabase/schema.sql
```

The schema creates the profiles, servers, channels, messages, and reports tables. It also adds authentication triggers, Row Level Security policies, realtime publication entries, the global lobby channel, and initial owner-role handling.

### 5. Start the development server

```bash
npm run dev
```

Open the local URL printed by Vite.

## 📦 Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and create a production build |
| `npm run preview` | Preview the production build locally |

## 🗂️ Project Structure

```text
MineDM/
├── public/                 # Static public assets
├── src/
│   ├── components/         # Chat UI, profiles, DMs, wiki, and admin panels
│   ├── lib/                # Supabase client, types, and filtering utilities
│   ├── App.tsx             # Main application and chat state
│   ├── main.tsx            # React entry point
│   └── index.css           # Global styles
├── supabase/
│   └── schema.sql          # Database tables, policies, trigger, and realtime setup
├── index.html
├── vite.config.ts          # Vite and GitHub Pages base configuration
├── tailwind.config.js
└── package.json
```

## 🔐 Supabase Setup Notes

- Supabase Authentication must be enabled for user sign-up and sign-in.
- Email confirmation settings are controlled in **Supabase → Authentication → Providers → Email**.
- The database schema enables Realtime for chat, reports, profiles, and servers.
- The frontend uses the Supabase anon key with Row Level Security; database permissions should remain protected with RLS policies.
- The starter schema assigns the `owner` global role to the username `Shahadah_Studios`. Adjust this condition before deploying with a different project owner.

## 🌐 Deploying to GitHub Pages

The Vite configuration is prepared for this repository:

```ts
base: '/MineDM/',
```

Build the project:

```bash
npm run build
```

Deploy the contents of the `dist` directory to the `gh-pages` branch or configure GitHub Pages to use GitHub Actions. Make sure the deployed environment contains `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` during the build.

## 🛡️ Moderation

MineDM includes moderation concepts for:

- Reporting users and servers
- Banning accounts
- Banning or hiding servers
- Promoting or demoting staff roles
- Resolving or dismissing reports
- Deleting messages
- Suspended-account handling

Role and permission enforcement is designed around the `owner`, `admin`, `moderator`, and `user` profile roles.

## 🗺️ Roadmap

- Persistent text and voice channel connections
- Full server member permission controls
- Richer media uploads
- Expanded message search and history
- End-to-end notification preferences
- Server discovery improvements
- Automated tests and CI workflows
- Improved mobile navigation

## 🤝 Contributing

Contributions are welcome.

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

Please keep changes focused, document new environment variables or database migrations, and test both frontend and Supabase interactions before submitting.

## 📄 License

No license is currently specified for this repository. Add a license file before using or distributing MineDM under a particular open-source license.

## 👤 Author

Created by [Shahadah-studs](https://github.com/Shahadah-studs).
