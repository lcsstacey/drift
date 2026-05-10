# drift

> a quiet library for the things you find at 1am.

Drift is a personal, two‑page iOS app for saving the link, the thought, the
fragment that caught your eye but had nowhere to go — and surfacing it back
when the moment fits. Built with Expo, Supabase, and Anthropic's Claude.

This is the production port of an earlier web prototype, targeting
TestFlight as the first deliverable.

---

## On drift

The library page. Paste a URL, write a thought, or speak it. Drift
extracts metadata where it can (YouTube oEmbed → noembed → derived
thumbnail), runs a tuned summariser through a Claude Edge Function, and
files the result under a small, casual category — *Cooking*, *Random
science*, *Life advice*, *Tech ideas*, never *productivity hacks*.

Saved items group by category. Pinned items rise to a section above the
groups. Inbox / Pinned / Watched / Archive filters live in a pill bar.
Search runs across title, summary, spark note, category, and key
takeaway. Pull to refresh.

Instagram and TikTok are detected and surfaced as locked sources — the
content can't be web‑searched, so the user's spark note becomes the
summary. Voice input dictates straight into the spark note via
`expo-speech-recognition`; the final transcript is polished by another
Edge Function (`polish-voice`) before settling.

## On today

Three rituals: a morning **intention**, an afternoon **surfaced item**
threaded from the library to the intention, an evening **reflection**.
The phase emphasis follows wall clock time and updates live every
minute. The day rolls over at 4am, not midnight, so a 1am reflection
still belongs to today.

The surfaced item is picked once when the intention is set; minor
edits to the intention (whitespace, punctuation) preserve the existing
pick. A *find another* affordance re‑rolls if the surface doesn't
fit. Surfaced items respect archive — once tucked away, they don't
reappear.

A profile panel hides behind the star button: total kept, week,
streak, watched %, hourly chart with peak hour, top five categories,
category and link/thought counts.

## Craft notes

- **Three modes.** Light, twilight, deep night — picked from the hour
  on first launch, persisted in `expo-secure-store`. Each is a full
  visual palette, not just a colour swap. Theme tokens propagate via
  context.
