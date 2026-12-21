import type YajuClient from "../client.js";
import type { OnlineMember, OnlineSession } from "../types/online.js";

export type AddressInfo = {
    address: string;
    type: string;
    selected: boolean;
};

const TYPE_RANK: Record<string, number> = {
    srflx: 0,
    relay: 1,
    host: 2,
    prflx: 3,
};

const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;

export function normalizeAddress(raw: unknown): string | null {
    if (typeof raw !== "string") return null;

    let address = raw.trim();
    if (!address) return null;

    if (address.startsWith("[") && address.endsWith("]")) {
        address = address.slice(1, -1);
    }

    address = address.split("%")[0] ?? "";

    const mapped = address.match(/^::ffff:((?:\d{1,3}\.){3}\d{1,3})$/i);
    if (mapped) address = mapped[1] ?? "";

    const lower = address.toLowerCase();
    if (!lower) return null;
    if (["0.0.0.0", "::", "::1", "localhost"].includes(lower)) return null;

    if (lower.endsWith(".local")) return null;

    if (IPV4.test(address)) return address;
    if (address.includes(":") && /^[0-9a-f:]+$/i.test(address)) return address;

    return null;
}

export function readCandidate(report: any, selected: boolean): AddressInfo | null {
    const address = normalizeAddress(report?.address ?? report?.ip);
    if (!address) return null;

    return {
        address,
        type: typeof report?.candidateType === "string" ? report.candidateType : "host",
        selected,
    };
}

export async function addressesFromStats(pc: RTCPeerConnection, side: "remote" | "local"): Promise<AddressInfo[]> {
    let stats: RTCStatsReport;
    try {
        stats = await pc.getStats();
    } catch {
        return [];
    }

    const candidates = new Map<string, any>();
    const pairs = new Map<string, any>();
    let selectedPairId: string | undefined;

    stats.forEach((report: any) => {
        if (report?.type === (side === "remote" ? "remote-candidate" : "local-candidate")) {
            candidates.set(report.id, report);
        } else if (report?.type === "candidate-pair") {
            pairs.set(report.id, report);
        } else if (report?.type === "transport" && typeof report.selectedCandidatePairId === "string") {
            selectedPairId = report.selectedCandidatePairId;
        }
    });

    if (!selectedPairId) {
        for (const pair of pairs.values()) {
            if (pair?.state === "succeeded" && pair?.nominated) {
                selectedPairId = pair.id;
                break;
            }
        }
    }

    const selectedPair = selectedPairId ? pairs.get(selectedPairId) : undefined;
    const selectedCandidateId = selectedPair
        ? (side === "remote" ? selectedPair.remoteCandidateId : selectedPair.localCandidateId)
        : undefined;

    const addresses: AddressInfo[] = [];
    for (const [id, candidate] of candidates) {
        const info = readCandidate(candidate, id === selectedCandidateId);
        if (info) addresses.push(info);
    }

    return addresses;
}

export function addressesFromSdp(sdp: string | null | undefined): AddressInfo[] {
    if (!sdp) return [];

    const addresses: AddressInfo[] = [];
    for (const line of sdp.split(/\r?\n/)) {
        if (!line.startsWith("a=candidate:")) continue;

        const parts = line.slice("a=candidate:".length).trim().split(/\s+/);
        if (parts.length < 8) continue;

        const address = normalizeAddress(parts[4]);
        if (!address) continue;

        addresses.push({
            address,
            type: parts[7] || "host",
            selected: false,
        });
    }

    return addresses;
}

export function mergeAddresses(...lists: AddressInfo[][]): AddressInfo[] {
    const byAddress = new Map<string, AddressInfo>();

    for (const list of lists) {
        for (const item of list) {
            const key = item.address.toLowerCase();
            const existing = byAddress.get(key);

            if (!existing) {
                byAddress.set(key, { ...item });
                continue;
            }

            existing.selected = existing.selected || item.selected;
            if ((TYPE_RANK[item.type] ?? 9) < (TYPE_RANK[existing.type] ?? 9)) {
                existing.type = item.type;
            }
        }
    }

    return [...byAddress.values()].sort((a, b) => {
        if (a.selected !== b.selected) return a.selected ? -1 : 1;
        return (TYPE_RANK[a.type] ?? 9) - (TYPE_RANK[b.type] ?? 9);
    });
}

