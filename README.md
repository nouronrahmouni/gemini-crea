# Ads Control — Meta + Google Ads
Next.js dashboard, read-only. Node 20.9+ (Node 22 recommended).

## Vercel
1. Extract this archive and upload the project to a private Git repository.
2. Import the repository in Vercel, framework Next.js, root containing package.json.
3. Set server environment variables WINDSOR_API_KEY (from your Windsor account) and DASHBOARD_PASSWORD (strong unique password). Never prefix these with NEXT_PUBLIC_.
4. Deploy. Enter the password on the dashboard. The API also verifies the password on every request.

Local: copy .env.example to .env.local, fill values, npm install, npm run dev. Production build: npm run build.

## Data
Account allowlist in lib/accounts.js contains five Meta accounts and one Google account (#5668 - oty 283 - PP - RHKA - G, 843-493-6841) from the connected account list. Edit it when accounts change. Windsor REST API access and all account permissions must be available under your plan. The ChatGPT connection does not automatically provide a Vercel API key.
Dashboard polls every 60 seconds while open, with server fetch caching for 60 seconds. Provider data may be delayed. Today uses UTC; other ranges use Windsor presets. No background monitoring when closed. Partial failures are reported. Global totals are grouped by currency, not converted. Meta purchase events and Google primary conversions are not equivalent or deduplicated. Conversion value is not necessarily revenue. No write actions are implemented.

## Verification
REST integration requires a real API key and a deployed/local runtime to verify. No secrets are included. Use a private repository and restrict access to trusted users. For a team deployment replace shared password with individual authentication and rate limiting.

## AI Creative Studio (experimental)
Set GEMINI_API_KEY from Google AI Studio with paid API billing. Uses Gemini Omni 1.2 Flash Interactions REST API, not retired Veo preview endpoints. Four images, three editable prompts, individual paid generation approval. No automatic retries or ad publication. The product offer is manually provided, not scraped. Download each clip immediately; no persistent video storage, automatic stitching or guaranteed continuity. For reliable deployment of large video outputs, use a background worker and private object storage; the direct response MVP may exceed Vercel response size/time limits. Run locally (npm install; npm run dev) for initial testing. Shared password authentication is suitable only for private testing, not public production; add real authentication, rate limiting and billing caps before public deployment. No live API or production build tested. Reference: https://ai.google.dev/gemini-api/docs/omni
