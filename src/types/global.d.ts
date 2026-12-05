import type { Player } from "./player.js";

export {};

interface GameClass {
    player: Player
}

declare global {
    interface Window {
        __game: Partial<GameClass>;
    }
}