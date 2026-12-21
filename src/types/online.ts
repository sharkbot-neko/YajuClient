export interface OnlineProfile {
    name?: string;
    character?: string;
    special?: string | boolean;
    card?: string;
}

export interface OnlineMember {
    key: string;
    id?: string;
    profile: OnlineProfile;
    host: boolean;
}

export interface OnlinePeer {
    pc?: RTCPeerConnection;
    rel?: RTCDataChannel | null;
    fast?: RTCDataChannel | null;
    id?: string;
    peer?: string;
    joined?: boolean;
    heard?: number;
    born?: number;
    profile?: OnlineProfile;
}

export interface OnlineSession {
    id?: string;
    role: "host" | "guest" | null;
    me: string | null;
    room?: string | null;
    roomName?: string;
    pass?: string;
    recruiting?: boolean;
    hunting?: boolean;
    members: Map<string, OnlineMember>;
    peers: Map<string, OnlinePeer>;
    quiet?: (key: string) => "quiet" | null;
}

export interface OnlineUi {
    active: boolean;
    readonly session: OnlineSession | null;
}
