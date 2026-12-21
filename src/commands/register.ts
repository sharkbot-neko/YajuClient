import type YajuClient from "../client.js";
import { commands } from "../lib/commands.js";

import TpCommand from "./tp.js";
import VersionCommand from "./version.js";
import TestCommand from "./test.js";
import HuntCommand from "./hunt.js";
import IdChangeCommand from "./idchange.js";
import IpCommand from "./ip.js";
import EspCommand from "./esp.js";
import HPCommand from "./hp.js";
import MembersCommand from "./members.js";

export const commandsList = [TpCommand, VersionCommand, TestCommand, HuntCommand, IdChangeCommand, IpCommand, EspCommand, HPCommand, MembersCommand]

export function registerCommands(client: YajuClient) {
    for (const Command of commandsList) {
        const command = new Command(client)
        commands.set(command.commandName, command)
    }
}
