export interface OnlineProfile {
    name?: string;
    character?: string;
    special?: string | boolean;
}

export interface OnlineMember {
    key: string;
    profile: OnlineProfile;
    host: boolean;
}

export interface OnlinePeer {
    pc?: RTCPeerConnection;
    id?: string;
    joined?: boolean;
}

export interface OnlineSession {
    role: "host" | "guest" | null;
    me: string | null;
    members: Map<string, OnlineMember>;
    peers: Map<string, OnlinePeer>;
}

export interface OnlineUi {
    active: boolean;
    readonly session: OnlineSession | null;
}
