# SnippetVault

SnippetVault is a modern web application built with Next.js for saving, managing, and sharing your code snippets. It features a sleek UI with syntax highlighting, robust tagging, and flexible visibility controls.

## 🚀 Setup Steps

Follow these steps to run the application locally:

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd snippetvault
   ```

2. **Install dependencies:**
   Make sure you have Node.js installed.
   ```bash
   npm install
   # or yarn install / pnpm install
   ```

3. **Configure Environment Variables:**
   Create a `.env.local` file in the root of the project by copying the example, and add your Supabase credentials:
   ```bash
   touch .env.local
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## 🔐 Required Environment Variables

You need to provide the following environment variables in your `.env.local` file to connect to your database and authentication provider:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## 🗄️ Supabase Project Configuration Notes

This project relies heavily on Supabase for Authentication, Database, and Row Level Security (RLS). You must configure your Supabase project with the appropriate schema.

### Database Schema
The database requires the following core tables:
- `profiles`: Linked to `auth.users`, stores user profiles (username, full name).
- `snippets`: Stores the code snippets (title, code, language, description, is_public).
- `tags` / `snippet_tags`: Manages the categorization of snippets.

### Row Level Security (RLS)
RLS policies are critical for the security of this application. Ensure RLS is enabled on all tables:
- **Snippets:** Users can `INSERT`/`UPDATE`/`DELETE` only snippets where `user_id = auth.uid()`.
- **Visibility:** A `SELECT` policy allows users to view snippets if they are the owner OR if `is_public` is `true`.

### Functions and Triggers
You will need to install the `moddatetime` extension to automatically update the `updated_at` column. Additionally, a trigger `on_auth_user_created` is recommended to automatically insert a row into the public `profiles` table when a new user signs up via Supabase Auth.

*(Note: If you have the SQL initialization script provided during development, run it in the Supabase SQL Editor to set up the complete schema and policies.)*

## 🏗️ Architectural Decisions & Known Trade-offs

### Decisions
1. **Next.js (App Router):** Chosen for its hybrid server/client rendering capabilities, nested routing, and seamless API integration. Server Components are used for layout and data fetching where possible, reducing client bundle size.
2. **Supabase (Auth + Database):** Selected as a fully-featured Backend-as-a-Service (BaaS). Using Supabase SSR package (`@supabase/ssr`) allows for secure token management via cookies across both server and client components.
3. **State Management:** 
   - **TanStack React Query:** Used for server state. It handles caching, deduplication, and automatic background refetching of snippet data, making the UI feel extremely snappy.
   - **Zustand:** Used for global UI state (e.g., managing the active snippet side drawer, global search/filter parameters). It provides a simpler, boilerplate-free alternative to Redux or the React Context API.
4. **Styling:** Tailwind CSS combined with `shadcn/ui` components provides a highly customizable, accessible, and fast design system.

### Known Trade-offs
- **Client-Side Syntax Highlighting:** While rendering syntax highlighting on the server could improve initial HTML payload size, doing it on the client allows for dynamic theme changes and immediate updates during editing.
- **Supabase Vendor Lock-in:** Relying heavily on Supabase's specific features like RLS and Auth triggers tightly couples the application to their ecosystem. Migrating to another database or auth provider would require rewriting the data access and security layers.
- **Image Export Strategy:** The "Export to PNG" feature uses `html-to-image` to render DOM nodes to an image via Canvas. This is generally reliable but can sometimes have subtle rendering inconsistencies across different browsers (especially Safari) compared to native server-side image generation. However, it completely removes the need for a complex backend rendering service.
