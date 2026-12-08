# Integrations

Chatwoot and n8n are optional and do not change `WA_EVENT_WEBHOOK_*` delivery.

### Chatwoot

`WA_CHATWOOT_ENABLED=false` by default. While it is false, WhatsApp messages are not copied to Chatwoot and `POST /chatwoot/webhook` stays a 404, so agent replies are not sent.

When enabled, incoming WhatsApp messages create or reuse a contact and conversation in a Chatwoot API inbox. An agent reply on that inbox is queued to WhatsApp after the Chatwoot signature matches and `inbox_id` equals `WA_CHATWOOT_INBOX_ID`. `WA_CHATWOOT_IGNORE_JIDS` drops selected chats in both directions. Setup, the signed webhook, and the multi-instance source id are documented in [docs/chatwoot.md](chatwoot.md).

### n8n

`integrations/n8n-nodes-wamcp` is a private community-node package with a webhook trigger and send actions (`text`, `image`, `audio`, `document`) plus instance status. Install it from that folder; it is not published to npm. The example flow in `integrations/n8n-nodes-wamcp/examples/reply-on-message.json` listens for `message.received` and sends a text reply. Point the existing event webhook at the trigger URL. See [integrations/n8n-nodes-wamcp/README.md](../integrations/n8n-nodes-wamcp/README.md).

