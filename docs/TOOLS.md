# Tools and resources

WA MCP exposes **195 tools** and **10 resources**. 192 tools are always registered; three
per-instance webhook tools are added when `WA_INSTANCE_WEBHOOK_TOOLS_ENABLED=true`. All tools use the
`wa_` prefix. For parameters and responses see [API_REFERENCE.md](API_REFERENCE.md).

Native OTP delivery is available through `wa_send_otp` on Cloud API instances with an approved
AUTHENTICATION template. The backend supplies and validates the code; WAMCP queues it encrypted,
rejects groups, and does not automatically retry an uncertain send. Set `WA_OTP_ENCRYPTION_KEY`
(a private 32-byte key encoded as 64 hex characters). The delivery deadline is separate from code
validity and the template's expiry footer. Baileys does not support native authentication templates.
See [OTP delivery](otp.md).

## 🛠️ Tools

The tables below list the tools by domain.
See [channel discovery and send tracking](channel-discovery.md) for capability checks, authentication-template discovery and safe queued-job inspection.
`WA_INSTANCE_WEBHOOK_TOOLS_ENABLED=true` adds the three #142 instance webhook tools.

<details>
<summary>📋 <strong>Instance Management</strong> (10 tools, plus 3 when enabled)</summary>

| Tool                       | Description                      |
| -------------------------- | -------------------------------- |
| `wa_create_instance`       | Create a new WhatsApp connection |
| `wa_connect_instance`      | Connect (generates QR code)      |
| `wa_disconnect_instance`   | Gracefully disconnect            |
| `wa_delete_instance`       | Permanently remove instance      |
| `wa_restart_instance`      | Disconnect + reconnect           |
| `wa_get_channel_capabilities` | Inspect implemented features, requirements and channel limitations |
| `wa_get_instance_status`   | Read lifecycle status for one or all instances |
| `wa_get_qr_code`           | Get QR as base64 (Baileys)       |
| `wa_get_pairing_code`      | Get pairing code (Baileys)       |
| `wa_set_cloud_credentials` | Set Cloud API token              |
| `wa_set_instance_webhook`  | Set this instance's event webhook |
| `wa_get_instance_webhook`  | Read this instance's event webhook |
| `wa_delete_instance_webhook` | Remove this instance's event webhook |

</details>

<details>
<summary>💬 <strong>Messaging</strong> (35 tools)</summary>

| Tool                   | Description             |
| ---------------------- | ----------------------- |
| `wa_send_text`         | Send text message       |
| `wa_list_authentication_templates` | Discover Cloud authentication templates and exact locales |
| `wa_get_job_status` | Read retained queue outcomes, real message IDs and observed receipt counts |
| `wa_send_otp`          | Native Cloud API authentication template |
| `wa_send_image`        | Send image with caption; optional compression |
| `wa_send_video`        | Send video with caption; optional compression |
| `wa_send_ptv`          | Send a round video note (Baileys) |
| `wa_send_sticker`      | Convert PNG, JPG, GIF, WebP, or short MP4 to a sticker |
| `wa_send_gif`          | Send a GIF as a looping MP4 (Baileys) |
| `wa_send_audio`        | Send audio; Baileys `ptt=true` adds waveform and duration when available |
| `wa_send_document`     | Send file / document    |
| `wa_download_media`    | Save received media or return base64 |
| `wa_send_location`     | Send GPS location       |
| `wa_send_live_location` | Send a live location (Baileys) |
| `wa_send_contact`      | Send vCard contact      |
| `wa_send_poll`         | Create a poll           |
| `wa_get_poll_results`  | Read decrypted poll votes (Baileys) |
| `wa_send_reaction`     | React with emoji        |
| `wa_send_link_preview` | Send URL with preview   |
| `wa_forward_message`   | Forward a message       |
| `wa_edit_message`      | Edit sent message       |
| `wa_delete_message`    | Delete message          |
| `wa_pin_message`       | Pin a message for 24h, 7d, or 30d (default 7d) |
| `wa_send_view_once`    | Send view-once media    |
| `wa_send_presence`     | Show typing / recording / paused |
| `wa_subscribe_presence` | Subscribe to contact or group presence updates (Baileys) |
| `wa_send_group_mention_all` | Native group @all (Baileys); participant list only if native @all is unavailable |
| `wa_send_buttons`      | Send reply buttons (Cloud API) or a text fallback (Baileys) |
| `wa_send_list`         | Send a selectable list (Cloud API) or a text fallback (Baileys) |
| `wa_send_media_album`  | Send an image album (Baileys) |
| `wa_reply_privately_to_group_message` | DM a stored group-message author (Baileys) |
| `wa_get_message_receipts` | List locally observed per-participant receipts (Baileys) |
| `wa_get_message_reactions` | List locally observed reactions (Baileys) |
| `wa_mark_read`         | Mark messages as read   |
| `wa_mark_played`       | Mark stored incoming audio, voice, or video as played (Baileys; always available) |

