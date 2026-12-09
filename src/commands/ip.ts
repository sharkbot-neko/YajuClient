import type YajuClient from "../client.js";
import type { OnlineMember, OnlineSession } from "../types/online.js";

type AddressInfo = {
    address: string;
    type: string;
    selected: boolean;
};

// 表示順：実際に使っているアドレス → 外から見たアドレス → 同じネットワーク内のアドレス
const TYPE_RANK: Record<string, number> = {
    srflx: 0,
    relay: 1,
    host: 2,
    prflx: 3,
};

const IPV4 = /^(?:\d{1,3}\.){3}\d{1,3}$/;

function normalizeAddress(raw: unknown): string | null {
    if (typeof raw !== "string") return null;

    let address = raw.trim();
    if (!address) return null;

    if (address.startsWith("[") && address.endsWith("]")) {
        address = address.slice(1, -1);
    }

    // IPv6 のスコープID（fe80::1%eth0）を落とす
    address = address.split("%")[0] ?? "";

    // ::ffff:192.168.0.1 のような IPv4 埋め込み IPv6 を IPv4 に戻す
    const mapped = address.match(/^::ffff:((?:\d{1,3}\.){3}\d{1,3})$/i);
    if (mapped) address = mapped[1] ?? "";

    const lower = address.toLowerCase();
    if (!lower) return null;
    if (["0.0.0.0", "::", "::1", "localhost"].includes(lower)) return null;
    // mDNS で伏せられたホスト名は IP ではないので除外する
    if (lower.endsWith(".local")) return null;

    if (IPV4.test(address)) return address;
    if (address.includes(":") && /^[0-9a-f:]+$/i.test(address)) return address;

    return null;
}

function readCandidate(report: any, selected: boolean): AddressInfo | null {
    const address = normalizeAddress(report?.address ?? report?.ip);
    if (!address) return null;

    return {
        address,
        type: typeof report?.candidateType === "string" ? report.candidateType : "host",
        selected,
    };
}

async function addressesFromStats(pc: RTCPeerConnection, side: "remote" | "local"): Promise<AddressInfo[]> {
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

    // selectedCandidatePairId が無い環境向け：実際に通信できているペアを使う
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

function addressesFromSdp(sdp: string | null | undefined): AddressInfo[] {
    if (!sdp) return [];

    const addresses: AddressInfo[] = [];
    for (const line of sdp.split(/\r?\n/)) {
        if (!line.startsWith("a=candidate:")) continue;

        // candidate:<foundation> <component> <protocol> <priority> <address> <port> typ <type> ...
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

function mergeAddresses(...lists: AddressInfo[][]): AddressInfo[] {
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

        const ownPcs = this.peerConnections(session);
        const rows = await Promise.all(members.map(async (member) => {
            const ips = await this.ipsFor(member.key, session, ownPcs);
            return { member, ips };
        }));

        this.client.notify(`[IP] 参加プレイヤー: ${members.length}人`);
        for (const { member, ips } of rows) {
            const label = this.labelOf(member, session);
            const value = ips.length > 0 ? ips.join(", ") : this.unavailableReason(member.key, session);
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

        const ownPcs = this.peerConnections(session);
        for (const member of matches) {
            const ips = await this.ipsFor(member.key, session, ownPcs);
            const label = this.labelOf(member, session);
            const value = ips.length > 0 ? ips.join(", ") : this.unavailableReason(member.key, session);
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

    private peerConnections(session: OnlineSession): RTCPeerConnection[] {
        const pcs: RTCPeerConnection[] = [];
        for (const peer of session.peers.values()) {
            if (peer.pc) pcs.push(peer.pc);
        }
        return pcs;
    }

    private async ipsFor(key: string, session: OnlineSession, ownPcs: RTCPeerConnection[]): Promise<string[]> {
        // P2P はホスト中心。自分の IP は自分の接続のローカル候補から取る。
        if (key === session.me) {
            return this.ownIps(ownPcs);
        }

        const peer = session.peers.get(key);
        if (!peer?.pc) return [];

        const stats = await addressesFromStats(peer.pc, "remote");
        const sdp = addressesFromSdp(peer.pc.remoteDescription?.sdp);
        return mergeAddresses(stats, sdp).map((info) => info.address);
    }

    private async ownIps(pcs: RTCPeerConnection[]): Promise<string[]> {
        const lists = await Promise.all(pcs.map(async (pc) => {
            const stats = await addressesFromStats(pc, "local");
            const sdp = addressesFromSdp(pc.localDescription?.sdp);
            return mergeAddresses(stats, sdp);
        }));

        return mergeAddresses(...lists).map((info) => info.address);
    }

    private unavailableReason(key: string, session: OnlineSession): string {
        if (key === session.me) {
            return "取得できません（接続中の相手がいません）";
        }

        // ゲスト同士は直接つながっておらず、ホストが中継している
        if (session.role === "guest" && !session.peers.has(key)) {
            return "取得できません（ホスト経由で接続中）";
        }

        return "取得できません";
    }
}

export default IpCommand;
