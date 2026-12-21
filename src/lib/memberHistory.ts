import type { AddressInfo } from "../commands/ip.js";
import {
    addressInfoForMember,
    addressUnavailableReason,
    addressesFromSdp,
    mergeAddresses,
} from "../commands/ip.js";
import type { OnlineMember, OnlinePeer, OnlineProfile, OnlineSession } from "../types/online.js";

const STORAGE_KEY = "yajuclient-member-history-v1";
const HISTORY_VERSION = 1;
const TICK_MS = 5000;
const SAVE_THROTTLE_MS = 15000;
const MAX_RECORDS = 300;

export type MemberRoomSnapshot = {
    room: string | null;
    name: string | null;
    pass: string | null;
    role: "host" | "guest" | null;
    me: string | null;
    recruiting: boolean | null;
    hunting: boolean | null;
};

export type MemberConnectionSnapshot = {
    peerKey: string | null;
    peerId: string | null;
    joined: boolean | null;
    connectionState: string | null;
    iceConnectionState: string | null;
    iceGatheringState: string | null;
    signalingState: string | null;
    relayState: string | null;
    fastState: string | null;
    quiet: boolean | null;
    lastHeardAt: number | null;
    peerBornAt: number | null;
};

export type MemberRecord = {
    identity: string;
    key: string;
    id: string | null;
    name: string;
    character: string | null;
    characterName: string | null;
    special: string | boolean | null;
    card: string | null;
    host: boolean;
    self: boolean;
    firstSeenAt: number;
    lastSeenAt: number;
    leftAt: number | null;
    seenCount: number;
    room: MemberRoomSnapshot;
    connection: MemberConnectionSnapshot | null;
    profileRaw: Record<string, unknown>;
    addresses: AddressInfo[];
    addressesCapturedAt: number | null;
    addressNote: string | null;
};

type StoredRecord = Omit<MemberRecord, "addresses" | "addressesCapturedAt" | "addressNote">;

type StoredHistory = {
    version: number;
    records: StoredRecord[];
};

let records = new Map<string, MemberRecord>();
let previousIdentities = new Set<string>();
let timer: number | null = null;
let started = false;
let dirty = false;
let lastSaveAt = 0;

function nullableString(value: unknown): string | null {
    return typeof value === "string" && value ? value : null;
}

function nullableNumber(value: unknown): number | null {
    return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function nullableBoolean(value: unknown): boolean | null {
    return typeof value === "boolean" ? value : null;
}

function stringWithFallback(value: unknown, fallback: string): string {
    return typeof value === "string" && value ? value : fallback;
}

function normalizeRoom(value: unknown): MemberRoomSnapshot {
    const room = (value && typeof value === "object" ? value : {}) as Partial<MemberRoomSnapshot>;
    const role = room.role === "host" || room.role === "guest" ? room.role : null;
    return {
        room: nullableString(room.room),
        name: nullableString(room.name),
        pass: nullableString(room.pass),
        role,
        me: nullableString(room.me),
        recruiting: nullableBoolean(room.recruiting),
        hunting: nullableBoolean(room.hunting),
    };
}

function normalizeConnection(value: unknown): MemberConnectionSnapshot | null {
    if (!value || typeof value !== "object") return null;
    const peer = value as Partial<MemberConnectionSnapshot>;
    return {
        peerKey: nullableString(peer.peerKey),
        peerId: nullableString(peer.peerId),
        joined: nullableBoolean(peer.joined),
        connectionState: nullableString(peer.connectionState),
        iceConnectionState: nullableString(peer.iceConnectionState),
        iceGatheringState: nullableString(peer.iceGatheringState),
        signalingState: nullableString(peer.signalingState),
        relayState: nullableString(peer.relayState),
        fastState: nullableString(peer.fastState),
        quiet: nullableBoolean(peer.quiet),
        lastHeardAt: nullableNumber(peer.lastHeardAt),
        peerBornAt: nullableNumber(peer.peerBornAt),
    };
}

function normalizeRecord(value: unknown): MemberRecord | null {
    if (!value || typeof value !== "object") return null;
    const item = value as Partial<StoredRecord>;
    if (typeof item.identity !== "string" || !item.identity) return null;
    if (typeof item.key !== "string" || !item.key) return null;

    const profileRaw = item.profileRaw && typeof item.profileRaw === "object"
        ? { ...(item.profileRaw as Record<string, unknown>) }
        : {};

    return {
        identity: item.identity,
        key: item.key,
        id: nullableString(item.id),
        name: stringWithFallback(item.name, "ハンター"),
        character: nullableString(item.character),
        characterName: nullableString(item.characterName),
        special: typeof item.special === "string" || typeof item.special === "boolean" ? item.special : null,
        card: nullableString(item.card),
        host: item.host === true,
        self: item.self === true,
        firstSeenAt: nullableNumber(item.firstSeenAt) ?? Date.now(),
        lastSeenAt: nullableNumber(item.lastSeenAt) ?? Date.now(),
        leftAt: nullableNumber(item.leftAt),
        seenCount: Math.max(1, nullableNumber(item.seenCount) ?? 1),
        room: normalizeRoom(item.room),
        connection: normalizeConnection(item.connection),
        profileRaw,
        addresses: [],
        addressesCapturedAt: null,
        addressNote: null,
    };
}

function toStored(record: MemberRecord): StoredRecord {
    const {
        identity,
        key,
        id,
        name,
        character,
        characterName,
        special,
        card,
        host,
        self,
        firstSeenAt,
        lastSeenAt,
        leftAt,
        seenCount,
        room,
        connection,
        profileRaw,
    } = record;
    return {
        identity,
        key,
        id,
        name,
        character,
        characterName,
        special,
        card,
        host,
        self,
        firstSeenAt,
        lastSeenAt,
        leftAt,
        seenCount,
        room,
        connection,
        profileRaw,
    };
}

function load(): void {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw) return;

        const parsed = JSON.parse(raw) as Partial<StoredHistory>;
        if (parsed.version !== HISTORY_VERSION || !Array.isArray(parsed.records)) return;

        for (const item of parsed.records) {
            const record = normalizeRecord(item);
            if (record) records.set(record.identity, record);
        }
    } catch {}
}

