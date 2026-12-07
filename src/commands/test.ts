import type YajuClient from "../client.js";

class TestCommand {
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

        const action = commands[1];
        if (action == "sfx1") {
            window.__clientPatch.events.emit("playSfxRequest", "button")
        }
    }
}

export default TestCommand;