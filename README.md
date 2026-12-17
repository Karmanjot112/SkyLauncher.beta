# SkyLauncher Beta 0.1
**Your Minecraft. Your Sky.**

A Windows-focused Minecraft Java launcher foundation using Electron, React, TypeScript, Vite and SQLite.

## Implemented in this first source drop
- Secure Electron window defaults: context isolation on, Node integration off, sandbox on.
- Restricted preload API and validated IPC inputs.
- SQLite local persistence and local Minecraft profile CRUD.
- First-launch welcome choice: Import Existing Data / Start Fresh / Skip.
- Standard-path launcher location detection (locations are hints, not proof of launcher identity).
- Java executable detection.
- Conservative import preview. Unknown last-used dates are excluded; file creation/modification times are not treated as proof of recent gameplay.
- Subscription display with agreed prices and Under Development labels.

## Not implemented yet
Microsoft/Xbox/Minecraft authentication, entitlement verification, official version metadata installer, complete Minecraft launch pipeline, loader installation, Modrinth/CurseForge integrations, reliable launcher-specific last-played metadata, cloud backend, payment processing, and production admin services.

The importer intentionally refuses all generic `.minecraft` candidates while last-used metadata is unknown. This preserves the strict 12-day rule instead of guessing.

## Requirements
Node.js 22+, npm, Windows 10/11 x64 for final packaging.

## Run
```bash
npm install
npm run dev
```

## Build Windows installer
```bash
npm run build
```
Installer output is configured in `release/`. Native SQLite modules may require Electron dependency rebuilding. A successful web build alone does not prove Minecraft launches; validate the desktop application and launch pipeline on Windows before distribution.
