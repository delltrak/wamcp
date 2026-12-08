# Architecture


```
┌─────────────────────────────────────────────┐
│              AI Agent Runtime               │
│    (Google ADK, Grok Bot, LangChain, ...)   │
└──────────────────┬──────────────────────────┘
                   │  MCP Streamable HTTP
┌──────────────────▼──────────────────────────┐
│              WA MCP Server                  │
│                                             │
│  ┌────────────────────────────────────────┐ │
│  │  Layer 1 — MCP Transport (HTTP/stdio) │ │
│  ├────────────────────────────────────────┤ │
│  │  Layer 2 — MCP Core                   │ │
│  │ 195 Tools │ 10 Resources │ 28 Events │ │
│  ├────────────────────────────────────────┤ │
│  │  Layer 3 — Services                   │ │
│  │  Instance Manager │ Queue │ Dedup     │ │
│  ├────────────────────────────────────────┤ │
│  │  Layer 4 — Channel Abstraction        │ │
│  │  ┌──────────────┐ ┌────────────────┐  │ │
│  │  │   Baileys    │ │   Cloud API    │  │ │
│  │  │  (WebSocket) │ │    (HTTPS)     │  │ │
│  │  └──────────────┘ └────────────────┘  │ │
│  └────────────────────────────────────────┘ │
│    SQLite or Postgres     BullMQ (Redis)    │
└─────────────────────────────────────────────┘
                   │
                   ▼  WebSocket / HTTPS
          WhatsApp Servers
```

### Dual-Channel Design

|            | Baileys                  | Cloud API                |
| ---------- | ------------------------ | ------------------------ |
| Protocol   | WhatsApp Web (WebSocket) | Meta Official (HTTPS)    |
| Auth       | QR Code / Pairing Code   | Access Token             |
| Cost       | Free                     | Per-conversation pricing |
| Compliance | Unofficial               | Meta-approved            |
| Best for   | Dev, testing, low volume | Production, enterprise   |

Both backends implement the same `ChannelAdapter` interface. Your agent doesn't know or care which one is active — the tools work identically.


## Project structure

```
src/
├── index.ts                     # Entry point (HTTP/stdio)
├── constants.ts                 # Defaults and limits
├── server/mcp.ts                # MCP server setup
├── server/dashboard.ts          # Optional operations dashboard
├── tools/                       # 🔧 195 MCP tools (18 files)
├── resources/                   # 📖 10 MCP resources (8 files)
├── notifications/events.ts      # 📡 28 event types
├── channels/
│   ├── channel.interface.ts     # ChannelAdapter contract
│   ├── baileys/                 # Baileys implementation
│   └── cloud-api/               # Cloud API implementation
├── services/
│   ├── instance-manager.ts      # Instance lifecycle
│   ├── message-queue.ts         # BullMQ rate limiting
│   ├── chatwoot.ts              # Optional Chatwoot API-channel bridge
│   ├── dedup.ts                 # Message deduplication
│   ├── media.ts                 # Media handling
│   └── transcription.ts         # Speech-to-text provider
├── tts/                         # Text-to-speech provider interface and registry
├── db/
│   ├── schema.ts                # Drizzle table definitions
│   ├── client.ts                # SQLite or Postgres connection
│   ├── executor.ts              # Async drivers, timeouts, reconnect
│   ├── async-session.ts         # Async Drizzle session for both drivers
│   ├── schema-sql.ts            # Runtime schema for both drivers
│   ├── migrate-cli.ts           # db:migrate (compiled into the image)
│   ├── migrate-to-postgres-cli.ts
│   └── sqlite-to-postgres.ts    # One-shot SQLite copy
├── schemas/                     # Zod validation (10 files)
└── types/                       # TypeScript definitions
integrations/
└── n8n-nodes-wamcp/             # Private n8n community nodes (not published)
```


## Roadmap

- [x] **Phase 1** — Foundation: Baileys adapter, text messaging, QR auth, instance management
- [x] **Phase 2** — Full messaging: all media types, dedup, reactions, edits, forwards
- [x] **Phase 3** — Groups, contacts, profile, status/stories, newsletters
- [x] **Phase 4** — Cloud API adapter: dual-channel unified interface
- [x] **Phase 5** — Hardening: error recovery, CI/CD, tests, docs, v1.0 release
- [x] **Phase 6** — Baileys v7 upgrade, LID support, contact sync, message persistence

