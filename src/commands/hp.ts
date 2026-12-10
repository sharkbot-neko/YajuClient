import type YajuClient from "../client.js";

class HPCommand {
    commandName = "hp";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        if (commands.length != 3) {
            this.client.notify("[HP] 例: /hp [player] [hp]");
            return;
        }

        const action = commands[1];
        const hp = Number(commands[2]);
        if (!Number.isNaN(hp)) {
            this.client.notify("[HP] HPは数字で入力してください。")
            return;
        }

        if (action == "player") {
            if (!window.__game.player) {
                this.client.notify("[HP] プレイヤーが不明です。")
                return;
            }
            window.__game.player.hp = hp;
            this.client.notify(`[HP] プレイヤーのHPを${hp}にしました。`)
        } else {
            this.client.notify("[HP] 不明な選択肢")
        }
    }
}

export default HPCommand;