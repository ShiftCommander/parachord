# Remaining decomposition work

The `.axe` authoring pipeline, renderer bundle, extracted page/component modules and correctness lint are implemented. Source files are under `plugins-src/`, `src/renderer/` and `main-process/`.

The remaining work is incremental extraction of renderer state domains and main-process handlers. Preserve React global loading, module-level React-qualified hooks, stable page props/handlers, ref-backed asynchronous callbacks and the existing IPC contracts. Validate each extraction with behavior tests and the renderer build.

Preserve plugin manifest/implementation parity through `npm run axes:check`. Avoid broad formatting and rewrites of the renderer entry point. This document describes future work outside the cleanup task.