</details>

<details>
<summary>⏰ <strong>Scheduled sends</strong> (5 tools)</summary>

| Tool                   | Description                                                                 |
| ---------------------- | --------------------------------------------------------------------------- |
| `wa_schedule_message` | Store a one-shot or daily/weekly/monthly send. Default timezone `America/Bahia` |
| `wa_list_scheduled`   | List schedules for an instance                                              |
| `wa_pause_scheduled`  | Pause an active schedule                                                    |
| `wa_resume_scheduled` | Resume a paused schedule                                                    |
| `wa_cancel_scheduled` | Cancel a schedule so it is not sent                                         |

Schedules use the selected application database: SQLite at `WA_DATABASE_PATH` (default `data/whatsapp.db`), or PostgreSQL when `WA_DATABASE_URL` is set. Existing SQLite paths and Docker volumes stay in place. `WA_SCHEDULER_ENABLED=false` by default: create and resume refuse, the worker does not run, and nothing is queued. Pause and cancel still work, so overdue rows can be stopped before the worker is turned on. Listing still works. When the gate is on, a due send is handed to the same per-instance BullMQ limiter as `wa_send_text` (`WA_BAILEYS_RATE_LIMIT` / `WA_CLOUD_RATE_LIMIT`). A catch-up backlog is not enqueued faster than that per-minute limit. Rows that do not fit stay active. If they were on time when held, their due time moves to that moment so the wait is not later treated as a missed run. Rows that were already late still follow the missed-run policy.

`scheduledAt` is an RFC3339 instant at most one year ahead. The recipient is a phone number (stored as `<digits>@s.whatsapp.net`) or a group JID. `status@broadcast` and `@newsletter` are rejected. Daily, weekly, and monthly repeats use that instant's wall clock in the schedule timezone. The timezone is an IANA name (`America/Bahia` when omitted) and is stored in canonical form (`america/bahia` becomes `America/Bahia`). Names that resolve to UTC are stored as `UTC`, including `UTC`, `GMT`, `UCT`, `Zulu`, `Etc/UTC`, and `Etc/GMT`. Numeric offsets such as `+03:00`, abbreviations such as `EST`, and `Etc/*` zones that do not resolve to UTC (such as `Etc/GMT+3`) are rejected. Sends that share a due time are claimed in due time, then creation time, then insertion order. The first weekly or monthly run is the first matching weekday or day of month at or after `scheduledAt`, not `scheduledAt` itself when that civil day does not match. Weekly `weekdays` are `0` (Sunday) through `6` (Saturday). Monthly `dayOfMonth` uses the last day of a short month. Each instance can hold `WA_SCHEDULER_MAX_ACTIVE` schedules that are active, paused, or running (default 100). Recurring rows stay in that count until they are cancelled or finish. Text is supported, as are image, video, audio, document, and sticker inputs (HTTPS or base64, same rules as immediate sends).

**Missed runs.** A due time less than 2 minutes old is on time and is sent, including after a short restart. Older than that, `WA_SCHEDULER_MISSED_POLICY` applies:

- `skip` (default): do not send the missed occurrence. A one-shot becomes `skipped`. A recurring schedule moves to the next future slot. If none remains, it is `completed`.
- `send`: enqueue the missed occurrence once, then move a recurring schedule to the next slot after now. Downtime does not produce one message per missed day.

A row stays `running` while its outbound job is waiting, sending, or retrying. Only a completed queue job increases `occurrenceCount`; terminal failure marks a one-shot `failed` or advances a recurring schedule without consuming its success limit. The job identity is persisted before enqueueing and reconciled after restart. An ambiguous enqueue response is never submitted again: if no job can be found after the lease expires, the occurrence fails conservatively. Errors before enqueueing retry up to 5 times, 30 seconds apart. The ordinary queue's provider retries still apply, so exactly-once delivery is not guaranteed across provider timeouts. Real-account validation remains pending.

</details>

<details>
<summary>🎙️ <strong>Audio Transcription</strong> (1 tool)</summary>

| Tool                  | Description                                                |
| --------------------- | ---------------------------------------------------------- |
| `wa_transcribe_audio` | Transcribe an incoming audio message or direct audio input |

</details>

<details>
<summary>🔊 <strong>Text-to-speech</strong> (3 tools)</summary>

| Tool                  | Description                                                  |
| --------------------- | ------------------------------------------------------------ |
| `wa_send_voice`       | Synthesize and queue a WhatsApp voice note                   |
| `wa_tts_list_voices`  | List voices from the configured provider                     |
| `wa_tts_preview`      | Return generated OGG/Opus audio as base64 without sending it |

</details>

<details>
<summary>💭 <strong>Chat Management</strong> (11 tools)</summary>

| Tool              | Description              |
| ----------------- | ------------------------ |
| `wa_get_messages` | Get chat message history |
| `wa_list_chats` | List cached chats with assigned labels |
| `wa_archive_chat` | Archive / unarchive      |
| `wa_pin_chat`     | Pin / unpin chat         |
| `wa_mute_chat`    | Mute / unmute            |
| `wa_delete_chat`  | Delete chat              |
| `wa_clear_chat`   | Clear chat history       |
| `wa_mark_chat_unread` | Mark a chat unread (Baileys) |
| `wa_star_message` | Star / unstar a message (Baileys) |
| `wa_fetch_message_history` | Fetch older stored chat history (Baileys) |
| `wa_set_disappearing_messages` | Set a private-chat timer: off, 24h, 7d, or 90d |

</details>

<details>
<summary>🔎 <strong>Message Search</strong> (1 tool)</summary>

| Tool | Description |
| ---- | ----------- |
| `wa_search_messages` | Search local messages by text, dates, sender, and chat |

</details>

<details>
<summary>🏷️ <strong>WhatsApp Business Labels</strong> (8 tools)</summary>

| Tool | Description |
| ---- | ----------- |
| `wa_list_labels` | List locally stored labels |
| `wa_create_label` | Create a label |
| `wa_edit_label` | Rename or recolor a label |
| `wa_delete_label` | Delete a label |
| `wa_add_chat_label` / `wa_remove_chat_label` | Apply or remove a label on a chat |
| `wa_add_message_label` / `wa_remove_message_label` | Apply or remove a label on a message |

</details>

<details>
<summary>📅 <strong>WhatsApp Events</strong> (2 tools)</summary>

| Tool | Description |
| ---- | ----------- |
| `wa_send_event` | Send a dated event with optional location or call link |
| `wa_get_event_responses` | Read locally stored responses to an event |

</details>

<details>
<summary>👥 <strong>Groups</strong> (28 tools)</summary>

