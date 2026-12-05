import type YajuClient from "../client.js";

class Command {
    commandName = "version";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        this.client.notify(`[System] ゲームバージョン: ${window.__game.CONFIG?.version}`)
    }
}

export default Command;