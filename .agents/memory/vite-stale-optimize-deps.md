---
name: Vite stale dep pre-bundle causing "Invalid hook call"
description: Browser shows "Invalid hook call" / "Cannot read properties of null (reading 'useContext')" from a library like framer-motion right after HMR updates, even though only one copy of React exists in the pnpm store.
---

Symptom: browser console shows `Invalid hook call` or `useContext` on `null` from a UI/animation library (e.g. framer-motion), right after Vite HMR events like "hot updated: /src/App.tsx".

This is usually a stale Vite `optimizeDeps` pre-bundle in `<artifact>/node_modules/.vite`, not an actual duplicate-React-version problem — confirm by checking `node_modules/.pnpm` only has one `react@` and one `<library>@` entry before assuming a real dependency conflict.

**Why:** In this pnpm-workspace setup, each artifact resolves to the same single React version via the pnpm store, so version-mismatch is rarely the real cause. The error surfaces after a design/subagent pass touches App.tsx or adds new libraries mid-dev-session, when Vite's cached dep graph goes stale.

**How to apply:** `rm -rf artifacts/<name>/node_modules/.vite` then restart the artifact's dev workflow before spending time debugging "multiple React copies" theories.