- **Reanimated breathing.** The phase‑emphasised today block has a
  five‑second yo‑yo on shadow opacity, shadow radius, and border
  alpha — palette keyed to mode. Everything else stays at full
  opacity (audit fix #2 — emphasis is additive, never subtractive).
- **Audit‑driven port.** A pre‑port audit flagged four high‑severity
  bugs in the prototype's today page. All four are fixed in this
  port: live phase tick, additive emphasis, consistent save shortcuts,
  and dead `categoryStyleStatic` removed.
- **AI never on the client.** Six Edge Functions (`analyze-link`,
  `process-thought`, `polish-voice`, `process-intention`,
  `process-reflection`, `surface-relevant-item`) run on Supabase Deno
  workers and proxy Anthropic. `ANTHROPIC_API_KEY` lives in Supabase
  function secrets only. Each function verifies the Supabase user JWT
  before processing.
- **Graceful AI fallbacks.** Every API call falls through to the raw
  text if the Edge Function fails — the app stays usable when the
  network is bad or the function isn't deployed yet.
- **Local‑first reads via Supabase Realtime.** Items hydrate on launch,
  then a per‑user channel subscription pulls in changes from other
  devices. Saves write through to Postgres immediately.
- **RLS on every table.** `items`, `user_settings`,
  `youtube_credentials` all gate by `auth.uid()`. The publishable
  anon key is safe to ship; row‑level security is the wall.
- **Microcopy preserved.** "shelving it", "settling the day",
  "finding what threads to this", "for the things you find at 1am" —
  all carried verbatim from the prototype. The audit explicitly
  flagged microcopy as part of the brand.

## Stack

- **Expo SDK 54** managed workflow, React Native 0.81, React 19, TypeScript
  strict
- **expo-router 6** file‑based navigation, typed routes
- **NativeWind 4** + Tailwind 3.3.x for styling
- **Supabase** — auth, Postgres with RLS, Edge Functions (Deno)
- **Anthropic Claude Sonnet 4** via Edge Functions; `web_search`
  enabled only for `analyze-link`, only when source isn't
  Instagram / TikTok
- **expo-speech-recognition** for native voice
- **expo-apple-authentication** + **expo-auth-session** for sign‑in
  (Apple + Google)
- **expo-secure-store** for the auth session and mode preference
- **expo-haptics** for the action loop
- **react-native-reanimated 4** for the breathing animation, ambient
  onboarding visuals, and skeleton pulse
- **EAS Build** → TestFlight

## Project layout

```
app/
  _layout.tsx              theme provider, auth gate, status bar
  (auth)/
    _layout.tsx            auth-only stack
    welcome.tsx            three-card onboarding swipe
    sign-in.tsx            Apple + Google
  (app)/
    _layout.tsx            stack with custom BottomNav overlay
    today.tsx              the three rituals
    drift.tsx              the library
  item/[id].tsx            full item detail screen
  capture-shared.tsx       share-extension target (Phase 2)
components/
  drift/
    CaptureForm.tsx        URL + spark note + voice + save
    ItemCard.tsx           thumbnail or generative tile, summary, actions
    EmptyState.tsx         six microcopy variants
    LoadingSkeleton.tsx    three ghost cards with a Reanimated yo-yo
  today/
    BlockShell.tsx         emphasized vs ambient (audit fix #2)
    IntentionBlock.tsx     morning ritual
    SurfacedBlock.tsx      afternoon ritual + find-another reroll
    ReflectionBlock.tsx    evening ritual
  shared/
    BottomNav.tsx          drift / today switcher
    ProfilePanel.tsx       stats modal
    StatCard.tsx
    HourlyChart.tsx
lib/
  supabase.ts              client with SecureStore-backed auth
  auth.tsx                 Apple + Google sign-in
  items.ts                 typed CRUD repo
  itemsStore.tsx           items context + derived today selectors
  themeStore.tsx           mode persistence + tokens
  api.ts                   six Edge Function clients with fallbacks
  voice.ts                 useSpeechCapture hook
  youtube.ts               three-tier metadata fetch
  haptics.ts               named-intensity wrappers
  category.ts              hash-based palette
  phase.ts                 phaseFromHour + live useCurrentPhase tick
  time.ts                  4am day-rollover helpers
  stats.ts                 streak / hourly / top categories
  hash.ts
  theme.ts                 mode tokens
supabase/
  functions/
    analyze-link/          web_search-enabled summariser
    process-thought/       polish + summary + category
    polish-voice/          transcript cleanup
    process-intention/     light polish, voice preserved
    process-reflection/    even lighter polish, voice intact
    surface-relevant-item/ pick one library item that threads
    _shared/               cors + Anthropic client + JWT verify
  migrations/
    001_initial.sql        items / user_settings / youtube_credentials
```

## iOS build

EAS Build runs in Expo's cloud — Mac not required.

```sh
# one-time setup, requires an Apple Developer Program account
npx eas-cli@latest init                        # link project
npx eas-cli@latest env:create …                # push EXPO_PUBLIC_*
npx eas-cli@latest build --platform ios --profile preview
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios       # → TestFlight Internal
```

A simulator‑only smoke build (`--profile development`) needs no Apple
credentials and validates the entire native pipeline; useful while
waiting on enrollment.

Edge Function deploys are independent:

```sh
SUPABASE_ACCESS_TOKEN=<...> npx supabase functions deploy <name> \
  --project-ref <ref>
```

`ANTHROPIC_API_KEY` lives only in Supabase function secrets.

## License

© 2026 Lucas Stacey. All rights reserved. See [LICENSE](./LICENSE).
This repository is published as a portfolio piece; not for reuse or
redistribution.
