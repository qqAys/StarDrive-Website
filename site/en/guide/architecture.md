---
source: docs/ARCHITECTURE.md
description: "StarDrive runs as a single Python process. NiceGUI handles page events and FastAPI serves the application’s HTTP endpoints."
---

# Architecture

StarDrive runs as a single Python process. NiceGUI handles page events and FastAPI serves the application’s HTTP endpoints.

<Diagram />

## Authorization and state

Startup wires routes, applies Alembic migrations and loads the active profile and theme. Sessions, signed capabilities and API JWTs serve different purposes. HTTP handlers and UI callbacks enforce authorization separately. The internal routes are not a public third-party API.

SQLModel maps accounts, profiles and link records to SQLite. NiceGUI persists session-related data and the Service URL. The secret protects sessions, signatures and stored credentials. Admin link operations recheck the actor, role and session version inside a database transaction.

## Storage and transport

The registry resolves the active provider. The provider constructs a backend scoped to the authenticated user. The manager exposes optional multipart signing and download signing. A missing capability falls back to relay.

For direct uploads the server lists parts, checks numbers, sizes and ETags, verifies conflicts and quota and performs completion. Visitor uploads use the relay and validate their target again before commit.

Guest previews use a server-side record scoped to the current dialog and browser. Each request, including a range request, checks the session and target again. Closing the dialog or changing files revokes the record.

## Workspace and deployment limits

The Vue table handles selection and menus. Python resolves submitted paths against the current page. Larger directories use an iterator and temporary SQLite index. Full sorting or filtering can require a complete scan.

Active profile state, callbacks and in-flight transfers belong to one process. Keep a single instance. Restarting cannot resume an interrupted upload.