| Tool                           | Description                   |
| ------------------------------ | ----------------------------- |
| `wa_list_groups`               | List groups and account role  |
| `wa_get_group_info`            | Get group metadata and members |
| `wa_export_group_participants` | Export participants as CSV in the data directory (`contactsTruncated` when the name lookup stops at 5000 identities) |
| `wa_group_set_member_label`     | Set this account's group member label (Baileys, gated, queued) |
| `wa_group_remove_member_label`  | Remove this account's group member label (Baileys, gated, queued) |
| `wa_get_group_invite_info`     | Read invite metadata before joining (Baileys) |
| `wa_create_group`              | Create group                  |
| `wa_create_group_from_group`   | Create a group from another group's members |
| `wa_group_add_participants`    | Add members                   |
| `wa_send_group_history_to_member` | Send recent local group history to a member's DM (Baileys, gated, queued) |
| `wa_group_remove_participants` | Remove members                |
| `wa_group_promote`             | Promote to admin              |
| `wa_group_demote`              | Demote from admin             |
| `wa_group_update_subject`      | Change group name             |
| `wa_group_update_description`  | Change description            |
| `wa_group_update_settings`     | Change settings               |
| `wa_group_leave`               | Leave group                   |
| `wa_group_get_invite_code`     | Get invite link               |
| `wa_group_revoke_invite`       | Revoke invite link            |
| `wa_send_group_invite_message` | Send a group invite card (Baileys) |
| `wa_group_join`                | Join via invite code          |
| `wa_group_toggle_ephemeral`    | Toggle disappearing messages  |
| `wa_group_handle_request`      | Approve / reject join request |
| `wa_group_list_join_requests`  | List pending join requests (Baileys) |
| `wa_group_update_picture`      | Set group picture (Baileys)   |
| `wa_group_remove_picture`      | Remove group picture (Baileys) |
| `wa_group_join_approval_mode`  | Set join-request approval mode (Baileys, gated write) |
| `wa_group_member_add_mode`     | Set who can add members (Baileys, gated write) |

