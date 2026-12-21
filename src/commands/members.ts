import type YajuClient from "../client.js";
import {
    clearMemberHistory,
    getMemberHistory,
    memberIdentity,
    refreshMemberDetails,
    type MemberRecord,
} from "../lib/memberHistory.js";
import type { PageWindow } from "../lib/window.js";
import { createPageWindow } from "../lib/window.js";
import type { OnlineSession } from "../types/online.js";

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const BUTTON_STYLE: Partial<CSSStyleDeclaration> = {
    padding: "4px 10px",
    border: "1px solid rgba(255, 255, 255, 0.25)",
    borderRadius: "6px",
    background: "rgba(255, 255, 255, 0.08)",
    color: "#ffffff",
    cursor: "pointer",
    fontSize: "12px",
};

function make<T extends HTMLElement>(tag: string, style: Partial<CSSStyleDeclaration>, text?: string): T {
    const element = document.createElement(tag) as T;
    Object.assign(element.style, style as CSSStyleDeclaration);
    if (text !== undefined) element.textContent = text;
    return element;
}

function display(value: string | number | boolean | null | undefined): string {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "はい" : "いいえ";
    return String(value);
}

function formatDate(value: number | null): string {
    if (value === null || !Number.isFinite(value) || value <= 0) return "—";
    return new Date(value).toLocaleString("ja-JP");
}

function roleText(role: "host" | "guest" | null | undefined): string {
    if (role === "host") return "ホスト";
    if (role === "guest") return "ゲスト";
    return "—";
}

function specialText(value: string | boolean | null): string {
    if (typeof value === "string") return value || "—";
    if (value === true) return "特殊";
    if (value === false) return "通常";
    return "—";
}

function characterText(record: MemberRecord): string {
    if (!record.character) return "—";
    return record.characterName ? `${record.characterName} (${record.character})` : record.character;
}

function addressText(record: MemberRecord): string {
    if (record.addresses.length === 0) return record.addressNote ?? "取得できません";
    return record.addresses
        .map((info) => `${info.address} [${info.type}${info.selected ? ", 使用中" : ""}]`)
        .join("\n");
}

function tag(text: string, background: string): HTMLSpanElement {
    return make<HTMLSpanElement>("span", {
        padding: "1px 6px",
        borderRadius: "999px",
        background,
        color: "#ffffff",
        fontSize: "11px",
        whiteSpace: "nowrap",
    }, text);
}

function addField(grid: HTMLElement, label: string, value: string, mono = false): void {
    grid.append(
        make("span", { opacity: "0.7" }, label),
        make("span", {
            wordBreak: "break-all",
            whiteSpace: "pre-wrap",
            fontFamily: mono ? MONO : "inherit",
        }, value),
    );
}

class MembersCommand {
    commandName = "members";
    client: YajuClient;
    private win: PageWindow | null = null;
    private refreshTimer: number | null = null;
    private updateToken = 0;

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        const action = commands[1]?.toLowerCase();

        if (action === "clear") {
            if (!window.confirm("メンバーの参加履歴をすべて削除しますか？")) return;
            clearMemberHistory();
            this.client.notify("[Members] 参加履歴を削除しました。");
            void this.update();
            return;
        }

        if (commands.length > 1) {
            this.client.notify("[Members] 使い方: /members または /members clear");
            return;
        }

