import type YajuClient from "../client.js";
import { commands } from "../lib/commands.js";

import TpCommand from "./tp.js";
import VersionCommand from "./version.js";
import TestCommand from "./test.js";
import HuntCommand from "./hunt.js";

export const commandsList = [TpCommand, VersionCommand, TestCommand, HuntCommand]

export function registerCommands(client: YajuClient) {
    for (const Command of commandsList) {
        const command = new Command(client)
        commands.set(command.commandName, command)
    }
}