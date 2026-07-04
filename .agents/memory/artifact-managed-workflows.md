---
name: Artifact-managed workflows vs hand-created workflows
description: Newly registered artifacts (via the artifacts skill) already have their own dev workflows auto-created; don't duplicate them with configureWorkflow.
---

When an artifact is registered (e.g. a react-vite web app or an api service), the platform auto-creates its own workflow named like `artifacts/<dir-name>: <service-name>` (taken from the `[[services]]` `name` in `.replit-artifact/artifact.toml`), already wired with the correct `PORT`/`BASE_PATH` env vars for that service.

**Why:** Manually calling `configureWorkflow` with a guessed name and the raw `pnpm --filter ... run dev` command creates a second, competing workflow that fails immediately with `PORT environment variable is required but was not provided` — the artifact-injected env vars only flow through the auto-created workflow.

**How to apply:** Before creating a workflow for a new/edited artifact, check `.replit-artifact/artifact.toml` for the actual service name and use `restart_workflow` on `artifacts/<dir>: <service>` instead of `configureWorkflow`. If you already created a duplicate, `removeWorkflow` it and restart the real one.
