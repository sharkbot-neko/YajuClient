import type YajuClient from "../client.js";
import { commands } from "../lib/commands.js";
import TpCommand from "./tp.js";

export const commandsList = [TpCommand]

export function registerCommands(client: YajuClient) {
    for (const Command of commandsList) {
        const command = new Command(client)
        commands.set(command.commandName, command)
    }
    console.log(commands)
    
}