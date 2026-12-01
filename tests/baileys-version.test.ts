import { fetchLatestBaileysVersion, fetchLatestWaWebVersion } from "@whiskeysockets/baileys";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { sqlite } from "../src/db/client.js";
import { getWaVersion, refreshWaVersion } from "../src/channels/baileys/baileys.version.js";

vi.mock("@whiskeysockets/baileys", () => ({
  fetchLatestBaileysVersion: vi.fn(),
  fetchLatestWaWebVersion: vi.fn(),
}));

const oldVersion = [2, 3000, 1043857760] as [number, number, number];
const currentVersion = [2, 3000, 1056670190] as [number, number, number];

async function seedCache(fetchedAt: number) {
  await sqlite
    .prepare(
      "INSERT INTO wa_version_cache(id, version_json, fetched_at, is_latest) VALUES(1, ?, ?, 1)",
    )
    .run(JSON.stringify(oldVersion), fetchedAt);
}

describe("WhatsApp version discovery", () => {
  beforeEach(async () => {
    await sqlite.exec("DELETE FROM wa_version_cache");
    vi.mocked(fetchLatestWaWebVersion).mockReset();
    vi.mocked(fetchLatestBaileysVersion).mockReset();
  });

  it("keeps a fresh cached version without a network request", async () => {
    await seedCache(Date.now());
    expect(await getWaVersion()).toEqual({ version: oldVersion, isLatest: true });
    expect(fetchLatestWaWebVersion).not.toHaveBeenCalled();
    expect(fetchLatestBaileysVersion).not.toHaveBeenCalled();
  });

  it("replaces the expired repository version with the current WhatsApp version", async () => {
    await seedCache(Date.now() - 25 * 60 * 60 * 1000);
    vi.mocked(fetchLatestWaWebVersion).mockResolvedValue({
      version: currentVersion,
      isLatest: true,
    });
    expect(await getWaVersion()).toEqual({ version: currentVersion, isLatest: true });
    const row = await sqlite
      .prepare("SELECT version_json FROM wa_version_cache WHERE id = 1")
      .get();
    expect(JSON.parse(String(row?.version_json))).toEqual(currentVersion);
    expect(fetchLatestBaileysVersion).not.toHaveBeenCalled();
  });

  it("preserves the cached version when WhatsApp cannot provide a current revision", async () => {
    const expiredAt = Date.now() - 25 * 60 * 60 * 1000;
    await seedCache(expiredAt);
    vi.mocked(fetchLatestWaWebVersion).mockResolvedValue({ version: oldVersion, isLatest: false });
    expect(await getWaVersion()).toEqual({ version: oldVersion, isLatest: false });
    const row = await sqlite.prepare("SELECT fetched_at FROM wa_version_cache WHERE id = 1").get();
    expect(row?.fetched_at).toBe(expiredAt);
    expect(fetchLatestBaileysVersion).not.toHaveBeenCalled();
  });

  it("falls back to the library when no cache or live WhatsApp revision is available", async () => {
    vi.mocked(fetchLatestWaWebVersion).mockResolvedValue({ version: oldVersion, isLatest: false });
    vi.mocked(fetchLatestBaileysVersion).mockResolvedValue({
      version: oldVersion,
      isLatest: false,
    });
    expect(await getWaVersion()).toEqual({ version: oldVersion, isLatest: false });
  });

  it("refreshes a still fresh cache from WhatsApp during maintenance", async () => {
    await seedCache(Date.now());
    vi.mocked(fetchLatestWaWebVersion).mockResolvedValue({
      version: currentVersion,
      isLatest: true,
    });
    expect(await refreshWaVersion()).toEqual({ version: currentVersion, isLatest: true });
    expect(fetchLatestBaileysVersion).not.toHaveBeenCalled();
  });
});
