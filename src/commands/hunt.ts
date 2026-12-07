import type YajuClient from "../client.js";

class HuntCommand {
    commandName = "hunt";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        if (commands.length != 4) {
            this.client.notify("[Hunt] 例: /hunt [ch] [キャラクター] [モンスターid] [難易度]");
            return;
        }

        const ch = commands[1];
        const mon = commands[2];
        const diff = commands[3];

        window.__game.hunt(ch, mon, diff);

        this.client.notify(`[Hunt] ${mon}を難易度${diff}で召喚しました。`)
    }
}

export default HuntCommand;