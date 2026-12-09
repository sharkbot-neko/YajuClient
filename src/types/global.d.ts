import type { Config } from "./config.js";
import type { Player } from "./player.js";
import type { ClientEventEmitter } from "./client.ts";
import type { OnlineUi } from "./online.js";

export {};

interface GameClass {
    CONFIG: Config,
    player: Player,
    hunt: any,
    onlineUi: OnlineUi,
    mode: 'title' | 'difficulty' | 'movie' | 'playing' | 'paused' | 'result'
}

interface ClientPatch {
    events: ClientEventEmitter; // ContentScriptとゲームが通信するためのイベント
}

declare global {
    interface Window {
        __game: Partial<GameClass>;
        __clientPatch: ClientPatch;
    }
}