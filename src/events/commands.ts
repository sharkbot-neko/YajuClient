import type YajuClient from "../client.js";
import { commands as registerCommands } from "../lib/commands.js";

class Event {
    client: YajuClient

    constructor(client: YajuClient) {
        this.client = client
    }

    processCommand(command: string) {
        if (!command.startsWith("/")) return;

        const cleanCommand = this.client.removePrefix(command, "/");
        const commands = cleanCommand.split(" ");
            
        const commandName = commands[0];

        const commandData = registerCommands.get(commandName)

        if (commandData) {
            console.log(commandData)
            commandData.execute(commands)
        } else {
            this.client.notify(`[System] 不明なコマンド🥺`)
        }
    }

    register() {
        window.addEventListener("keydown", (e: any) => {
            const target = e.target;
            const isEditing =
                target.tagName === "INPUT" ||
                target.tagName === "TEXTAREA" ||
                target.isContentEditable;
            if (isEditing) return;

            if (e.key == "/") {
                if (!window.__game.player) {
                    this.client.notify("Playerが初期化されていません。")
                    return
                };

                const command = prompt("コマンドを入力: ", "/");
                if (!command) return;
                this.processCommand(command);
                return;
            }
        })
    }
}

export default Event;