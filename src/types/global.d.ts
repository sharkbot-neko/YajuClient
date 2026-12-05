import type { Config } from "./config.js";
import type { Player } from "./player.js";

export {};

interface GameClass {
    CONFIG: Config,
    player: Player
}

declare global {
    interface Window {
        __game: Partial<GameClass>;
    }
}