        void this.update();
    }

    private async update(): Promise<void> {
        const token = ++this.updateToken;
        await refreshMemberDetails();
        
        if (token !== this.updateToken) return;

        const session = window.__game?.onlineUi?.session ?? null;
        const records = getMemberHistory();

        if (!session && records.length === 0) {
            if (this.win) this.win.close();
            this.client.notify("[Members] オンラインに接続しておらず、参加履歴もありません。");
            return;
        }

        const win = this.ensureWindow();
        win.setTitle(this.title(session));
        win.setContent(this.buildContent(session, records));
    }

    private title(session: OnlineSession | null): string {
        const name = session?.roomName?.trim() || session?.room || null;
        return name ? `メンバー一覧 - ${name}` : "メンバー一覧";
    }

    private ensureWindow(): PageWindow {
        if (this.win && !this.win.isClosed()) return this.win;

        const win = createPageWindow({
            title: "メンバー一覧",
            width: 560,
            height: 520,
            minWidth: 420,
            minHeight: 320,
            content: make("div", { opacity: "0.75", fontSize: "13px" }, "読み込み中…"),
            onClose: () => {
                this.updateToken += 1;
                this.win = null;
                if (this.refreshTimer !== null) {
                    window.clearInterval(this.refreshTimer);
                    this.refreshTimer = null;
                }
            },
        });

        this.win = win;
        this.refreshTimer = window.setInterval(() => void this.update(), 10000);
        return win;
    }

    private buildContent(session: OnlineSession | null, records: MemberRecord[]): HTMLElement {
        const root = make("div", { display: "flex", flexDirection: "column", gap: "10px" });
        root.append(this.header(), this.sessionSummary(session));

        const currentIds = new Set<string>();
        if (session) {
            for (const member of session.members.values()) currentIds.add(memberIdentity(member, session));
        }

        const current = records.filter((record) => currentIds.has(record.identity));
        const past = records.filter((record) => !currentIds.has(record.identity));

        root.append(this.section(
            "現在のメンバー",
            current.length,
            current.map((record) => this.memberCard(record, true)),
            session ? "参加プレイヤーがいません。" : "オンラインに接続していません。",
        ));
        root.append(this.section(
            "過去のメンバー",
            past.length,
            past.map((record) => this.memberCard(record, false)),
            "過去の参加履歴はありません。",
        ));

        return root;
    }

    private header(): HTMLElement {
        const row = make("div", { display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" });

        const refresh = make<HTMLButtonElement>("button", BUTTON_STYLE, "更新");
        refresh.type = "button";
        refresh.addEventListener("click", () => void this.update());

        const clear = make<HTMLButtonElement>("button", BUTTON_STYLE, "履歴クリア");
        clear.type = "button";
        clear.addEventListener("click", () => {
            if (!window.confirm("メンバーの参加履歴をすべて削除しますか？")) return;
            clearMemberHistory();
            this.client.notify("[Members] 参加履歴を削除しました。");
            void this.update();
        });

        const stamp = make("span", {
            marginLeft: "auto",
            opacity: "0.7",
            fontSize: "12px",
        }, `最終更新 ${new Date().toLocaleTimeString("ja-JP")}`);

        row.append(refresh, clear, stamp);
        return row;
    }

    private sessionSummary(session: OnlineSession | null): HTMLElement {
        const box = make("div", {
            padding: "8px 10px",
            borderRadius: "8px",
            background: "rgba(255, 255, 255, 0.06)",
            border: "1px solid rgba(255, 255, 255, 0.1)",
            fontSize: "13px",
        });

        if (!session) {
            box.append(make("div", { fontWeight: "600", marginBottom: "4px" }, "セッション情報"));
            addField(box, "接続", "オフライン（過去の参加者のみ表示）");
            return box;
        }

        const self = [...session.members.values()].find((member) => member.key === session.me);
        const selfName = self?.profile?.name?.trim() || "ハンター";

        box.append(make("div", { fontWeight: "600", marginBottom: "4px" }, "セッション情報"));
        addField(box, "接続", "オンライン");
        addField(box, "部屋名", display(session.roomName?.trim() || null));
        addField(box, "部屋コード", display(session.room));
        addField(box, "合言葉", session.role === "host" ? display(session.pass) : "非公開");
        addField(box, "役割", roleText(session.role));
        addField(box, "自分", `${selfName} (key: ${display(session.me)}, id: ${display(session.id)})`, true);
        addField(box, "参加人数", String(session.members.size));
        addField(box, "募集", display(session.recruiting));
        addField(box, "狩猟中", display(session.hunting));
        return box;
    }

    private section(title: string, count: number, cards: HTMLElement[], emptyText: string): HTMLElement {
        const box = make("section", { marginTop: "2px" });
        box.append(make("div", { fontWeight: "600", marginBottom: "6px" }, `${title} (${count})`));

        if (cards.length === 0) {
            box.append(make("div", { opacity: "0.7", fontSize: "13px" }, emptyText));
            return box;
        }

        for (const card of cards) box.append(card);
        return box;
    }

    private memberCard(record: MemberRecord, current: boolean): HTMLElement {
        const card = make("article", {
            border: "1px solid rgba(255, 255, 255, 0.14)",
            borderRadius: "8px",
            background: "rgba(255, 255, 255, 0.04)",
            padding: "8px 10px",
            marginBottom: "8px",
        });

        const header = make("div", {
            display: "flex",
            alignItems: "center",
            gap: "6px",
            flexWrap: "wrap",
            marginBottom: "6px",
        });
        header.append(make("strong", { fontSize: "15px" }, record.name));
        if (record.self) header.append(tag("あなた", "#2b6cb0"));
        if (record.host) header.append(tag("ホスト", "#b7791f"));
        header.append(tag(current ? "現在" : "過去", current ? "#2f855a" : "#4a5568"));
        if (!current) header.append(tag("接続情報は最終確認時", "#4a5568"));

        const grid = make("div", {
            display: "grid",
            gridTemplateColumns: "minmax(96px, auto) minmax(0, 1fr)",
            columnGap: "10px",
            rowGap: "3px",
            fontSize: "13px",
        });

        addField(grid, "プレイヤーID", display(record.id), true);
        addField(grid, "メンバーキー", display(record.key), true);
        addField(grid, "キャラクター", characterText(record));
        addField(grid, "スペシャル", specialText(record.special));
        addField(grid, "ギルドカード", display(record.card), true);
        addField(grid, "部屋役割", roleText(record.room.role));
        addField(grid, "最終部屋", `${display(record.room.name)} (${display(record.room.room)})`);
        addField(grid, "合言葉", record.room.pass === null ? "非公開/不明" : record.room.pass, true);
        addField(grid, "自分のキー", display(record.room.me), true);
        addField(grid, "募集", display(record.room.recruiting));
        addField(grid, "狩猟中", display(record.room.hunting));
        addField(grid, "初回確認", formatDate(record.firstSeenAt));
        addField(grid, "最終確認", formatDate(record.lastSeenAt));
        addField(grid, "退出確認", formatDate(record.leftAt));
        addField(grid, "参加回数", String(record.seenCount));
        addField(grid, "IPアドレス", addressText(record), true);
        addField(grid, "IP取得時刻", formatDate(record.addressesCapturedAt));

        const connection = record.connection;
        if (connection) {
            addField(grid, "ピアID", display(connection.peerId), true);
            addField(grid, "ピアキー", display(connection.peerKey), true);
            addField(grid, "参加完了", display(connection.joined));
            addField(grid, "接続状態", display(connection.connectionState));
            addField(grid, "ICE状態", display(connection.iceConnectionState));
            addField(grid, "ICE収集", display(connection.iceGatheringState));
            addField(grid, "シグナリング", display(connection.signalingState));
            addField(grid, "データCh", `rel: ${display(connection.relayState)} / fast: ${display(connection.fastState)}`);
            addField(grid, "通信遮断", display(connection.quiet));
            addField(grid, "最終通信", formatDate(connection.lastHeardAt));
            addField(grid, "接続開始", formatDate(connection.peerBornAt));
        }

        const details = document.createElement("details");
        details.style.marginTop = "6px";
        details.append(
            make("summary", { cursor: "pointer", fontSize: "12px", opacity: "0.8" }, "生データ"),
            make("pre", {
                margin: "6px 0 0",
                padding: "8px",
                borderRadius: "6px",
                background: "rgba(0, 0, 0, 0.35)",
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
                fontSize: "11px",
                maxHeight: "180px",
                overflow: "auto",
            }, JSON.stringify({
                profile: record.profileRaw,
                connection: record.connection,
                room: record.room,
            }, null, 2)),
        );

        card.append(header, grid, details);
        return card;
    }
}

export default MembersCommand;
