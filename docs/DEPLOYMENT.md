# Deployment and operations

## Operations dashboard

`WA_DASHBOARD_ENABLED` defaults to `false`. Set it to `true` only with `WA_TRANSPORT=http` and `WA_DASHBOARD_USERS`. The value is one `user:password` pair, or several pairs separated by commas. Each password must be at least 12 characters. Passwords may contain colons and cannot contain commas. Leading and trailing spaces are trimmed.

```bash
WA_DASHBOARD_ENABLED=true
WA_DASHBOARD_USERS=operator:replace-with-a-long-password
```

Open `http://<host>:3000/dashboard`. The browser asks for that username and password. Without them the server returns `401`. When the flag is off, `/dashboard` does not exist and returns `404`, the same as any other unknown path. Basic authentication repeats the password on every request, so terminate TLS in front of the server before exposing the page. The process does not redirect to HTTPS by itself. Failures are counted per address and username, and again per address across usernames. Eight wrong `Authorization` headers in 15 minutes return `401`. Further guesses return `429`. A correct login does not clear failures, so polling does not give an attacker on the same address a new set of guesses. While an address or username is limited, the password is checked at most once per 60 seconds. Anyone who shares that address, including an attacker, can take that one check. Other guesses are rejected before the password is compared. A username that signed in during the last 15 minutes skips the address total and the process-wide cap until that username fails again. Eight failures of that same username still limit it. The process rejects further failed password checks after 60 in a minute. Successful checks are not counted. During a distributed attack, a correct login from a username that has not signed in during the last 15 minutes can also return `429`. A request with no `Authorization` header is the browser login challenge and is not counted. The limit uses the socket address, with IPv6 grouped by `/64`, so clients that share a proxy share that counter.

The page shows connection health, each instance's state, last connect and disconnect, webhook configuration, dropped events, recent delivery successes and failures, and recent channel events. It does not show webhook URLs, tokens, header values, or signing secrets. Cloud webhook settings appear only as yes/no configured flags. Its API calls are relative to the page URL, so the same handler can be mounted under a path prefix.

The only write action is `POST /dashboard/api/instances/{instanceId}/pairing` for an existing Baileys instance that has never registered. The dashboard does not create instances. An instance whose stored credentials are already registered, whose credential record does not say `registered: false`, or whose state is `connected`, is left untouched: the dashboard does not connect it, request a pairing code, or load a QR. Pairing requires `Content-Type: application/json` even when the body is empty, and the server rejects a cross-site `Sec-Fetch-Site` or an `Origin` that does not match `Host`. Port 80 matches an `http` origin with no port, and port 443 matches `https` the same way. When nginx proxies the page, set `proxy_set_header Host $host;`. The default `$proxy_host` is the upstream address, so the browser origin does not match and pairing returns 403. `X-Forwarded-Proto` is not trusted. The scheme is compared only when the socket to this process is TLS; a TLS terminator that speaks plain HTTP to the process skips that check. It also does not send messages, log out, delete, or restart instances. `WA_DATABASE_PATH`, the Baileys auth keys, and the Compose volume stay where they are.

**HTTP routing.** The shared listener serves the dashboard at `WA_BASE_PATH + "/dashboard"`. Login limits use the trusted-proxy address rules from `WA_TRUST_PROXY`, including IPv6 `/64` buckets; without that setting, forwarded addresses are ignored. Dashboard credentials and pairing CSRF checks remain independent of MCP OAuth. The Chatwoot webhook also follows `WA_BASE_PATH`.


## Docker

### Production

```bash
docker compose up -d
```

Services:

- **wa-mcp** — The MCP server on port `3000`. The image installs `ffmpeg` for sticker conversion and optional image/video compression (`libwebp`, `libwebp_anim`, `mjpeg`, `libx264`, `aac`). Sharp is not installed.
- **redis** — BullMQ backend with AOF persistence

The GitHub Container Registry image is one manifest list for `linux/amd64` and `linux/arm64`.
Branch, version, and `sha-*` tags are unchanged: a pull on either machine selects its platform.
The image build loads the `better-sqlite3` musl prebuild and runs `ffmpeg` on each platform.
Database path, Baileys auth files, and the `wa-data` volume are unchanged. Details and the passkey
finding are in [Passkey pairing and ARM images](passkey-and-arm.md).

### Health Check

```bash
curl http://localhost:3000/health
```

```json
{
  "status": "ok",
  "uptime": 3600,
  "instances": { "total": 3, "connected": 2, "disconnected": 1 },
  "version": "2.0.0",
  "webhook": {
    "configured": false,
    "destinationCount": 0,
    "eventCount": 1,
    "authConfigured": false,
    "warnings": ["not_configured"]
  }
}
```

### Resource Requirements

| Instances | RAM    | CPU      | Disk  |
| --------- | ------ | -------- | ----- |
| 1–5       | 256 MB | 0.5 vCPU | 1 GB  |
| 5–20      | 512 MB | 1 vCPU   | 5 GB  |
| 20–50     | 1 GB   | 2 vCPU   | 10 GB |

## Upgrade / reinstall checklist

1. Back up `.env`, the data directory, and Docker volumes before reinstalling.
2. After bringing it up, verify with `docker exec wa-mcp env | grep WA_EVENT_WEBHOOK`.
3. Trigger a test delivery and confirm it arrives.

