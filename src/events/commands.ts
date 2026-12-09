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

                e.preventDefault();

                const inputBar = this.client.showCommandBar("/");
                if (!inputBar) {
                    this.client.notify("入力バーの呼び出し失敗")
                    return
                }

                function removeInputBar() {
                    try {
                        inputBar?.remove()
                    } catch {}
                }

                inputBar.addEventListener('keydown', (e) => {
                    if (e.key == "Escape") {
                        removeInputBar();
                        return
                    }

                    if (e.isComposing || e.key !== 'Enter') return;

                    const command = (inputBar as HTMLInputElement).value;
                    if (!command) return;

                    window.__clientPatch.events.emit("playSfxRequest", "button")

                    this.processCommand(command);

                    removeInputBar();
                })

                inputBar.addEventListener("blur", () => {
                    removeInputBar();
                });
                return;
            }
        })
    }
}

export default Event;