export async function addressInfoForMember(key: string, session: OnlineSession): Promise<AddressInfo[]> {
    if (key === session.me) {
        const pcs: RTCPeerConnection[] = [];
        for (const peer of session.peers.values()) {
            if (peer.pc) pcs.push(peer.pc);
        }

        const lists = await Promise.all(pcs.map(async (pc) => mergeAddresses(
            await addressesFromStats(pc, "local"),
            addressesFromSdp(pc.localDescription?.sdp),
        )));
        return mergeAddresses(...lists);
    }

    const peer = session.peers.get(key);
    if (!peer?.pc) return [];

    const stats = await addressesFromStats(peer.pc, "remote");
    const sdp = addressesFromSdp(peer.pc.remoteDescription?.sdp);
    return mergeAddresses(stats, sdp);
}
export function addressUnavailableReason(key: string, session: OnlineSession): string {
    if (key === session.me) {
        return "取得できません（接続経路がありません）";
    }

    if (session.role === "guest" && !session.peers.has(key)) {
        return "取得できません（ホスト経由で接続）";
    }

    return "取得できません";
}

class IpCommand {
    commandName = "ip";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    async execute(commands: string[]) {
        const session = window.__game.onlineUi?.session;
        if (!session) {
            this.client.notify("[IP] オンラインに接続していません。");
            return;
        }

        const query = commands.slice(1).join(" ").trim();
        if (!query) {
            this.client.notify("[IP] 例: /ip [プレイヤー名] または /ip list");
            return;
        }

        if (query.toLowerCase() === "list") {
            await this.list(session);
            return;
        }

        await this.lookup(session, query);
    }

    private async list(session: OnlineSession) {
        const members = [...session.members.values()];
        if (members.length === 0) {
            this.client.notify("[IP] 参加プレイヤーがいません。");
            return;
        }

        const rows = await Promise.all(members.map(async (member) => {
            const ips = await this.ipsFor(member.key, session);
            return { member, ips };
        }));

        this.client.notify(`[IP] 参加プレイヤー: ${members.length}人`);
        for (const { member, ips } of rows) {
            const label = this.labelOf(member, session);
            const value = ips.length > 0 ? ips.join(", ") : addressUnavailableReason(member.key, session);
            this.client.notify(`[IP] ${label}: ${value}`);
        }
    }

    private async lookup(session: OnlineSession, query: string) {
        const members = [...session.members.values()];
        const needle = query.toLowerCase();

        let matches = members.filter((member) => this.nameOf(member).toLowerCase() === needle);
        if (matches.length === 0) {
            matches = members.filter((member) => this.nameOf(member).toLowerCase().includes(needle));
        }

        if (matches.length === 0) {
            this.client.notify(`[IP] 「${query}」というプレイヤーは見つかりません。`);
            return;
        }

        for (const member of matches) {
            const ips = await this.ipsFor(member.key, session);
            const label = this.labelOf(member, session);
            const value = ips.length > 0 ? ips.join(", ") : addressUnavailableReason(member.key, session);
            this.client.notify(`[IP] ${label}: ${value}`);
        }
    }

    private nameOf(member: OnlineMember): string {
        return member.profile?.name?.trim() || "ハンター";
    }

    private labelOf(member: OnlineMember, session: OnlineSession): string {
        const name = this.nameOf(member);
        return member.key === session.me ? `${name} (あなた)` : name;
    }

    private async ipsFor(key: string, session: OnlineSession): Promise<string[]> {
        return (await addressInfoForMember(key, session)).map((info) => info.address);
    }
}

export default IpCommand;
