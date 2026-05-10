<div align="center">

# drift

### a quiet library for the things you find at 1am

<!-- TODO: drop a hero image at docs/drift-hero.webp (an app screenshot, the today page in twilight mode reads particularly well) -->
<img src="docs/drift-hero.webp" alt="drift — a daily compass and quiet library for late-night finds" width="100%">

*Paste a link, write a thought, speak a fragment.*
*Let it surface back when the moment fits.*

[**Today rituals**](#three-rituals) · [**Drift library**](#whats-in-drift) · [**Stack**](#stack) · [**Project layout**](#project-layout)

</div>

---

## Overview

Drift is a personal two‑page iOS app for the things that catch your eye but have nowhere to go. The link saved in a 1am scroll, the thought half‑written on a napkin, the YouTube short you'll forget by morning. Drift summarises, files, and surfaces it back when a morning intention reaches for it.

It is a port of an earlier web prototype — a port that took the audit seriously. Four high‑severity bugs in the prototype's *today* page (a frozen phase clock, hover‑only opacity restoration, inconsistent save shortcuts, dead code) are fixed in this build, not carried in. The brand voice — *shelving it*, *settling the day*, *finding what threads to this* — is preserved verbatim. The audit explicitly flagged microcopy as part of the brand.

The app is also a study in keeping the seam between client and AI clean. Anthropic is never called from the device. Six Edge Functions run on Supabase Deno workers, each verifying the user's JWT and proxying Claude. The `ANTHROPIC_API_KEY` lives in Supabase secrets only. Every API call falls through to a sensible default if the network or function is down — the app stays usable with no AI, just less polished.

## What's in drift

A library and a daily compass, sharing one source of truth.

| | |
| :--- | :--- |
| **Capture** | Pasted link · Written thought · Voice transcript |
| **Today rituals** | Morning intention · Surfaced item · Evening reflection |
| **Library actions** | Watch · Pin · Archive · Find another |
| **Modes** | Light · Twilight · Deep night |
| **Edge AI** | `analyze-link` · `process-thought` · `polish-voice` · `process-intention` · `process-reflection` · `surface-relevant-item` |
| **Persistence** | Supabase Postgres with RLS · `expo-secure-store` for auth + mode |

## Three rituals

- **Morning intention** — one sentence, written or spoken. Polished lightly so the user's voice survives. *"Do my taxes"* stays *"do my taxes,"* never *"tend to financial responsibilities."*
- **Surfaced item** — Claude reads today's intention against the recent library and picks one item that genuinely threads to it. *Find another* re‑rolls if the surface doesn't fit. Archive is respected. If nothing connects, the surface stays empty rather than reaching.
- **Evening reflection** — even gentler polish. No moralising, no reframing feelings. *"Today was rough"* stays *"today was rough."*

The three rituals share the same screen, with the active phase highlighted by a five‑second breathing ring keyed to the current mode. The day rolls over at **4am**, not midnight, so a 1am reflection still belongs to today.

## Craft notes

- **Three modes.** Light, twilight, deep night — picked from the wall‑clock hour on first launch, persisted in `expo-secure-store`. Each is a full visual palette, not just a colour swap.
- **Reanimated breathing.** The phase‑emphasised today block has a five‑second yo‑yo on shadow opacity, shadow radius, and border alpha. Mode‑keyed palette: violet on light + twilight, amber on night. Other blocks stay at full opacity — emphasis is *additive*, never subtractive (audit fix #2).
- **AI never on the client.** Six Edge Functions on Supabase Deno workers proxy Anthropic. Every call verifies the Supabase user JWT before processing. `ANTHROPIC_API_KEY` lives only in Supabase function secrets.
- **Graceful AI fallbacks.** Every API call falls through to the raw text on failure — the app stays usable when the network is bad or a function isn't deployed yet.
- **Three‑tier metadata fetch.** YouTube oEmbed → noembed proxy → derived `img.youtube.com/vi/<id>/hqdefault.jpg`. Whatever returns first wins.
- **Locked sources are honest.** Instagram and TikTok URLs are detected and surfaced as login‑locked. The user's spark note becomes the summary, no apologetic *"I couldn't find this"* prose.
- **Voice that keeps your voice.** `expo-speech-recognition` dictates straight into the spark note. On stop, `polish-voice` cleans filler and run‑ons but keeps the cadence.
- **Real‑time across devices.** A per‑user Supabase Realtime channel pulls in changes from another device the moment they happen. The save haptic completes the loop locally.
- **Pinning that earns its place.** Pinned items lift to a top section above the category groups. The dedicated *Pinned* filter pill groups them by category instead, since hoisting an all‑pinned list into one mega‑group would be redundant.
- **RLS on every table.** `items`, `user_settings`, `youtube_credentials` all gate by `auth.uid()`. The publishable anon key is safe to ship; row‑level security is the wall.
- **Onboarding that introduces the voice.** Three swipe cards, generative ambient visuals, no marketing speak. *"The link, the thought, the fragment that caught your eye but had nowhere to go. This is its quiet shelf."*

## Stack

`Expo SDK 54` · `React Native 0.81` · `React 19` · `TypeScript strict` · `expo-router 6` · `NativeWind 4` · `Supabase` · `Anthropic Claude Sonnet 4` · `expo-speech-recognition` · `expo-haptics` · `expo-apple-authentication` · `expo-auth-session` · `expo-secure-store` · `react-native-reanimated 4` · `react-native-safe-area-context` · `EAS Build`

## Project layout

```
.
├── app/                          ← expo-router file routes
│   ├── _layout.tsx               ← theme + auth gate, status bar, providers
│   ├── (auth)/
│   │   ├── welcome.tsx           ← three-card onboarding swipe
│   │   └── sign-in.tsx           ← Apple + Google
│   ├── (app)/
│   │   ├── _layout.tsx           ← Stack with custom BottomNav overlay
│   │   ├── today.tsx             ← the three rituals
│   │   └── drift.tsx             ← the library
│   ├── item/[id].tsx             ← full item detail screen
│   └── capture-shared.tsx        ← share-extension target (Phase 2)
├── components/
│   ├── drift/                    ← CaptureForm · ItemCard · EmptyState · LoadingSkeleton
│   ├── today/                    ← BlockShell · IntentionBlock · SurfacedBlock · ReflectionBlock
│   └── shared/                   ← BottomNav · ProfilePanel · StatCard · HourlyChart
├── lib/                          ← typed clients, hooks, helpers
│   ├── supabase.ts               ← SecureStore-backed client
│   ├── auth.tsx                  ← Apple + Google sign-in
│   ├── items.ts                  ← typed CRUD repo
│   ├── itemsStore.tsx            ← items context + derived today selectors
│   ├── themeStore.tsx            ← mode persistence + tokens
│   ├── api.ts                    ← six Edge Function clients with fallbacks
│   ├── voice.ts                  ← useSpeechCapture hook
│   ├── youtube.ts                ← three-tier metadata fetch
│   ├── haptics.ts                ← named-intensity wrappers
│   ├── phase.ts                  ← phaseFromHour + live useCurrentPhase
│   ├── time.ts                   ← 4am day-rollover helpers
│   └── stats.ts                  ← streak / hourly / top categories
├── supabase/
│   ├── functions/                ← six Deno edge functions + _shared
│   └── migrations/001_initial.sql
├── eas.json                      ← development / preview / production
├── app.json
└── package.json
```

## iOS build

EAS Build runs in Expo's cloud — Mac not required.

```sh
# one-time setup, requires an Apple Developer Program account
npx eas-cli@latest init                                # link project
npx eas-cli@latest env:create …                        # push EXPO_PUBLIC_*
npx eas-cli@latest build --platform ios --profile preview
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios               # → TestFlight Internal
```

A simulator‑only smoke build (`--profile development`) needs no Apple credentials and validates the entire native pipeline. Useful while waiting on Apple Developer enrollment.

Edge Function deploys are independent:

```sh
SUPABASE_ACCESS_TOKEN=<...> npx supabase functions deploy <name> \
  --project-ref <ref>
```

`ANTHROPIC_API_KEY` lives only in Supabase function secrets — never in `.env`, never on the device.

Requirements: Node 18+, an Expo account, an Apple Developer Program account for signed builds, a Supabase project, an Anthropic API key.

## License

© 2026 Lucas Stacey. All rights reserved.

This repository is published as a portfolio piece. The source, design, prompts, and microcopy are not licensed for reuse, redistribution, or derivative works. You are welcome to read the code — please do not copy it.

For licensing enquiries, open an issue.
