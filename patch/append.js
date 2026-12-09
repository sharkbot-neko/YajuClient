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
	openGuildEdit,
	get scene() {
		return scene;
	},
	get camera() {
		return camera;
	},
	THREE
};

const espState = {
	enabled: false,
	group: null,
	pool: [],
};

function espColor(kind) {
	if (kind === "player") return 0x00ff66;
	if (kind === "monster") return 0xff3333;
	if (kind === "companion") return 0x33aaff;
	return 0xffcc33;
}

function ensureEspGroup() {
	if (espState.group) return espState.group;
	const g = new THREE.Group();
	g.name = "yc-esp";
	g.renderOrder = 999;
	g.frustumCulled = false;
	espState.group = g;
	return g;
}

function makeEspMarker(color) {
	const group = new THREE.Group();
	group.visible = false;
	group.frustumCulled = false;

	const ringGeo = new THREE.RingGeometry(0.98, 1.02, 48);
	const ringMat = new THREE.MeshBasicMaterial({
		color,
		side: THREE.DoubleSide,
		transparent: true,
		opacity: 0.9,
		depthWrite: false,
		depthTest: false,
	});
	const ring = new THREE.Mesh(ringGeo, ringMat);
	ring.rotation.x = -Math.PI / 2;
	ring.position.y = 0.05;
	ring.renderOrder = 999;
	ring.frustumCulled = false;

	// vertical line to show height
	const lineGeo = new THREE.BufferGeometry().setFromPoints([
		new THREE.Vector3(0, 0.05, 0),
		new THREE.Vector3(0, 1.8, 0),
	]);
	const lineMat = new THREE.LineBasicMaterial({
		color,
		transparent: true,
		opacity: 0.9,
		depthWrite: false,
		depthTest: false,
	});
	const line = new THREE.Line(lineGeo, lineMat);
	line.renderOrder = 999;
	line.frustumCulled = false;

	// center cross on ground
	const crossGeo = new THREE.BufferGeometry().setFromPoints([
		new THREE.Vector3(-0.25, 0.05, 0), new THREE.Vector3(0.25, 0.05, 0),
		new THREE.Vector3(0, 0.05, -0.25), new THREE.Vector3(0, 0.05, 0.25),
	]);
	const crossMat = new THREE.LineBasicMaterial({
		color,
		transparent: true,
		opacity: 0.9,
		depthWrite: false,
		depthTest: false,
	});
	const cross = new THREE.LineSegments(crossGeo, crossMat);
	cross.renderOrder = 999;
	cross.frustumCulled = false;

	group.add(ring);
	group.add(line);
	group.add(cross);
	group.userData.ring = ring;
	group.userData.line = line;
	group.userData.cross = cross;
	group.userData.color = color;
	return group;
}

function setMarkerColor(marker, color) {
	if (marker.userData.color === color) return;
	marker.userData.color = color;
	marker.userData.ring.material.color.setHex(color);
	marker.userData.line.material.color.setHex(color);
	marker.userData.cross.material.color.setHex(color);
}

function acquireMarker(i, color) {
	let marker = espState.pool[i];
	if (!marker) {
		marker = makeEspMarker(color);
		espState.pool[i] = marker;
		espState.group.add(marker);
	}
	setMarkerColor(marker, color);
	marker.visible = true;
	return marker;
}

function hideUnusedMarkers(fromIndex) {
	for (let i = fromIndex; i < espState.pool.length; i++) {
		const m = espState.pool[i];
		if (m) m.visible = false;
	}
}

function getMonsterRadius(m) {
	if (!m) return 1.5;
	if (m.def && typeof m.def.radius === "number") {
		// def.radius is the collision radius used by the game
		return m.def.radius;
	}
	if (typeof m.radius === "number") return m.radius;
	return 1.5;
}

function getMonsterHeight(m) {
	const def = (m && m.def) ? m.def : {};
	const h = def.hurtHeight || def.height || (def.size || 1.6) * 1.4;
	const n = Number(h);
	return Math.max(1.2, Math.min(8, Number.isFinite(n) ? n : 2.0));
}

