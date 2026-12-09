// YajuClient!!
// Created by ねこDev

import { events } from "./patches/events.js";
import { hooks, HookManager, createHook } from "./patches/hook.js";

// 強制的にdebugを有効化
const hunt = (ch = 'tono', mon = 'tadokoros', diff = 'normal') => {
	selectMonster(mon);
	selectHunter(ch);
	difficulty = diff;
	startBattle();
};
window.__game = {get discoLights() {
		return discoLights;
	},
	get playerBolts() {
		return playerBolts;
	},
	get gameTime() {
		return gameTime;
	},
	set gameTime(v) {
		gameTime = v;
	},
	get onlineUi() {
		return onlineUi;
	},
	get hall() {
		return hall;
	},
	get hallIntro() {
		return hallIntro;
	},
	hunt,
	player,
	emotePlayer,
	partyDialogue,
	get hallCam() {
		return hallCam;
	},
	get monster() {
		return monster;
	},
	get duoList() {
		return duoList;
	},
	get companions() {
		return companions;
	},
	partyTarget,
	cameraRig,
	input,
	CONFIG,
	get playerModel() {
		return playerModel;
	},
	monsterModel,
	get titleMazuidiyosModel() {
		return mazuidiyosModel;
	},
	get battleModel() {
		return battleModel;
	},
	get battleView() {
		return mazuidiyosBattleView;
	},
	voices,
	get movie() {
		return movie;
	},
	pigeon,
	dust,
	effects,
	startBattle,
	startMovie,
	selectMonster,
	blood,
	setParty(keys) {
		partyActive = !!keys;
		if (keys) partySelection.members = keys;
	},
	get companions2() {
		return companions;
	},
	get mode() {
		return mode;
	},
	get selectedMonsterModel() {
		return selectedMonsterModel;
	},
	renderer,
	stage,
	get naokimuraView() {
		return naokimuraView;
	},
	openMyGuildCard,
	showGuildPage,
	openGuildEdit
};

window.__clientPatch = {
	events,
	hooks,
	HookManager,
	createHook
}

events.on("playSfxRequest", (name, volume = 1, rate = 1, peakIn = null, duration = null, allowOverlap = false) => {
    voices.sfx(name, volume, rate, peakIn, duration, allowOverlap);
})