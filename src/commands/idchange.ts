import type YajuClient from "../client.js";

class IdChangeCommand {
    commandName = "idchange";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        if (commands.length != 2) {
            this.client.notify("[IDChange] 例: /idchange random");
            return;
        }

        const action = commands[1];
        if (action == "random") {
            const newId = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join('');
            window.localStorage.setItem("homonster-online-id", newId)
            this.client.notify(`[IDChange] ${newId}に変更しました。`)
        }
    }
}

export default IdChangeCommand;