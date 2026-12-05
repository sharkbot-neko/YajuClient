import type YajuClient from "../client.js";

class Command {
    commandName = "test";
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    execute(commands: string[]) {
        if (commands.length != 2) {
            this.client.notify("[Test] 例: /test [none]");
            return;
        }
    }
}

export default Command;