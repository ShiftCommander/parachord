# Incremental type checking

TypeScript is installed. `npm run typecheck` checks `protocol-url.js` using `allowJs` and `checkJs`. The renderer is bundled by esbuild from `src/renderer/app.js`.

Further migration is a proposed workstream: expand JSDoc types and checks module by module, preserving CommonJS and renderer global exports. Select the next production module, type its public contract, run lint/types and its behavioral tests, then expand the scope. Keep each change independently reviewable.
