# Configuration

Copy `.env.example` to `.env` and configure. Leave the new HTTP auth settings unset to keep the current URLs and the existing API key behavior. Remote MCP OAuth is documented in [docs/mcp-oauth.md](mcp-oauth.md).

| Variable                    | Default                  | Description                              |
| --------------------------- | ------------------------ | ---------------------------------------- |
| `WA_TRANSPORT`              | `http`                   | `http` (Streamable HTTP) or `stdio`      |
| `WA_MCP_API_KEY`            | —                        | Bearer token or `x-api-key`. Unset = no API key |
| `WA_BASIC_AUTH`             | —                        | Comma-separated `user:password` accounts, or a `$scrypt$` verifier. Unset = no Basic Auth |
| `WA_BASE_PATH`              | —                        | Prefix for `/mcp`, `/health`, webhooks, dashboard, and OAuth routes, for example `/wamcp` |
| `WA_MCP_OAUTH_ENABLED`      | `false`                  | Embed an OAuth 2.1 authorization server for the MCP endpoint |
| `WA_MCP_OAUTH_ISSUER_URL`   | —                        | Public HTTPS issuer. Required when OAuth is enabled; its path must match `WA_BASE_PATH` |
| `WA_MCP_OAUTH_RESOURCE_URL` | issuer origin + base path + `/mcp` | Canonical MCP resource URL checked on every token |
| `WA_MCP_OAUTH_DB_PATH`      | `data/oauth.db`          | SQLite file for OAuth clients and token hashes. Separate from the WhatsApp database. Mode 0600. Back up the sibling `oauth.db.mac` key with it; losing the key signs every session out. Existing parent directories are not chmodded |
| `WA_MCP_OAUTH_DCR`          | `open`                   | `open` or `disabled`. `disabled` turns off dynamic client registration |
| `WA_MCP_OAUTH_REDIRECT_HOST_ALLOWLIST` | —           | Comma-separated redirect hostnames or reverse-DNS native schemes. Unset allows every valid redirect |
| `WA_TRUST_PROXY`            | —                        | CIDR list. `X-Forwarded-For` is honored only when the socket peer matches. Unset uses the socket address |
| `WA_DASHBOARD_ENABLED`      | `false`                  | Serve `GET /dashboard`. Requires `WA_TRANSPORT=http` and `WA_DASHBOARD_USERS` |
| `WA_DASHBOARD_USERS`        | —                        | Required when the dashboard is enabled. Comma-separated `user:password` entries |
| `WA_MCP_PORT`               | `3000`                   | HTTP server port                         |
| `WA_REDIS_URL`              | `redis://localhost:6379` | Redis for BullMQ queues                  |
| `WA_LOG_LEVEL`              | `info`                   | `debug` \| `info` \| `warn` \| `error`   |
| `WA_DATABASE_PATH`          | `data/whatsapp.db`       | SQLite database path when `WA_DATABASE_URL` is empty; in Docker this resolves under `/app` |
| `WA_DATABASE_URL`           | empty                    | Optional `postgres://` or `postgresql://` URL. Empty keeps SQLite at `WA_DATABASE_PATH` |
| `WA_BAILEYS_HISTORY_SYNC_MAX_MESSAGES` | `100` | Maximum messages requested per chat by automatic and on-demand history fetches (1–10000) |
| `WA_DATA_DIR`               | `wa-data` in Compose     | Optional absolute host directory mounted at `/app/data`; unset preserves the existing named volume |
| `WA_SCHEDULER_ENABLED`      | `false`                  | Allow scheduled sends. While false, nothing is queued. Pause and cancel still work |
| `WA_SCHEDULER_MISSED_POLICY` | `skip`                  | `skip` drops occurrences missed during downtime; `send` queues that occurrence once on resume |
| `WA_SCHEDULER_MAX_ACTIVE`   | `100`                    | Maximum active, paused, and running schedules per instance |
| `WA_BAILEYS_RATE_LIMIT`     | `20`                     | Messages/min per Baileys instance        |
| `WA_PROXY_URL` | — | Optional Baileys outbound proxy URL (`socks5`, `socks5h`, `http`, or `https`) with an explicit port. Unset or empty keeps a direct connection |
| `WA_CLOUD_RATE_LIMIT`       | `80`                     | Messages/min per Cloud API instance      |
| `WA_MESSAGE_RETENTION_DAYS` | `30`                     | Auto-delete old messages                 |
| `WA_AUTO_RECONNECT`         | `true`                   | Auto-reconnect on disconnect             |
| `WA_BAILEYS_APPEND_NOTIFY_WINDOW_HOURS` | `24` | Fallback eligibility window for offline append messages when no watermark exists |
| `WA_BAILEYS_APPEND_NOTIFY_MAX_PER_BATCH` | `100` | Maximum offline append `message.received` events emitted per Baileys batch |
| `WA_BAILEYS_HEALTH_WATCHDOG_MS` | `180000` | Interval between Baileys application health probes; two consecutive failures end the socket for normal reconnect |
| `WA_BAILEYS_EVENT_BUFFER_STALL_MS` | `60000` | Time a Baileys event buffer may remain active after connect before the watchdog flushes it |
| `WA_APP_STATE_WRITES_ENABLED` | `false`                 | Enable protected Baileys app-state patches and remaining gated account/server changes |
| `WA_GROUP_WRITES_ENABLED` | `false` | Enable Baileys group, community, and Channel server writes without enabling app-state patches |
| `WA_GROUP_STATUS_ENABLED` | `false` | Enable `wa_send_group_status`. Off by default. Not an app-state write |
| `WA_GROUP_STATUS_VIDEO_ENABLED` | `false` | Allow `type: video` on `wa_send_group_status`. Also requires `WA_GROUP_STATUS_ENABLED=true` |
| `WA_GROUP_STATUS_MIN_INTERVAL_MS` | `1500` | Minimum delay between group-status posts per instance. `0` disables spacing |
| `WA_GROUP_HISTORY_ON_JOIN` | `false` | Automatically DM a new member a local group-history digest after a `GROUP_PARTICIPANT_ADD` stub authored by this account; requires `WA_GROUP_WRITES_ENABLED=true`. Only `true` or `false` |
| `WA_GROUP_HISTORY_ON_JOIN_COUNT` | `50` | Integer count of local messages in automatic digests, clamped to `25`–`100`. Any other value fails startup |
| `WA_APP_STATE_MIN_INTERVAL_MS` | `1500` | Minimum delay between app-state write attempts per instance; accepts `0` to disable spacing |
| `WA_PRESENCE_MODE` | `on_activity` | Baileys presence policy: `on_activity` marks online around sends and typing/recording indicators; `always` preserves the legacy behavior |
| `WA_PRESENCE_IDLE_SECONDS` | `30` | Seconds after activity before Baileys presence returns to unavailable; must be a positive integer no greater than `2147483` |
| `WA_MARK_ONLINE_ON_CONNECT` | `false` | In `always` mode, mark the Baileys account online when its socket connects; `on_activity` forces this off |
| `WA_PRESENCE_PULSE_ENABLED` | `false` | Briefly mark connected Baileys accounts available inside a daily window. Cloud API is skipped |
| `WA_PRESENCE_PULSE_TIMES_PER_DAY` | `2` | How many pulses to place in the window (1–12), with at least 15 minutes offline between them |
| `WA_PRESENCE_PULSE_MINUTES` | `5` | How long each pulse stays available (1–15 minutes) |
| `WA_PRESENCE_PULSE_WINDOW` | `08:00-22:00` | Wall-clock window in `WA_PRESENCE_PULSE_TZ`. Must be `HH:MM-HH:MM` and end after it starts |
| `WA_PRESENCE_PULSE_TZ` | process `TZ`, or the server zone | IANA time zone for the pulse window. A container without `TZ` runs in UTC |
| `WA_AUTO_REJECT_CALLS`      | `false`                  | Automatically reject incoming one-to-one Baileys call offers |
| `WA_STATUS_MAX_RECIPIENTS`  | `256`                    | Maximum recipients per Baileys status; excess recipients are truncated and reported |
| `WA_AUTO_READ`              | `false`                  | `on_fetch` marks incoming messages read when fetched; `on_receive` marks them read on arrival |
| `WA_AUTO_REPLY_ENABLED`     | `false`                  | Queue one fixed reply for incoming private messages. Other `WA_AUTO_REPLY_*` values are validated only when this is `true` |
| `WA_AUTO_REPLY_TEXT`        | —                        | Reply text. Required and non-blank when auto-reply is enabled; at most 4000 characters |
| `WA_AUTO_REPLY_COOLDOWN_HOURS` | `24`                  | Minimum delay between auto-replies to the same contact (1–8760 hours). Stored in the database. Groups share one key |
| `WA_AUTO_REPLY_MAX_AGE_SECONDS` | `180`               | Skip messages with no timestamp or older than this (30–3600) |
| `WA_AUTO_REPLY_IGNORE_JIDS` | —                        | Chats or senders to skip. Domain suffixes match the chat and, in a group, the sender. Exact entries also match aliases |
| `WA_AUTO_REPLY_GROUPS`      | `false`                  | Also auto-reply in groups. Status broadcasts and hosted chats are never answered |
| `WA_AUTO_REPLY_RATE_PER_MINUTE` | `6`                 | Maximum auto-replies per instance each rolling minute (1–30) |
| `WA_AUTO_REPLY_INSTANCES`   | all instances            | Optional comma-separated instance ids. Blank replies on every instance |
| `WA_AUTO_MARK_PLAYED`       | `false`                  | After a stored incoming audio message is transcribed, send a played receipt. `wa_mark_played` stays available either way |
| `WA_MEDIA_CACHE_MAX_MB`     | `500`                    | Media cache size limit                   |
| `WA_MEDIA_DOWNLOAD_DIR`     | `data/media-downloads`   | Dedicated directory for downloaded files; separate from Baileys session data |
| `WA_MEDIA_DOWNLOAD_MAX_BYTES` | `26214400` (25 MB)     | Maximum size for received media downloads; base64 mode is capped at 5 MB |
| `WA_MEDIA_FFMPEG_PATH`      | `ffmpeg` from `PATH`     | Optional ffmpeg executable for stickers, GIFs, and opt-in compression |
| `WA_MEDIA_FFMPEG_TIMEOUT_MS` | `60000`                 | Conversion timeout in milliseconds |
| `WA_MEDIA_COMPRESS`         | `false`                  | Compress `wa_send_image` and `wa_send_video` before sending. `true` or `false` only |
| `WA_MEDIA_IMAGE_MAX_EDGE`   | `600`                    | Longest edge for a compressed image, from 16 to 4096 |
| `WA_MEDIA_IMAGE_QUALITY`    | `75`                     | JPEG quality for a compressed image, from 1 to 100 |
| `WA_MEDIA_VIDEO_MAX_EDGE`   | `720`                    | Longest edge for a compressed video, from 16 to 4096 |
| `WA_MEDIA_VIDEO_CRF`        | `28`                     | libx264 CRF for a compressed video, from 0 to 51 |
| `WA_TRANSCRIPTION_ENABLED`  | `false`                  | Enable transcription and audio notifications |
| `WA_TRANSCRIPTION_API_KEY`  | —                        | API key for the transcription endpoint   |
| `WA_TRANSCRIPTION_BASE_URL` | `https://api.openai.com/v1` | OpenAI-compatible API base URL           |
| `WA_TRANSCRIPTION_MODEL`    | `whisper-1`               | Transcription model                      |
| `WA_TRANSCRIPTION_LANGUAGE` | —                        | Optional ISO-639-1 language hint         |
| `WA_TRANSCRIPTION_MAX_MB`   | `16`                      | Maximum audio input size in MB           |
| `WA_TRANSCRIPTION_TIMEOUT_MS` | `60000`                 | Transcription and media download timeout |
| `TRANSCRIPTION_CONCURRENCY` | `2`                       | Concurrent incoming audio downloads and transcriptions |
| `WA_TTS_ENABLED`            | `false`                  | Enable outgoing voice-note synthesis |
| `WA_TTS_PROVIDER`           | `elevenlabs`             | Synthesis provider registry selection |
| `WA_TTS_API_KEY`            | —                        | ElevenLabs API key |
| `WA_TTS_DEFAULT_VOICE_ID`   | —                        | Default provider voice ID; can be overridden per call |
| `WA_TTS_MODEL`              | `eleven_v3`              | Default ElevenLabs model ID |
| `WA_TTS_LANGUAGE`           | —                        | Optional language code |
| `WA_TTS_OUTPUT_FORMAT`      | `opus_48000_64`          | Provider audio output format |
| `WA_TTS_MAX_CHARS`          | `5000`                   | Maximum input text length |
| `WA_TTS_BASE_URL`           | `https://api.elevenlabs.io` | Provider API host, including residency hosts |
| `WA_TTS_TIMEOUT_MS`         | `60000`                  | Timeout for provider requests, ffmpeg conversion, and PTT waveform decoding |
| `TTS_CONCURRENCY`           | `2`                      | Maximum concurrent TTS synthesis and ffmpeg conversions |
| `WA_TTS_FFMPEG_PATH`        | `ffmpeg` from `PATH`     | ffmpeg executable for conversion, chunk joining, and PTT waveform decoding |
| `WA_CLOUD_WEBHOOK_SECRET`   | —                        | Signing secret for the `x-hub-signature-256` header on `POST /cloud-webhook` |
| `WA_CLOUD_VERIFY_TOKEN`     | —                        | Token for Meta's webhook GET verification handshake |
| `WA_EVENT_WEBHOOK_URL` | — | Single outgoing destination; unset disables it |
| `WA_EVENT_WEBHOOKS` | — | JSON array of destinations; use instead of `URL` for multiple routines |
| `WA_EVENT_WEBHOOK_PRESET` | — | `grok-bot` uses compact message and lifecycle payloads with incoming-message filters |
| `WA_EVENT_WEBHOOK_EVENTS` | `message.received` | Comma-separated events to forward |
| `WA_EVENT_WEBHOOK_IGNORE_FROM_ME` | `true` | Ignore messages sent by this instance |
| `WA_EVENT_WEBHOOK_IGNORE_JIDS` | — | Exact JIDs, chat-only `@` wildcards, or one `*` in the user part (#140). Case-insensitive. Unset forwards every chat |
| `WA_EVENT_WEBHOOK_HEADERS` | — | Additional request headers as a JSON object of string values |
| `WA_EVENT_WEBHOOK_AUTH_HEADER` / `WA_EVENT_WEBHOOK_AUTH_VALUE` | — | Authentication header name and value; Grok Bot defaults the name to `X-Grok-Bot-Key` when its preset is enabled |
| `WA_EVENT_WEBHOOK_SECRET` | — | HMAC-SHA256 signing secret; adds timestamp and signature headers |
| `WA_WEBHOOK_DEBOUNCE_MS` | `0` | Per-chat incoming message batch window; new messages restart it |
| `WA_WEBHOOK_DEBOUNCE_MAX_MS` | `30000` | Maximum wait from the first message, from 0 to 300000 ms |
| `WA_EVENT_WEBHOOK_DEBOUNCE_MS` | `0` | Legacy destination-wide event batch window, from 0 to 30000 ms |
| `WA_EVENT_WEBHOOK_ALLOW_HTTP` | `false` | Permit the HTTP scheme; public-host validation still applies |
| `WA_EVENT_WEBHOOK_QUEUE_PREFIX` | Host/deployment hash | BullMQ namespace; share across replicas and use a different value per deployment |
| `WA_EVENT_WEBHOOK_TIMEOUT_MS` | `10000` | Per-request timeout in milliseconds |
| `WA_EVENT_WEBHOOK_RETRY_ATTEMPTS` | `5` | BullMQ delivery attempts, including the first attempt |
| `WA_EVENT_WEBHOOK_RETRY_DELAY_MS` | `1000` | Initial exponential retry delay in milliseconds |
| `WA_CHATWOOT_ENABLED` | `false` | Opt in to Chatwoot inbound sync and WhatsApp delivery of agent replies |
| `WA_CHATWOOT_URL` | — | Chatwoot base URL. Required when Chatwoot is enabled |
| `WA_CHATWOOT_TOKEN` | — | Chatwoot API access token. Required when Chatwoot is enabled |
| `WA_CHATWOOT_ACCOUNT_ID` | — | Numeric Chatwoot account id. Required when Chatwoot is enabled |
| `WA_CHATWOOT_INBOX_ID` | — | Numeric API-channel inbox id. Required when Chatwoot is enabled |
| `WA_CHATWOOT_WEBHOOK_SECRET` | — | Shared secret for `POST /chatwoot/webhook`. Required when Chatwoot is enabled |
| `WA_CHATWOOT_IGNORE_JIDS` | — | Comma-separated JID filter (exact, `@domain`, or `*` wildcard) |
| `WA_CHATWOOT_INSTANCE_ID` | — | Limit sync and agent replies to one instance |
| `WA_CHATWOOT_ALLOW_HTTP` | `false` | Permit an `http` Chatwoot URL. Private hosts stay blocked |
| `WA_CHATWOOT_ALLOW_PRIVATE_URL` | `false` | Permit a private Chatwoot host. Metadata and link-local addresses stay blocked. Attachment downloads still only use that host |
| `WA_CHATWOOT_ALLOW_LEGACY_SECRET` | `false` | Accept `?secret=` and the older Chatwoot secret headers |
| `WA_CHATWOOT_BLOCK_GROUP_REPLIES` | `false` | Drop agent replies whose destination is a group |
| `WA_CHATWOOT_TIMEOUT_MS` | `10000` | Chatwoot HTTP timeout, from 1 to 120000 ms |
| `WA_REQUIRE_EVENT_WEBHOOK` | `false` | Exit on startup when no global or per-instance event webhook is configured, or the event set is empty. One instance webhook satisfies this for the process |
| `WA_EVENT_WEBHOOK_INSTANCE_MERGE_GLOBAL` | `false` | When false, an instance webhook replaces global destinations for that instance. When true, the instance URL is added; a duplicate URL is delivered once |
| `WA_INSTANCE_WEBHOOK_TOOLS_ENABLED` | `false` | Register `wa_set_instance_webhook`, `wa_get_instance_webhook`, and `wa_delete_instance_webhook` |
| `WA_INSTANCE_WEBHOOK_ALLOWED_HOSTS` | unset | Comma-separated hosts allowed by `wa_set_instance_webhook` |
| `WA_VERSION_CHECK`          | `true`                   | Daily WhatsApp Web version check         |


> The Baileys outbound proxy (`WA_PROXY_URL`) is documented in the [README](../README.md#baileys-outbound-proxy).

### Message history and backups

When an instance has no stored messages, a new Baileys socket asks for full history and accepts
`FULL` history-sync notifications. Every message received in `messaging-history.set` is stored
idempotently. If a chat has no local messages but a new message arrives with an anchor, WA MCP also
requests older history for that chat. `WA_BAILEYS_HISTORY_SYNC_MAX_MESSAGES` sets the request count
for those automatic fetches and caps the existing `wa_fetch_message_history` tool. Its default is
100 messages per chat. The `wa_fetch_message_history` response includes `limit` and `capped` so
callers can see when the requested count was reduced to the configured maximum.

Baileys 7.0.0-rc14 does not provide a count option for its initial full-history sync. That sync is
available when the phone sends it while linking a companion device. Restoring an existing session
does not force the phone to resend full history; on-demand recovery needs at least one known message
as an anchor. Keep a database backup to preserve history across reinstalls. Automatic recovery
preserves the saved session.

The SQLite database also contains the Baileys authentication keys, so backing it up preserves the
session. The existing Docker named volume `wa-data` and default database path remain unchanged. To
keep `.env`, the database, and the session together in an external directory, set an absolute host
path for `WA_DATA_DIR` in the Compose environment file and use that file with Compose. For example,
copy the current `.env` to `/srv/wamcp-data/.env`, set `WA_DATA_DIR=/srv/wamcp-data` there, then run:

```bash
mkdir -p /srv/wamcp-data
cp .env /srv/wamcp-data/.env
docker compose --env-file /srv/wamcp-data/.env up -d
```

The external directory is mounted at `/app/data`; the application keeps using
`WA_DATABASE_PATH=data/whatsapp.db` inside the container. Leaving `WA_DATA_DIR` unset continues to
use the current named volume. When moving an existing named-volume installation, copy its database
to the external directory before switching the mount.

The scripts use SQLite's online `.backup` API, which includes committed WAL contents. Run them on
the host with the database path, backup directory, and environment file. The backup writes
`whatsapp.db.backup` (or the configured database filename plus `.backup`) and copies `.env` into
that directory when the source exists. These files contain WhatsApp authentication credentials and
keys: they are created with mode `0600`, must be treated as secrets, and must not be committed or
shared.

```bash
./scripts/backup.sh /srv/wamcp-data/whatsapp.db /srv/wamcp-data /srv/wamcp-data/.env
```

Restore only after stopping every WA MCP container/process and disconnecting or turning off the
original WhatsApp session. Restore refuses to proceed while the database is locked or a `-wal` file
exists. `--force` permits a restore when a `-wal` file exists, but the database lock check still
applies. Before replacing an existing database, the script writes a private
`<database>.pre-restore-<timestamp>` copy beside it.

Restore after reinstalling, with the application and original session stopped:

```bash
./scripts/restore.sh /srv/wamcp-data/whatsapp.db /srv/wamcp-data /srv/wamcp-data/.env
docker compose --env-file /srv/wamcp-data/.env up -d
```

For a local installation, omit the arguments to use `WA_DATABASE_PATH` (default
`data/whatsapp.db`), the database directory as the backup directory, and `.env` from the project
directory for backup. A restore with no explicit environment-file argument writes the saved `.env`
to the database directory (normally `data/.env`) rather than the current working directory. Restore
replaces the database atomically after an integrity check. Add `--force` to the restore command only
when intentionally overriding a leftover WAL file, for example:

```bash
./scripts/restore.sh /srv/wamcp-data/whatsapp.db /srv/wamcp-data /srv/wamcp-data/.env --force
```

### PostgreSQL

Leave `WA_DATABASE_URL` empty to keep using SQLite at `WA_DATABASE_PATH`. Setting a
`postgres://` or `postgresql://` URL stores instances, messages, contacts, groups, and the Baileys
auth keys in that database, including instance webhooks, auto-reply cooldowns, group-history
deduplication, and scheduled sends. The main SQLite file is not opened, moved, or migrated on startup.
OAuth authorization data remains in its separate local SQLite `oauth.db`; `WA_DATABASE_URL` and
the copy command do not move it. Keep that file on persistent storage when OAuth is enabled.

`npm run db:migrate` applies the SQLite Drizzle migrations when the URL is empty, and applies the
Postgres schema when it is set. Postgres records that baseline in `schema_migrations`. The files in
`drizzle/` are SQLite-only: Postgres never runs them. A pull request that adds a table or column
must update `src/db/schema-sql.ts` in the same change (and `src/db/schema.ts`). `npm run db:generate`
does not update that script. The SQLite copy inserts only columns that exist on both sides, so an
extra SQLite column is skipped instead of aborting the copy.

To copy an existing SQLite database, including the session, stop wa-mcp and run the copy **once**,
before the first process that boots with `WA_DATABASE_URL` set:

```bash
WA_DATABASE_PATH=data/whatsapp.db \
WA_DATABASE_URL=postgres://USER:PASSWORD@127.0.0.1:5432/wamcp \
npm run db:migrate-to-postgres
```

The command refuses to run without a Postgres URL. It reads SQLite (a consistent snapshot, including
the WAL) and inserts rows into an empty Postgres database. It does not delete the SQLite file and
does not pair the WhatsApp account again. Start wa-mcp with the same `WA_DATABASE_URL` only after
that copy finishes. A later run is refused when `instances` or `auth_keys` already has rows: copying
again would replace the live Baileys session with the older SQLite snapshot. `--force` truncates
the application tables in Postgres and then loads the snapshot. `TRUNCATE ... CASCADE` also empties
tables that reference those tables. It does not merge leftover rows.
Do not rerun the copy to refresh Postgres.

Postgres queries run off the Node.js event loop, so a remote database or a history sync does not
freeze Baileys, HTTP, or BullMQ. Each statement fails after 10 seconds instead of hanging. A dropped
connection is retried once only for a read (`SELECT`, `EXPLAIN`, `SHOW`, `TABLE`, `VALUES`) that is
not inside an open transaction. Writes are not retried. Text sort order follows the database
collation (often `en_US.UTF-8`) rather than SQLite's binary order. Create the cluster with
`LC_COLLATE=C` when you need that binary order. Integers above 2^53 are returned as strings. NUL
bytes in text are stripped, because Postgres rejects them.

`npm run db:migrate` for SQLite needs a checkout that has drizzle-kit installed. The production
image has neither `tsx` nor `scripts/`. Apply the Postgres schema inside the image with the compiled
CLI, and run the SQLite Drizzle migrate from a host checkout:

```bash
docker compose run --rm \
  -e WA_DATABASE_URL=postgres://USER:PASSWORD@postgres:5432/wamcp \
  wa-mcp node dist/db/migrate-cli.js
```

The copy CLI is compiled to `dist/db/migrate-to-postgres-cli.js`. Mount the SQLite file when you run
it in the container. From a checkout, `npm run db:migrate-to-postgres` remains the normal command.

Back up Postgres with `pg_dump` while the server can stay up. The dump contains auth keys: mode
`0600`, treat it as a secret, and do not commit it. The backup and restore scripts need `node` on
the host. They write a temporary `.pgpass` file and pass the database URL to `node` through the
environment, so the password is not a process argument. The scripts run on the host; the runtime
image does not include `pg_dump`.

```bash
./scripts/postgres-backup.sh "$WA_DATABASE_URL" /srv/wamcp-backups
```

Restore only after stopping WA MCP. The default restore loads a custom-format dump into the target
database. `--force` drops existing objects in that database first:

```bash
./scripts/postgres-restore.sh /srv/wamcp-backups/wamcp-postgres-YYYYMMDDTHHMMSSZ.dump "$WA_DATABASE_URL"
```

Docker Compose does not start Postgres unless you opt in, and it does not publish `5432`. wa-mcp
reaches `postgres:5432` on the Compose network. A published Docker port is reachable past ufw; if a
host tool needs the database, add `127.0.0.1:5432:5432` in a Compose override. Set
`POSTGRES_PASSWORD` before starting the profile (there is no default password):

```bash
POSTGRES_PASSWORD='choose-a-password' \
WA_DATABASE_URL=postgres://USER:PASSWORD@postgres:5432/wamcp \
docker compose --profile postgres up -d
```

The named volume `wa-data` and `WA_DATABASE_PATH` stay in place for SQLite installs. The Postgres
service waits until `pg_isready` succeeds, and wa-mcp does not require that service when the
profile is off.

Baileys may emit an incoming offline message delivered as an `append` once when its timestamp is
after the instance's last disconnect (or last connect) or latest stored message. When those timestamps
are unavailable, `WA_BAILEYS_APPEND_NOTIFY_WINDOW_HOURS` provides the fallback window. History-sync
messages, messages sent by this account, status broadcasts, protocol updates, and duplicate message IDs
are not emitted. While connected, the health watchdog sends a Baileys `fetchStatus` USync probe at
the configured interval. Successful probes and inbound message, receipt, or presence events count
as healthy; raw websocket frames do not. Two consecutive failed probes end the socket and let automatic
reconnect handle the connection. If Baileys' event buffer stays active longer than
`WA_BAILEYS_EVENT_BUFFER_STALL_MS`, the watchdog flushes it to release held events; if it remains
active at the next check, the socket ends and follows the normal reconnect flow. A non-logout
close drops the dead socket immediately. Reconnect delays grow from 1s to 30s and then stay at 30s
until the connection opens, `disconnect()` is called, or WhatsApp logs the session out (a session
that never paired stops after 10 attempts). The stored
status remains `disconnected` while no socket is live, and `connecting` only while one is. The
maintenance health check still retries disconnected instances that have connected before, and it
also recovers a `connecting` status older than 2 minutes when the adapter has no live socket and the
instance connected before.
Connection close and reconnect logs include the disconnect reason, status code, and offline duration.
A Baileys `ev.process` batch that throws is logged and discarded. The events in that batch are not replayed; later batches are still processed.

`wa_send_sticker` accepts PNG, JPG, GIF, WebP, and short MP4 URLs or base64. PNG, JPG, GIF, and
MP4 inputs are converted to 512x512 WebP with transparent padding. A GIF or MP4 stays animated
unless `animated` is false. MP4 stickers are read from a private temporary file and trimmed to 10
seconds, including files whose `moov` atom follows `mdat`. Static stickers are limited to
100 KB and animated stickers to 500 KB. Static WebP files that are not 512x512 are normalized with
ffmpeg; animated WebP files pass through only when they are already 512x512, since ffmpeg cannot
safely resize animated WebP. Send a GIF or short MP4 to convert an animated sticker to 512x512.
Correctly sized WebP files pass through unchanged within their size limit. `wa_send_gif` converts
GIF or MP4 input to silent H.264 MP4 and sends it with native GIF playback on Baileys. Cloud API
does not support the GIF playback option.

`wa_send_image` and `wa_send_video` send the original media unless compression is requested.
`WA_MEDIA_COMPRESS=false` is the default. Set it to `true`, or pass `compress: true` on the call,
to re-encode before sending. `hd: true` always sends the original, including when compression is
otherwise enabled. `hd: true` and `compress: false` do not read the numeric compression settings.
Those settings are validated only when a message is actually compressed. Compressed images become
JPEG and are scaled so the longest edge is at most `WA_MEDIA_IMAGE_MAX_EDGE` (default 600) at
`WA_MEDIA_IMAGE_QUALITY` (default 75). PNG files with transparency are left unchanged, because JPEG
has no alpha channel. Compressed videos become H.264/AAC MP4, scaled to `WA_MEDIA_VIDEO_MAX_EDGE`
(default 720) at `WA_MEDIA_VIDEO_CRF` (default 28). Video compression and MP4 sticker conversion
read the input from a private temporary file, so an MP4 whose `moov` atom follows `mdat` still
decodes. If ffmpeg fails, or the compressed result is not smaller, the original input is sent and
the failure is logged. These calls need ffmpeg with `mjpeg` for images and `libx264` plus `aac`
for videos. Sticker conversion needs `libwebp` and `libwebp_anim`. The Docker image installs
Alpine `ffmpeg`, which provides those encoders. Sharp and the libwebp command-line tools are not
used. On a host install, use `ffmpeg` from `PATH` or set `WA_MEDIA_FFMPEG_PATH`.

`wa_download_media` locates a received media message by `messageId` and optional `chatId`. File
mode saves it under `WA_MEDIA_DOWNLOAD_DIR` and returns a path; base64 mode returns inline data and
is capped at 5 MB (or the lower `WA_MEDIA_DOWNLOAD_MAX_BYTES` value). The default download ceiling
is 25 MB. Incoming path separators, `..` traversal sequences, and control characters are stripped
from filenames; each saved path gets a generated unique ID and is verified to stay in the download
directory.

`WA_AUTO_READ` accepts `false`, `on_fetch`, or `on_receive`. Invalid values disable automatic
read receipts and produce a warning. Automatic receipts never delay message delivery or tool
responses; receipt failures are logged. Played receipts are separate. `wa_mark_played` is always
available and sends a played receipt for stored incoming audio, voice notes (PTT), and video on
Baileys, including in groups when `participant` or the stored sender is present. Receipts are sent
only to `@s.whatsapp.net`, `@lid`, and `@g.us` chats, plus optional `@hosted` and `@hosted.lid`
chats. Status broadcasts and newsletters are rejected. Nothing is marked
played automatically unless `WA_AUTO_MARK_PLAYED=true`. That flag defaults to `false`. When it is
`true`, a successful transcription of a stored incoming audio message also sends a played receipt
for that chat, without delaying the transcription text. The transcription result is kept if that
receipt fails. `WA_AUTO_MARK_PLAYED` must be `true` or
`false`; any other value stops startup with an error that names the variable.

`WA_AUTO_REPLY_ENABLED` defaults to `false`, which disables auto-reply. The other
`WA_AUTO_REPLY_*` variables are validated only when it is `true`, so a bad value does not stop
startup while the feature is off. Set it to `true` and set `WA_AUTO_REPLY_TEXT` to a non-blank
text of at most 4000 characters to queue that exact text for incoming private messages that carry
real content: text, image, video, audio, document, sticker, location, contact, poll, event, or
album, and only when the text, caption, or media is non-empty. Reactions, empty messages, protocol
and stub messages, edits, and revokes are skipped. `WA_AUTO_REPLY_GROUPS` defaults to `false`; set
it to `true` to also reply inside groups. Status broadcasts (`status@broadcast` and any
`@broadcast` chat), newsletters, and `@hosted` / `@hosted.lid` chats are never answered. Messages
sent by the same account are ignored, including when the chat or sender is that account's own
phone or LID. An incoming message whose text equals the configured reply is ignored so two
accounts with the same text cannot loop. Messages with a missing or zero timestamp, or older than
`WA_AUTO_REPLY_MAX_AGE_SECONDS` (default 180, allowed 30–3600), are skipped so a reconnect does
not answer the offline backlog.

`WA_AUTO_REPLY_IGNORE_JIDS` skips matching chats and senders. A device suffix such as `:12` is
removed before matching, and the user part and the domain are matched separately. An entry without
`@`, such as `5577*` or a bare phone number, matches only `@s.whatsapp.net`, including the phone
JID resolved from an `@lid`. A domain suffix such as `@lid`, `@s.whatsapp.net`, or `@g.us`
matches the chat itself, and in a group it also matches the sender. It does not match the other
identity in a PN/LID pair, so `@lid` leaves a phone chat alone. An exact JID still matches every
alias. Accepted domains are `s.whatsapp.net`, `lid`,
`g.us`, `broadcast`, `newsletter`, `hosted`, and `hosted.lid`. An entry that cannot match, such
as `s.whatsapp.net` without `@` or `abc@xyz`, is rejected at startup. The same private contact is
not answered again until `WA_AUTO_REPLY_COOLDOWN_HOURS` has passed (default 24, allowed 1–8760).
That cooldown is stored in the database under one contact key, the phone JID when it is known, so
`@s.whatsapp.net` and `@lid` aliases share it and it remains after a restart. In a group the key
is the group JID, so one reply covers every sender in that group. Each instance also
stops after `WA_AUTO_REPLY_RATE_PER_MINUTE` replies in a rolling minute (default 6, allowed 1–30).
`WA_AUTO_REPLY_INSTANCES` is an optional comma-separated list of instance ids; blank means every
instance. Replies go through the normal outbound queue. Cooldowns are persisted after the queue
accepts a reply, and a failed enqueue releases its in-process reservation and rate slot. Queue
acceptance does not confirm delivery. A process crash between enqueue and persistence can allow
another reply; multi-process coordination and real-account behavior have not been validated. In `on_activity` presence mode each
auto-reply is an outgoing message, so the account is shown online briefly and then returns to
unavailable after the idle timeout. Invalid values, when the feature is enabled, stop startup
with an error that names the variable and the accepted range. Leaving the feature disabled does
not send a reply, even when `WA_AUTO_REPLY_TEXT` is set.

`WA_PRESENCE_MODE` accepts `on_activity` or `always`. In `on_activity`, Baileys sends one global
`unavailable` update after each connection opens, switches to global `available` before an outgoing
message or typing/recording indicator, and returns to unavailable after `WA_PRESENCE_IDLE_SECONDS`
without activity. The idle timeout must be a positive integer no greater than `2147483` seconds,
the maximum whole-second timeout supported by Node.js timers. In-flight sends and composing or
recording indicators pause the idle timer until they settle. Explicit `available` presence requests use the same idle timeout. This mode takes
precedence over `WA_MARK_ONLINE_ON_CONNECT` and forces Baileys' `markOnlineOnConnect` socket option
to `false`. In `always`, presence changes are left to Baileys and explicit presence tools, and
`WA_MARK_ONLINE_ON_CONNECT` retains its existing behavior. Presence update failures are logged but
do not block outgoing messages. Incoming messages and webhook delivery do not change presence.

`WA_PRESENCE_PULSE_ENABLED` defaults to `false`. Set it to `true` to mark each connected Baileys
account available `WA_PRESENCE_PULSE_TIMES_PER_DAY` times (default 2) for
`WA_PRESENCE_PULSE_MINUTES` (default 5) inside `WA_PRESENCE_PULSE_WINDOW` (default `08:00-22:00`).
The window is wall-clock time in `WA_PRESENCE_PULSE_TZ`. When that variable is unset, the window
uses the process time zone (`TZ`) or the server's local zone. The Docker image and Compose file
do not set `TZ`, so a container otherwise runs in UTC; set `TZ` or `WA_PRESENCE_PULSE_TZ` (for
example `America/Bahia`) to follow a local clock. An invalid IANA name is rejected. Each start is
placed at random in that window, including on days when daylight-saving time changes the UTC
offset. Pulses cannot overlap: the next one starts at least 15 minutes after the previous one
ends, and every pulse ends by the window's end. Times per day must be an integer from 1 to 12.
Minutes must be an integer from 1 to 15. The window must be `HH:MM-HH:MM` and end after it starts
on the same day. A schedule that cannot fit those pulses and gaps is rejected. Invalid values stop
startup with an error that names the variable and the accepted range. The scheduler checks about
once a minute and logs one short line when a pulse starts. An instance that disappears is removed
from that day's plan on the next check. A spring-forward day whose real span can no longer hold
the pulses is skipped with a warning, and the next day is planned again. Restarting the process
plans the day again. Slots that start within 3 minutes of startup are skipped, so a restart does
not immediately repeat a pulse; later slots in the new plan can still run. It does not change
`WA_MARK_ONLINE_ON_CONNECT`. In `on_activity`, that
option stays forced off and the idle timeout does not end a pulse early; an explicit `unavailable`
presence request does. A send or typing indicator that is still active when the pulse ends keeps
the existing idle timer, which then returns the account to unavailable. Otherwise the pulse sends
unavailable when it ends. In `always` with `WA_MARK_ONLINE_ON_CONNECT=true` the account is already
online, so the scheduler does not pulse and logs that once at startup. Otherwise a pulse sends
global available only when the account is not already explicitly available, and it sends
unavailable at the end only when that pulse itself made the account available. An explicit
`available` presence request stays in effect. The pulse uses normal presence updates, not
app-state writes, and Cloud API instances are skipped.

Failed `unavailable` updates retry every 5 seconds while the same socket remains connected,
even after the scheduled slot ends. No new pulse starts during cleanup. New activity can
resume control through its idle timer; disconnect cancels the pending pulse wait and retries.
Pulse, retry, and scheduler timers do not keep the process alive during shutdown. Presence
updates remain best-effort: a persistent connection failure can delay the visible offline
state. Real-account behavior is unverified, and this feature offers no protection against
account restrictions.


`WA_APP_STATE_WRITES_ENABLED` accepts `true` or `false` and defaults to `false`. It enables
`wa_archive_chat`, `wa_pin_chat`, `wa_mute_chat`, `wa_delete_chat`, `wa_clear_chat`,
`wa_mark_chat_unread`, `wa_star_message`, `wa_create_label`, `wa_edit_label`, `wa_delete_label`,
`wa_add_chat_label`, `wa_remove_chat_label`, `wa_add_message_label`, `wa_remove_message_label`,
`wa_update_profile_name`, `wa_create_quick_reply`, `wa_edit_quick_reply`, and
`wa_delete_quick_reply`, along with catalog product changes, private disappearing timers, default
disappearing-mode privacy changes, and existing group/community/Channel operations that share the
app-state write gate. App-state writes are serialized per instance and spaced by
`WA_APP_STATE_MIN_INTERVAL_MS`. Before dispatch, the adapter checks the open authenticated socket,
the current app-state key and stored key, then resyncs the target collection. A write is refused if
Baileys reports a sync, decode, missing-key, or hash-verification problem, or if the collection does
not have a positive version and 128-byte hash. After a successful patch, the adapter resyncs once
and warns if the local version did not advance. It does not retry a failed patch automatically.

`WA_GROUP_WRITES_ENABLED` also defaults to `false`. Set it to `true` to enable group creation,
membership/settings, invite and join-request operations, community changes, Channel follow and
management operations, and group member-label changes. Member labels are self-assigned by the
connected account; those protocol-message updates are queued and rate limited per instance. Other
operations use Baileys group/community IQs, newsletter MEX calls, or message queries rather than
app-state patches. This flag does not enable chat, profile, business-label, quick-reply, or catalog
writes. `WA_APP_STATE_WRITES_ENABLED=true` continues to enable app-state and the existing
group/server operations that share that gate; member-label tools specifically require
`WA_GROUP_WRITES_ENABLED=true`. Read-only metadata, invite details, pending-request listings,
catalog reads, order reads, blocklist, and About calls remain available.
Normal message sends, read receipts, and app-state reads/resyncs remain available as well.

`wa_send_group_history_to_member` is a workaround for Baileys rc14's lack of WhatsApp's native
recent-history sharing for new group members. It reads up to 100 latest local messages, skips
revoked, view-once, individually disappearing, and unverifiable raw rows (widening the read until that many shareable messages remain or 1,000
rows are scanned), truncates each line to 400 characters, and queues at most 5 chunks. When
more than one chunk is queued they are numbered `(2/4)`. If the cap is reached, the oldest
messages are left out with a `…mais N` note and the newest are sent in chronological order. The participant must be a current member, matched by phone
number (PN) or LID in group metadata; the direct message goes to the PN when one is known. A group
whose `ephemeralDuration` is greater than 0 is refused so disappearing messages are not copied into
a permanent chat. If a later chunk fails to enqueue, the response still reports the `chunksSent`
already accepted. Each queued delivery rechecks current membership and unchanged source content;
received revocations, deletions, and edits are persisted before those checks. Queue acceptance does
not confirm delivery. See the delivery and restart limits above and in the API reference.

`WA_GROUP_HISTORY_ON_JOIN=true` enables the same digest and also requires
`WA_GROUP_WRITES_ENABLED=true`. Both variables are strict: `WA_GROUP_HISTORY_ON_JOIN` accepts only
`true` or `false`, and `WA_GROUP_HISTORY_ON_JOIN_COUNT` must be an integer (clamped to 25–100).
Any other value fails startup. rc14 does not buffer `group-participants.update`, so that event
arrives before the buffered `messages.upsert` and cannot be correlated with it. Automatic sends
use `messages.upsert` (`notify` or offline `append`, not `messaging-history.set`): `messageStubType` `GROUP_PARTICIPANT_ADD`, `key.participant` or
`participantAlt` equal to this account's LID or PN, and targets in `messageStubParameters`. The
stub id is stored in `group_history_sends` before the direct messages are queued, so a copy
delivered again after reconnect is not sent twice. Invite stubs
(`GROUP_PARTICIPANT_INVITE`) and `GROUP_PARTICIPANT_ADD_REQUEST_JOIN` are ignored, as are other
admins' stubs and self-targets. rc14's participant update has no reason, and an `add` notification
is stored as `GROUP_PARTICIPANT_ADD`. An approved join request that arrives as that stub, authored
by this account, cannot be distinguished from a direct add and will be sent.

For `wa_mark_chat_unread`, archive, delete, and clear ranges, the adapter uses up to three recent
stored raw message keys, keeps their original PN/LID addressing, and converts their timestamps to
Unix seconds. The patch index uses the newest raw key's `remoteJid` so it matches that address.
Rows without a valid raw key are skipped; the operation is refused when no usable message remains.
Star and unstar also require the stored raw message key.

Issue #71 is consistent with a stale or partial app-state base: [Baileys PR #2456](https://github.com/WhiskeySockets/Baileys/pull/2456)
changed sync to skip undecryptable records rather than abort the whole collection. In rc14, resync
can log and return after it parks a collection or skips records, while `appPatch` proceeds using
the locally stored version and hash. A patch encoded on a divergent base can desynchronize the
account. The preflight reduces this risk, but it cannot prove server state in every case. Test
enabled writes on a disposable WhatsApp number first; no real-number verification has been
performed for this change.

Baileys status stories go to the account's own normalized JID and known individual contacts by
default. Each status tool accepts an optional `statusJidList` of phone numbers or individual JIDs
to restrict the audience; the account's own JID is always included. The default recipient cap is
256. Larger audiences are truncated to the cap, and the tool response includes `recipientCount`,
`messageId`, `omittedRecipientCount`, and a warning. Pass `messageId` to `wa_get_status_viewers` to
list read or played receipts observed by this server. Status stories are not supported by the Cloud API.
Deleting a status reuses the recipients saved when it was posted; `wa_delete_message` also accepts
an optional `statusJidList` for `status@broadcast`. For older statuses without a saved audience, it
uses the account's own JID and known individual contacts.

See [Audio transcription](audio-transcription.md) for tool examples and event behavior.
See [Text-to-speech voice notes](tts.md) for setup, voice selection, model options, and cost notes.
See [Baileys presence](baileys-presence.md) for online status configuration.
See [Passkey pairing and ARM images](passkey-and-arm.md) for what Baileys rc14 cannot do yet and how the image is published.