function collectEspTargets() {
	const out = [];

	// Player
	try {
		if (typeof player !== "undefined" && player && Number.isFinite(player.x) && Number.isFinite(player.z)) {
			const pr = (typeof CONFIG !== "undefined" && CONFIG && CONFIG.player && typeof CONFIG.player.radius === "number")
				? CONFIG.player.radius : 0.5;
			out.push({ kind: "player", x: player.x, y: player.y || 0, z: player.z, radius: pr, height: 1.8 });
		}
	} catch (e) {}

	// Monsters (main + duo)
	try {
		const monsters = [];
		if (typeof monster !== "undefined" && monster) monsters.push(monster);
		if (typeof duoList !== "undefined" && Array.isArray(duoList)) {
			for (const m of duoList) {
				if (m && m !== monster) monsters.push(m);
			}
		}
		const seen = new Set();
		for (const m of monsters) {
			if (!m || seen.has(m)) continue;
			seen.add(m);
			if (!Number.isFinite(m.x) || !Number.isFinite(m.z)) continue;
			if (m.alive === false) continue;
			if (typeof m.hp === "number" && m.hp <= 0) continue;
			out.push({
				kind: "monster",
				x: m.x,
				y: m.y || 0,
				z: m.z,
				radius: getMonsterRadius(m),
				height: getMonsterHeight(m),
			});
		}
	} catch (e) {}

	// Companions / NPC hunters
	try {
		if (typeof companions !== "undefined" && Array.isArray(companions)) {
			for (const c of companions) {
				const a = c && c.actor;
				if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.z)) continue;
				if (a.alive === false) continue;
				if (typeof a.hp === "number" && a.hp <= 0) continue;
				const pr = (typeof CONFIG !== "undefined" && CONFIG && CONFIG.player && typeof CONFIG.player.radius === "number")
					? CONFIG.player.radius : 0.5;
				out.push({
					kind: "companion",
					x: a.x,
					y: a.y || 0,
					z: a.z,
					radius: pr,
					height: 1.8,
				});
			}
		}
	} catch (e) {}

	return out;
}

function updateEspMarkers() {
	const group = ensureEspGroup();
	if (!espState.enabled) {
		group.visible = false;
		return;
	}
	const sc = (typeof scene !== "undefined") ? scene : null;
	if (!sc) {
		group.visible = false;
		return;
	}
	if (group.parent !== sc) {
		if (group.parent) group.parent.remove(group);
		sc.add(group);
	}
	group.visible = true;

	const targets = collectEspTargets();
	for (let i = 0; i < targets.length; i++) {
		const t = targets[i];
		const marker = acquireMarker(i, espColor(t.kind));
		marker.position.set(t.x, t.y || 0, t.z);

		const r = Math.max(0.2, t.radius || 0.5);
		marker.userData.ring.scale.set(r, r, 1);

		const line = marker.userData.line;
		const pos = line.geometry.attributes.position;
		pos.setY(1, Math.max(0.8, t.height || 1.8));
		pos.needsUpdate = true;

		const cross = marker.userData.cross;
		const s = Math.max(0.35, Math.min(r * 0.35, 0.8));
		cross.scale.set(s, 1, s);
	}
	hideUnusedMarkers(targets.length);
}

function setEspEnabled(enabled) {
	espState.enabled = !!enabled;
	const group = ensureEspGroup();
	group.visible = espState.enabled;
	if (!espState.enabled) hideUnusedMarkers(0);
	return espState.enabled;
}

function isEspEnabled() {
	return !!espState.enabled;
}

// Hook render loop so markers stay in sync.
try {
	if (typeof renderer !== "undefined" && renderer && typeof renderer.render === "function" && !renderer.__ycEspHooked) {
		const origRender = renderer.render.bind(renderer);
		renderer.render = function() {
			try { updateEspMarkers(); } catch (e) { /* keep game rendering */ }
			return origRender.apply(this, arguments);
		};
		renderer.__ycEspHooked = true;
	}
} catch (e) {
	console.warn("[YajuClient] ESP hook failed", e);
}

window.__clientPatch = {
	events,
	hooks,
	HookManager,
	createHook,
	esp: {
		setEnabled: setEspEnabled,
		isEnabled: isEspEnabled,
	}
}

events.on("playSfxRequest", (name, volume = 1, rate = 1, peakIn = null, duration = null, allowOverlap = false) => {
    voices.sfx(name, volume, rate, peakIn, duration, allowOverlap);
})