Group-history digests require current PN/LID membership and skip revoked, view-once,
disappearing, and unverifiable stored messages. The worker revalidates membership and source
content before each chunk. `chunksSent` means queued, not delivered. Automatic join sharing
is off by default, uses durable stub claims, and may remain partial after a crash or enqueue
failure. Pending outbound jobs resume lazily after restart when the instance's worker starts.
See [delivery limits](API_REFERENCE.md#24-group-management-28-tools); live-account
validation remains pending.

</details>

<details>
<summary>📇 <strong>Contacts</strong> (8 tools)</summary>

| Tool                      | Description                      |
| ------------------------- | -------------------------------- |
| `wa_resync_contacts`      | Refresh contacts on an existing Baileys session |
| `wa_search_contact`       | Search contacts by name or phone |
| `wa_check_number_exists`  | Check if number is on WhatsApp   |
| `wa_block_contact`        | Block contact                    |
| `wa_unblock_contact`      | Unblock contact                  |
| `wa_get_business_profile` | Get business profile             |
| `wa_list_blocked_contacts` | List blocked contact JIDs (Baileys) |
| `wa_get_contact_about` | Read a contact's About text (Baileys) |

</details>

For an existing linked Baileys session, connect the stored instance with `wa_connect_instance`
and call `wa_resync_contacts` with its `instanceId`. If it is already connected, call the resync
tool directly. It refreshes app-state collections and supplements them with individual contacts
from locally stored chats and messages. It does not require pairing again. Recovered contacts are
stored in the configured database and remain available after server restarts. The Cloud API channel does not support
this operation.

<details>
<summary>👤 <strong>Profile</strong> (7 tools)</summary>

| Tool                        | Description             |
| --------------------------- | ----------------------- |
| `wa_update_profile_picture` | Set profile picture     |
| `wa_remove_profile_picture` | Remove profile picture  |
| `wa_update_profile_name`    | Change display name     |
| `wa_update_profile_status`  | Change status text      |
| `wa_get_privacy_settings`   | Read account privacy    |
| `wa_update_privacy`         | Update privacy settings (`defaultDisappearingMode` is gated) |
| `wa_get_profile_picture`    | Get a contact or group's profile picture URL (Baileys) |

</details>

<details>
<summary>📢 <strong>Status / Stories</strong> (5 tools)</summary>

| Tool                   | Description       |
| ---------------------- | ----------------- |
| `wa_send_text_status`  | Post text status  |
| `wa_send_image_status` | Post image status |
| `wa_send_video_status` | Post video status |
| `wa_send_group_status` | Post a text or image status to one group (`WA_GROUP_STATUS_ENABLED=true`; video needs `WA_GROUP_STATUS_VIDEO_ENABLED=true`) |
| `wa_get_status_viewers` | List viewers observed from story read receipts (Baileys) |

</details>

<details>
<summary>📰 <strong>Newsletter / Channels</strong> (11 tools)</summary>

| Tool                     | Description           |
| ------------------------ | --------------------- |
| `wa_newsletter_follow`   | Follow a newsletter (gated write)   |
| `wa_newsletter_unfollow` | Unfollow a newsletter (gated write) |
| `wa_newsletter_send`     | Send to newsletter    |
| `wa_create_newsletter` | Create a Channel (Baileys, gated write) |
| `wa_get_newsletter_metadata` | Read Channel metadata (Baileys) |
| `wa_newsletter_update_name` | Update Channel name (Baileys, gated write) |
| `wa_newsletter_update_description` | Update Channel description (Baileys, gated write) |
| `wa_newsletter_update_picture` | Update Channel picture (Baileys, gated write) |
| `wa_newsletter_react` | React to a Channel post (Baileys, gated write) |
| `wa_newsletter_list_posts` | List Channel posts (Baileys) |
| `wa_download_newsletter_media` | Download Channel post media, including plaintext posts without a media key (Baileys) |

</details>

<details>
<summary>🏘️ <strong>Business &amp; Communities</strong> (16 tools)</summary>

| Tool | Description |
| ---- | ----------- |
| `wa_create_quick_reply` | Create a Business quick reply (gated app-state write) |
| `wa_edit_quick_reply` | Edit a Business quick reply (gated app-state write) |
| `wa_delete_quick_reply` | Delete a Business quick reply (gated app-state write) |
| `wa_create_community` | Create a community (Baileys, gated write) |
| `wa_list_communities` | List communities (Baileys) |
| `wa_get_community_details` | Get community metadata (Baileys) |
| `wa_get_community_hierarchy` | Read linked groups and resolve Avisos when visible (Baileys, read-only) |
| `wa_community_link_group` / `wa_community_unlink_group` | Link or unlink a group (Baileys, gated write) |
| `wa_leave_community` | Leave a community (Baileys, gated write) |
| `wa_get_catalog` | List catalog products (Baileys) |
| `wa_get_catalog_collections` | List catalog collections (Baileys) |
| `wa_create_catalog_product` | Create a catalog product (Baileys, gated write) |
| `wa_update_catalog_product` | Update a catalog product (Baileys, gated write) |
| `wa_delete_catalog_products` | Delete catalog products (Baileys, gated write) |
| `wa_get_order_details` | Read order details (Baileys) |

</details>

<details>
<summary>🏘️ <strong>Community administration</strong> (16 tools)</summary>

| Tool | Description |
| --- | --- |
| `wa_community_create_group` | Create directly linked group; preserve unknown outcome. |
| `wa_community_update_name` | Rename community. |
| `wa_community_update_description` | Update/clear description. |
| `wa_community_update_picture` | Public HTTPS/base64; null removes photo. |
| `wa_community_list_members` | Read community/Avisos/linked-group members and roles. |
| `wa_community_update_participants` | Add/remove/promote/demote; removal also affects linked groups. |
| `wa_community_list_join_requests` | Read pending requests; admin required. |
| `wa_community_handle_join_requests` | Approve/reject with per-member results. |
| `wa_community_get_invite` | Read invitation; admin required. |
| `wa_community_reset_invite` | Revoke and replace invitation. |
| `wa_community_get_invite_info` | Inspect code/link without joining. |
| `wa_community_join` | Join; verify membership before reporting joined. |
| `wa_community_join_v4` | Accept an unexpired V4 invitation for the verified parent. |
| `wa_community_revoke_member_invite` | Revoke one V4 member invitation. |
| `wa_community_update_settings` | One typed setting/value change on the parent. |
| `wa_community_send_announcement` | Queue text/image/video/audio/document to verified Avisos. |

</details>

Community management includes the operations below; live validation and upstream limits are tracked separately. `wa_get_community_hierarchy` returns server-visible linked groups,
including summaries of groups the account may not have joined. It identifies Avisos only from
explicit community-announcement metadata, never from a group name or admin-only messaging.
Unknown classifications remain `null`; the result is not a guarantee of a complete community roster.
See the [community management roadmap](COMMUNITIES.md) for supported operations and remaining work.

Baileys rc14 has no quick-reply list API, and this server does not store quick-reply sync actions locally. Use the WhatsApp Business app to find an existing reply's timestamp before editing or deleting it.

<details>
<summary>📞 <strong>Calls</strong> (2 tools)</summary>

| Tool                   | Description                              |
| ---------------------- | ---------------------------------------- |
| `wa_reject_call`       | Reject incoming call                     |
| `wa_create_call_link`  | Create an audio or video call link       |

`wa_create_call_link` calls Baileys `createCallLink`. In 7.0.0-rc14 that method returns only the `link_create` token. The tool turns it into `https://call.whatsapp.com/voice/<token>` or `https://call.whatsapp.com/video/<token>`. `type` is `audio` or `video`. Optional `startTime` is Unix seconds and is sent as `link_create/event@start_time`. This is a call query, not an app-state patch. Cloud API does not support it.

</details>

---


## 🔐 Privacy settings

`wa_get_privacy_settings` and `wa_update_privacy` are available for Baileys instances. Cloud API instances return a clear unsupported-operation error.

`wa_get_privacy_settings` returns normalized account settings. Reads refresh from WhatsApp by default; set `forceRefresh` to `false` to use cached values. The result includes last seen, online visibility, profile photo, About/profile text visibility (`status`), read receipts, group adds, and calls.

`wa_update_privacy` accepts one `setting` and its matching `value`:

| Setting | Accepted values |
| --- | --- |
| `lastSeen`, `profilePic` | `all`, `contacts`, `contact_blacklist`, `none` |
| `status` (About/profile text visibility) | `all`, `contacts`, `contact_blacklist`, `none` |
| `online` | `all`, `match_last_seen` |
| `readReceipts` | `all`, `none` |
| `groupAdd` | `all`, `contacts`, `contact_blacklist` |
| `calls` | `all`, `known` |
| `defaultDisappearingMode` | `0`, `86400`, `604800`, `7776000` seconds (remove, 24 hours, 7 days, 90 days) |

Only `defaultDisappearingMode` is blocked unless `WA_APP_STATE_WRITES_ENABLED=true`; the other privacy
settings remain available while writes are disabled.

Baileys' `status` privacy category and `updateStatusPrivacy` control About/profile text visibility. Story audiences are configured separately through the status tools' `statusJidList`. `fetchPrivacySettings` does not return the default disappearing duration, so that duration can be updated but is not included in the read result.

See the [API reference](API_REFERENCE.md#26-profile-management-7-tools) for tool input and response details.


## Additional tools

These tools are registered by the server and are available alongside the tables above. Tools marked
"Baileys only" or "Cloud API only" return an unsupported-operation error on the other channel. Write
operations that change WhatsApp app state or group/channel settings stay blocked until the matching
`WA_APP_STATE_WRITES_ENABLED` or `WA_GROUP_WRITES_ENABLED` switch is set to `true`
(see [Configuration](CONFIGURATION.md)).

| Tool | Description |
| --- | --- |
| `wa_vote_poll` | Vote on a poll message, or clear votes with an empty `selectedOptions` array. The poll creation message must be stored locally on the Baileys instance. |
| `wa_cancel_event` | Cancel an event message previously sent by this instance (Baileys). |
| `wa_send_template` | Send an approved Cloud API template message (utility, marketing or custom) with optional header, body and button parameters. Cloud API only. |
| `wa_send_cta_url` | Send a call-to-action URL button. Cloud API sends a native interactive message; Baileys sends text with a link preview. |
| `wa_send_flow` | Send a WhatsApp Flow message (forms, scheduling, surveys) by `flowId` or `flowName`. Cloud API only. |
| `wa_send_product` | Send a business catalog product card to a contact or group. |
| `wa_get_account_restrictions` | Read the account's reachout timelock status and new-chat message quota. Read-only, Baileys only. |
| `wa_get_disappearing_duration` | Read the default disappearing-message duration for one or more contacts. Read-only, Baileys only. |
| `wa_save_contact` | Add or edit a contact in WhatsApp app state. Baileys only; needs `WA_APP_STATE_WRITES_ENABLED=true`. |
| `wa_remove_contact` | Remove a contact from WhatsApp app state. Baileys only; needs `WA_APP_STATE_WRITES_ENABLED=true`. |
| `wa_remove_chat_label` | Remove a business label from a chat. |
| `wa_remove_message_label` | Remove a business label from a message. |
| `wa_update_business_profile` | Update business profile details (address, description, email, websites, and Baileys operating hours). On Baileys it needs `WA_APP_STATE_WRITES_ENABLED=true`. |
| `wa_update_business_cover_photo` | Update the business cover photo from an HTTPS URL or base64 image. Baileys only; needs `WA_APP_STATE_WRITES_ENABLED=true`. |
| `wa_remove_business_cover_photo` | Remove the business cover photo by photo ID. Baileys only; needs `WA_APP_STATE_WRITES_ENABLED=true`. |
| `wa_group_accept_invite_v4` | Accept a group V4 direct invite card. Baileys only; needs a group-write switch. |
| `wa_group_revoke_invite_v4` | Revoke a pending group V4 direct invite sent to a specific user. Baileys only; needs a group-write switch. |
| `wa_community_unlink_group` | Unlink a group from a community. Needs a group-write switch. |
| `wa_newsletter_send_media` | Send an image, video, audio clip or document to a Channel you administer. Baileys only. |
| `wa_newsletter_stats` | Subscriber and admin counts for a Channel. Read-only, Baileys only. |
| `wa_newsletter_mute` / `wa_newsletter_unmute` | Mute or unmute notifications for a Channel. Baileys only; needs a group-write switch. |
| `wa_newsletter_remove_picture` | Remove a Channel's picture. Baileys only; needs a group-write switch. |
| `wa_newsletter_demote_admin` | Demote a Channel admin (owner only). Baileys only; needs a group-write switch. |
| `wa_newsletter_change_owner` | Transfer Channel ownership (owner only). Baileys only; needs a group-write switch. |
| `wa_newsletter_delete` | Permanently delete a Channel (owner only). Baileys only; needs a group-write switch. |

A "group-write switch" means `WA_GROUP_WRITES_ENABLED=true` or `WA_APP_STATE_WRITES_ENABLED=true`.

---

## 📖 Resources

Resources expose read-only WhatsApp state via `whatsapp://` URIs:

| URI                                           | Description                    |
| --------------------------------------------- | ------------------------------ |
| `whatsapp://instances`                        | List all instances             |
| `whatsapp://instances/{id}`                   | Instance details + queue stats |
| `whatsapp://instances/{id}/contacts`          | All contacts                   |
| `whatsapp://instances/{id}/chats`             | Cached conversations and labels |
| `whatsapp://instances/{id}/groups`            | All groups                     |
| `whatsapp://instances/{id}/groups/{gid}`      | Group metadata                 |
| `whatsapp://instances/{id}/messages/{chatId}` | Message history                |
| `whatsapp://instances/{id}/profile`           | Own profile                    |
| `whatsapp://instances/{id}/privacy`           | Privacy settings               |
| `whatsapp://instances/{id}/blocklist`         | Blocked contacts               |

---

