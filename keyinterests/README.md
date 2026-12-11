# KeyInterests

A personalized micro-business opportunity generator built with Next.js, an OpenAI-compatible chat completions API, and Supabase. Designed for a solo founder to deploy on Vercel.

## Features
- Editable interests, skills, budget, available time, goal and context.
- Free-form interests: enter any niche or specific topic; the last added topic becomes the primary focus for AI generation.
- The AI prompt prioritizes the primary interest instead of diluting it among preset categories.
- History drawer with refresh, loading and actionable Supabase configuration/table errors.
- Generates 3 distinct business opportunities tailored to El Salvador.
- Each opportunity includes fit, customer, monetization, estimated startup cost, difficulty, first-customer approach, a 7-day plan and risks to validate.
- Optional Supabase history, scoped to a browser-generated session ID.
- Responsive dark SaaS interface.

## Run locally
1. Install Node.js 20+.
2. `npm install`
3. Copy `.env.example` to `.env.local` and add `OPENAI_API_KEY`.
4. For history, create a Supabase project, run `supabase-schema.sql` in SQL Editor, then set `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`. Both variables must be added to Vercel Production, Preview and Development environments, followed by a redeploy.
5. `npm run dev` and open http://localhost:3000.

## Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Add the environment variables from `.env.example` in Project Settings → Environment Variables.
4. Deploy.

## Notes
- The API key and Supabase service-role key are only used server-side.
- Supabase persistence is optional; generation works without Supabase. If history fails, open **Mi historial → Actualizar historial** to see whether the server credentials or `public.ideas` table are missing.
- Idea scores are heuristic AI assessments, not probabilities of success or verified market research. Validate demand with real potential customers before spending money.
- The current session identifier is a convenience for a prototype, not a strong user identity. Add Supabase Auth and ownership policies before using this for sensitive or multi-user production data.
