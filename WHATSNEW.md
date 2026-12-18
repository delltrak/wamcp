# What's new

A short, user-facing summary per version of wamcp (upstream:
[delltrak/wamcp](https://github.com/delltrak/wamcp)). Every change is in
[CHANGELOG.md](CHANGELOG.md); the tools are in
[docs/TOOLS.md](docs/TOOLS.md).

## Unreleased (upstream `main`)

**New**
- Group status for a group's members (`wa_send_group_status`), call links
  (`wa_create_call_link`), timed pins, OTP authentication templates on the
  Cloud API (`wa_send_otp`).
- Scheduled sends (one-shot, daily, weekly, monthly), an optional operations
  dashboard at `/dashboard`, optional fixed auto-reply.
- Optional PostgreSQL storage (`WA_DATABASE_URL`; SQLite stays the default),
  opt-in OAuth for remote MCP clients, optional outbound proxy (`WA_PROXY_URL`).
- Community administration (16 tools), Chatwoot inbox bridge, n8n community
  nodes, more webhooks (instance lifecycle, group roster, labels).
- Stickers from PNG, JPG, GIF, WebP and short MP4.
- Account restrictions, more Channel (newsletter) tools, business profile and
  product editing, poll voting, event cancellation, V4 group invites, contact
  and privacy tools, and Cloud API templates, CTA buttons and Flows.

**Changed**
- Group, community and Channel writes are off unless
  `WA_GROUP_WRITES_ENABLED=true`.
- Baileys presence appears online only around outgoing messages and typing.
- Sign-in hardening (backoff, no event-loop blocking) and safer webhook
  delivery logging.
- Baileys looks up the current WhatsApp Web version instead of using a fixed
  one.
- MIT `LICENSE` file, a shorter README and reference docs split by topic under
  `docs/` (195 tools are listed in [docs/TOOLS.md](docs/TOOLS.md)).

**What you need to do**
- Set `WA_GROUP_WRITES_ENABLED=true` if you relied on group or Channel write
  tools.

## 2.0.0 (2026-09-18)

**Changed**
- Security: Baileys 7.0.0-rc14 and drizzle-orm 0.45.2 for published
  vulnerabilities.
- Tool arguments are validated as strict: an unknown argument is refused.
- Fixes: large media no longer kills the stdio transport, eight of ten
  resources were unreachable, the Cloud API channel can be configured.

**What you need to do**
- **Breaking:** Node.js 24 or newer.
- Remove any extra argument your client sends to a tool; it is now refused.

## 1.1.1 (2026-03-02)

**Changed**
- MCP notifications work: the server declares the `logging` capability and
  uses `whatsapp/*` method names.

## 1.1.0 (2026-02-28)

**New**
- Baileys 7 with LID support, `wa_search_contact`, `wa_get_messages` and
  message persistence in SQLite.

## 1.0.0 (2026-02-28)

**New**
- First release: WhatsApp over MCP with Baileys and Cloud API channels;
  tools for instances, messages, chats, groups, contacts, profile, status,
  calls and Channels; resources and real-time notifications.