function save(force = false): void {
    const now = Date.now();
    if (!force && (!dirty || now - lastSaveAt < SAVE_THROTTLE_MS)) return;

    if (records.size > MAX_RECORDS) {
        const ordered = [...records.values()].sort((a, b) => b.lastSeenAt - a.lastSeenAt);
        for (const record of ordered.slice(MAX_RECORDS)) records.delete(record.identity);
    }

    lastSaveAt = now;
    dirty = false;

    try {
        const stored: StoredHistory = {
            version: HISTORY_VERSION,
            records: [...records.values()]
                .sort((a, b) => b.lastSeenAt - a.lastSeenAt)
                .map(toStored),
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
    } catch {}
}

export function memberIdentity(member: OnlineMember, session: OnlineSession): string {
    if (typeof member.id === "string" && member.id) return member.id;
    if (member.key === session.me && typeof session.id === "string" && session.id) return session.id;
    return member.key;
}

function findExisting(member: OnlineMember, identity: string): { id: string; record: MemberRecord } | null {
    const direct = records.get(identity);
    if (direct) return { id: identity, record: direct };

    const id = typeof member.id === "string" && member.id ? member.id : null;
    for (const [existingId, record] of records) {
        if (id && record.id === id) return { id: existingId, record };
        if (!record.id && record.key === member.key) return { id: existingId, record };
    }
    return null;
}

function characterNameOf(raw: string | null): string | null {
    if (!raw) return null;
    const characters = window.__game?.CONFIG?.characters as unknown as
        | Record<string, { name?: string; previewOnly?: boolean }>
        | undefined;
    if (!characters) return null;

    const selected = characters[raw] && !characters[raw]?.previewOnly ? raw : "tono";
    return characters[selected]?.name ?? null;
}

function roomSnapshot(session: OnlineSession): MemberRoomSnapshot {
    return {
        room: typeof session.room === "string" && session.room ? session.room : null,
        name: typeof session.roomName === "string" && session.roomName ? session.roomName : null,
        pass: session.role === "host" && typeof session.pass === "string" && session.pass ? session.pass : null,
        role: session.role === "host" || session.role === "guest" ? session.role : null,
        me: typeof session.me === "string" && session.me ? session.me : null,
        recruiting: typeof session.recruiting === "boolean" ? session.recruiting : null,
        hunting: typeof session.hunting === "boolean" ? session.hunting : null,
    };
}

function connectionSnapshot(key: string, session: OnlineSession, peer: OnlinePeer | undefined, perfNow: number): MemberConnectionSnapshot | null {
    if (!peer) return null;

    let quiet: boolean | null = null;
    try {
        quiet = typeof session.quiet === "function" ? session.quiet(key) === "quiet" : null;
    } catch {
        quiet = null;
    }

    const heard = typeof peer.heard === "number" && Number.isFinite(peer.heard) ? peer.heard : null;
    const born = typeof peer.born === "number" && Number.isFinite(peer.born) ? peer.born : null;

    return {
        peerKey: typeof peer.peer === "string" && peer.peer ? peer.peer : null,
        peerId: typeof peer.id === "string" && peer.id ? peer.id : null,
        joined: typeof peer.joined === "boolean" ? peer.joined : null,
        connectionState: peer.pc?.connectionState ?? null,
        iceConnectionState: peer.pc?.iceConnectionState ?? null,
        iceGatheringState: peer.pc?.iceGatheringState ?? null,
        signalingState: peer.pc?.signalingState ?? null,
        relayState: peer.rel?.readyState ?? null,
        fastState: peer.fast?.readyState ?? null,
        quiet,
        lastHeardAt: heard === null ? null : Date.now() - Math.max(0, perfNow - heard),
        peerBornAt: born === null ? null : Date.now() - Math.max(0, perfNow - born),
    };
}

function sdpAddressesFor(member: OnlineMember, session: OnlineSession): AddressInfo[] {
    if (member.key === session.me) {
        const lists: AddressInfo[][] = [];
        for (const peer of session.peers.values()) {
            if (peer.pc) lists.push(addressesFromSdp(peer.pc.localDescription?.sdp));
        }
        return mergeAddresses(...lists);
    }

    const peer = session.peers.get(member.key);
    return peer?.pc ? addressesFromSdp(peer.pc.remoteDescription?.sdp) : [];
}

function captureSession(session: OnlineSession): boolean {
    const now = Date.now();
    const perfNow = performance.now();
    const current = new Set<string>();
    let changed = false;

    for (const member of session.members.values()) {
        const identity = memberIdentity(member, session);
        current.add(identity);

        let existing = records.get(identity);
        if (!existing) {
            const found = findExisting(member, identity);
            if (found) {
                existing = found.record;
                if (found.id !== identity) records.delete(found.id);
            }
        }

        const profile = (member.profile ?? {}) as OnlineProfile;
        const profileRaw = { ...(profile as unknown as Record<string, unknown>) };
        const character = typeof profile.character === "string" && profile.character ? profile.character : null;
        const special = typeof profile.special === "string" || typeof profile.special === "boolean" ? profile.special : null;
        const card = typeof profile.card === "string" && /^[a-f0-9]{12}$/.test(profile.card) ? profile.card : null;
        const id = typeof member.id === "string" && member.id
            ? member.id
            : member.key === session.me && typeof session.id === "string" && session.id
                ? session.id
                : null;

        const addresses = sdpAddressesFor(member, session);
        const record: MemberRecord = {
            identity,
            key: member.key,
            id,
            name: typeof profile.name === "string" && profile.name.trim() ? profile.name.trim() : "ハンター",
            character,
            characterName: characterNameOf(character),
            special,
            card,
            host: member.host === true,
            self: member.key === session.me,
            firstSeenAt: existing?.firstSeenAt ?? now,
            lastSeenAt: now,
            leftAt: null,
            seenCount: (existing?.seenCount ?? 0) + (existing && existing.leftAt === null ? 0 : 1),
            room: roomSnapshot(session),
            connection: connectionSnapshot(member.key, session, session.peers.get(member.key), perfNow),
            profileRaw,
            addresses: existing?.addresses ?? [],
            addressesCapturedAt: existing?.addressesCapturedAt ?? null,
            addressNote: existing?.addressNote ?? null,
        };

        if (addresses.length > 0) {
            record.addresses = addresses;
            record.addressesCapturedAt = now;
            record.addressNote = null;
        } else if (record.addresses.length === 0 && record.addressNote === null) {
            record.addressNote = addressUnavailableReason(member.key, session);
        }

        record.identity = identity;
        records.set(identity, record);
        changed = true;
    }

    for (const identity of previousIdentities) {
        if (current.has(identity)) continue;
        const record = records.get(identity);
        if (record && record.leftAt === null) {
            record.leftAt = now;
            changed = true;
        }
    }
    previousIdentities = current;

    return changed;
}

function markOffline(): boolean {
    const now = Date.now();
    let changed = false;
    for (const record of records.values()) {
        if (record.leftAt === null) {
            record.leftAt = now;
            changed = true;
        }
    }
    if (previousIdentities.size > 0) {
        previousIdentities = new Set<string>();
        changed = true;
    }
    return changed;
}

function captureNow(): void {
    const session = window.__game?.onlineUi?.session ?? null;
    if (session ? captureSession(session) : markOffline()) dirty = true;
    save();
}

export function startMemberHistory(): void {
    if (started) return;
    started = true;

    load();
    captureNow();

    timer = window.setInterval(() => captureNow(), TICK_MS);
    window.addEventListener("pagehide", () => save(true));
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "hidden") save(true);
    });
}

export async function refreshMemberDetails(): Promise<void> {
    const session = window.__game?.onlineUi?.session ?? null;
    if (!session) return;

    if (captureSession(session)) dirty = true;

    await Promise.all([...session.members.values()].map(async (member) => {
        const identity = memberIdentity(member, session);
        const record = records.get(identity);
        if (!record) return;

        const addresses = await addressInfoForMember(member.key, session);
        record.addresses = addresses;
        record.addressesCapturedAt = Date.now();
        record.addressNote = addresses.length > 0 ? null : addressUnavailableReason(member.key, session);
    }));

    dirty = true;
    save();
}

export function getMemberHistory(): MemberRecord[] {
    return [...records.values()].sort((a, b) => b.lastSeenAt - a.lastSeenAt);
}

export function clearMemberHistory(): void {
    records = new Map<string, MemberRecord>();
    previousIdentities = new Set<string>();
    dirty = true;
    save(true);
}

export function hasMemberHistoryTimer(): boolean {
    return timer !== null;
}
