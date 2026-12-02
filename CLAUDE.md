# Parachord Desktop: development guide

## Source and commands

Electron main process: `main.js`, `main-process/`. Renderer: `src/renderer/app.js`, `components/`, `lib/`. `scripts/build-renderer.js` generates root `app.js` and its map. Edit renderer sources. React is provided by vendor scripts; extracted components use `React.useState` and other qualified hooks.

Use Node 24. `npm ci --ignore-scripts` installs tools without downloading/building Electron/native binaries. Run `npm run build:renderer`, `npm run build:css`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:coverage`, `npm run test:mutations`. Platform packages use `npm run build:mac`, `build:win` or `build:linux`; macOS MusicKit helper builds require Xcode tools. Full application execution also needs native dependencies.

## Contracts to preserve

- Resolver selection: validate both artist and title; confidence floor 0.60, then configured resolver priority, then confidence. Keep `sync-providers/confidence-scoring.js`, renderer scoring and Android scoring consistent. Preserve Unicode matching already supported by Desktop.
- Playback: explicit queue before automatic pools; viewport/hover/lookahead drive `resolution-scheduler.js`. Preserve cancellation, error retry and queue priority.
- Asynchronous callbacks read current state through refs. Preserve stable handler/page identities and synchronous navigation feedback. Place effect dependency arrays after their declarations.
- Sync: preserve whole playlist records, including `localOnly`, source/mirror links, tombstones, description and timestamps. Local-only playlists remain local. Never infer deletion from incomplete provider coverage. N-way identity/merge rules must agree with Android; source-authority and missing-streak safeguards live in `sync-engine/`.
- `.axe` logic stays in the plugin registry. Edit `plugins-src/<id>/manifest.json` and `implementation.js`, regenerate with `npm run axes`, verify with `npm run axes:check`. Preserve ES5 engine compatibility of shipped plugins. Native host glue may expose plugin capabilities.
- Apple Music/native macOS support stays active. Keep MusicKit polling nonblocking, distinguish developer-token expiry from user authorization, and preserve per-source volume offsets.
- Amazon playback: hidden player and sign-in surface stay separate. Preserve generation-bound stops, single-flight polling, private media-session isolation and real measured quality reporting. Page-world preloads cannot require local modules.
- Every persisted key must be allowed by `main-process/ipc/store.js`. Preserve split-store handling of large values.
- Privileged URL imports require public-address checks, redirect checks and body-size limits. Existing literal-address guards have a DNS-rebinding limitation. Preserve token confidentiality, OAuth state/PKCE and signing requirements. See [security review](SECURITY_REVIEW.md).

## Tests and documentation

Tests call production modules and protect observable outcomes. Native Node tests require no Jest. Shared sync scenarios cover both JS and Kotlin implementations. Keep the suite below 200 cases; consolidate similar cases. Network/player adapters may be substituted at real external boundaries. Use coverage and targeted mutations to assess assertions.

Start with [README](README.md), [protocol schema](docs/protocol-schema.md), [privacy policy](docs/PRIVACY_POLICY.md), [compliance review](docs/THIRD_PARTY_COMPLIANCE_REVIEW.md) and [design system](design-system/README.md). Preserve licenses and security findings. Future decomposition/type work is listed in [TODO](TODO.md).

For this cleanup, follow root PLAN.md while present. Commit by completed step and publish on the dedicated fork branch. Upstream synchronization remains outside this task.
