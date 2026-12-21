export type PageWindowOptions = {
	title?: string;
	x?: number;
	y?: number;
	width?: number;
	height?: number;
	minWidth?: number;
	minHeight?: number;
	content?: HTMLElement | string;
	parent?: HTMLElement;
	onClose?: () => void;
};

type ResizeDirection = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

class WindowManager {
	private windows: Set<PageWindow> = new Set();
	private topZIndex = 10000;

	register(win: PageWindow) {
		this.windows.add(win);
		this.bringToFront(win);
	}

	unregister(win: PageWindow) {
		this.windows.delete(win);
	}

	bringToFront(win: PageWindow) {
		this.topZIndex += 1;
		win.element.style.zIndex = String(this.topZIndex);
		for (const w of this.windows) {
			w.setActive(w === win);
		}
	}

	getAll() {
		return Array.from(this.windows);
	}
}

export const windowManager = new WindowManager();

export class PageWindow {
	readonly element: HTMLDivElement;
	private readonly header: HTMLDivElement;
	private readonly titleEl: HTMLSpanElement;
	private readonly closeBtn: HTMLButtonElement;
	private readonly contentEl: HTMLDivElement;
	private readonly options: PageWindowOptions;
	private destroyed = false;

	constructor(options: PageWindowOptions = {}) {
		this.options = options;

		const parent = options.parent ?? document.getElementById("view") ?? document.body;
		const width = options.width ?? 360;
		const height = options.height ?? 240;
		const x = options.x ?? this.defaultX(width);
		const y = options.y ?? this.defaultY(height);

		this.element = document.createElement("div");
		this.element.className = "yc-window";
		Object.assign(this.element.style, {
			position: "fixed",
			left: `${x}px`,
			top: `${y}px`,
			width: `${width}px`,
			height: `${height}px`,
			minWidth: `${options.minWidth ?? 220}px`,
			minHeight: `${options.minHeight ?? 120}px`,
			display: "flex",
			flexDirection: "column",
			backgroundColor: "rgba(24, 24, 28, 0.96)",
			color: "#ffffff",
			border: "1px solid rgba(255, 255, 255, 0.18)",
			borderRadius: "10px",
			boxShadow: "0 10px 28px rgba(0, 0, 0, 0.45)",
			overflow: "hidden",
			fontFamily: "system-ui, -apple-system, Segoe UI, sans-serif",
			fontSize: "14px",
			pointerEvents: "auto",
			userSelect: "none",
			boxSizing: "border-box",
		} as CSSStyleDeclaration);

		this.header = document.createElement("div");
		this.header.className = "yc-window__header";
		Object.assign(this.header.style, {
			display: "flex",
			alignItems: "center",
			justifyContent: "space-between",
			gap: "8px",
			padding: "8px 10px",
			background: "linear-gradient(180deg, rgba(255,255,255,0.12), rgba(255,255,255,0.04))",
			borderBottom: "1px solid rgba(255, 255, 255, 0.12)",
			cursor: "move",
			flex: "0 0 auto",
			touchAction: "none",
		} as CSSStyleDeclaration);

		this.titleEl = document.createElement("span");
		this.titleEl.className = "yc-window__title";
		this.titleEl.textContent = options.title ?? "Window";
		Object.assign(this.titleEl.style, {
			overflow: "hidden",
			textOverflow: "ellipsis",
			whiteSpace: "nowrap",
			fontWeight: "600",
			fontSize: "13px",
			lineHeight: "1.2",
			pointerEvents: "none",
		} as CSSStyleDeclaration);

		this.closeBtn = document.createElement("button");
		this.closeBtn.className = "yc-window__close";
		this.closeBtn.type = "button";
		this.closeBtn.textContent = "✕";
		this.closeBtn.setAttribute("aria-label", "Close");
		Object.assign(this.closeBtn.style, {
			width: "26px",
			height: "22px",
			border: "none",
			borderRadius: "6px",
			background: "rgba(255, 80, 80, 0.75)",
			color: "#fff",
			cursor: "pointer",
			fontSize: "12px",
			lineHeight: "1",
			display: "flex",
			alignItems: "center",
			justifyContent: "center",
			flex: "0 0 auto",
			padding: "0",
		} as CSSStyleDeclaration);

		this.contentEl = document.createElement("div");
		this.contentEl.className = "yc-window__content";
		Object.assign(this.contentEl.style, {
			flex: "1 1 auto",
			minHeight: "0",
			overflow: "auto",
			padding: "10px",
			userSelect: "text",
			cursor: "default",
			position: "relative",
		} as CSSStyleDeclaration);

		this.header.appendChild(this.titleEl);
		this.header.appendChild(this.closeBtn);
		this.element.appendChild(this.header);
		this.element.appendChild(this.contentEl);

		this.createResizeHandles();

		if (options.content !== undefined) {
			this.setContent(options.content);
		}

		this.bindEvents();
		parent.appendChild(this.element);
		windowManager.register(this);
	}

	private defaultX(width: number): number {
		const count = windowManager.getAll().length;
		const offset = (count % 10) * 28;
		return Math.max(12, Math.round((window.innerWidth - width) / 2) + offset);
	}

	private defaultY(height: number): number {
		const count = windowManager.getAll().length;
		const offset = (count % 10) * 28;
		return Math.max(12, Math.round((window.innerHeight - height) / 2) + offset);
	}

	private bindEvents() {
		this.element.addEventListener("mousedown", () => {
			if (!this.destroyed) windowManager.bringToFront(this);
		});

		this.closeBtn.addEventListener("click", (e) => {
			e.stopPropagation();
			this.close();
		});

		this.closeBtn.addEventListener("mousedown", (e) => {
			e.stopPropagation();
		});

		this.bindDrag();
	}

	private bindDrag() {
		let dragging = false;
		let startX = 0;
		let startY = 0;
		let startLeft = 0;
		let startTop = 0;
		let pointerId = -1;

		const onPointerDown = (e: PointerEvent) => {
			if (e.button !== 0) return;
			if ((e.target as HTMLElement)?.closest("button")) return;
			dragging = true;
			pointerId = e.pointerId;
			startX = e.clientX;
			startY = e.clientY;
			const rect = this.element.getBoundingClientRect();
			startLeft = rect.left;
			startTop = rect.top;
			this.header.setPointerCapture(e.pointerId);
			windowManager.bringToFront(this);
			e.preventDefault();
		};

		const onPointerMove = (e: PointerEvent) => {
			if (!dragging || e.pointerId !== pointerId) return;
			const dx = e.clientX - startX;
			const dy = e.clientY - startY;
			const nextLeft = this.clamp(startLeft + dx, 0, Math.max(0, window.innerWidth - 80));
			const nextTop = this.clamp(startTop + dy, 0, Math.max(0, window.innerHeight - 40));
			this.element.style.left = `${nextLeft}px`;
			this.element.style.top = `${nextTop}px`;
		};

		const onPointerUp = (e: PointerEvent) => {
			if (!dragging || e.pointerId !== pointerId) return;
			dragging = false;
			try {
				this.header.releasePointerCapture(e.pointerId);
			} catch {
				// ignore
			}
		};

		this.header.addEventListener("pointerdown", onPointerDown);
		this.header.addEventListener("pointermove", onPointerMove);
		this.header.addEventListener("pointerup", onPointerUp);
		this.header.addEventListener("pointercancel", onPointerUp);
	}

	private createResizeHandles() {
		const directions: ResizeDirection[] = ["n", "s", "e", "w", "ne", "nw", "se", "sw"];
		for (const dir of directions) {
			const handle = document.createElement("div");
			handle.className = `yc-window__resize yc-window__resize--${dir}`;
			Object.assign(handle.style, this.getResizeHandleStyle(dir));
			handle.addEventListener("pointerdown", (e) => this.startResize(e, dir));
			this.element.appendChild(handle);
		}
	}

	private getResizeHandleStyle(dir: ResizeDirection): Partial<CSSStyleDeclaration> {
		const base: Partial<CSSStyleDeclaration> = {
			position: "absolute",
			zIndex: "2",
			touchAction: "none",
		};
		const edge = "6px";
		const corner = "14px";

		switch (dir) {
			case "n":
				return { ...base, top: "0", left: corner, right: corner, height: edge, cursor: "n-resize" };
			case "s":
				return { ...base, bottom: "0", left: corner, right: corner, height: edge, cursor: "s-resize" };
			case "e":
				return { ...base, top: corner, right: "0", bottom: corner, width: edge, cursor: "e-resize" };
			case "w":
				return { ...base, top: corner, left: "0", bottom: corner, width: edge, cursor: "w-resize" };
			case "ne":
				return { ...base, top: "0", right: "0", width: corner, height: corner, cursor: "ne-resize" };
			case "nw":
				return { ...base, top: "0", left: "0", width: corner, height: corner, cursor: "nw-resize" };
			case "se":
				return {
					...base,
					bottom: "0",
					right: "0",
					width: "16px",
					height: "16px",
					cursor: "se-resize",
				};
			case "sw":
				return { ...base, bottom: "0", left: "0", width: corner, height: corner, cursor: "sw-resize" };
		}
	}

	private startResize(e: PointerEvent, dir: ResizeDirection) {
		if (e.button !== 0) return;
		e.preventDefault();
		e.stopPropagation();
		windowManager.bringToFront(this);

		const handle = e.currentTarget as HTMLDivElement;
		const pointerId = e.pointerId;
		const startX = e.clientX;
		const startY = e.clientY;
		const rect = this.element.getBoundingClientRect();
		const startLeft = rect.left;
		const startTop = rect.top;
		const startWidth = rect.width;
		const startHeight = rect.height;
		const minWidth = this.toPx(this.element.style.minWidth, 220);
		const minHeight = this.toPx(this.element.style.minHeight, 120);

		handle.setPointerCapture(pointerId);

		const onMove = (ev: PointerEvent) => {
			if (ev.pointerId !== pointerId) return;
			const dx = ev.clientX - startX;
			const dy = ev.clientY - startY;

			let nextLeft = startLeft;
			let nextTop = startTop;
			let nextWidth = startWidth;
			let nextHeight = startHeight;

			if (dir.includes("e")) {
				nextWidth = Math.max(minWidth, startWidth + dx);
			}
			if (dir.includes("s")) {
				nextHeight = Math.max(minHeight, startHeight + dy);
			}
			if (dir.includes("w")) {
				nextWidth = Math.max(minWidth, startWidth - dx);
				nextLeft = startLeft + (startWidth - nextWidth);
			}
			if (dir.includes("n")) {
				nextHeight = Math.max(minHeight, startHeight - dy);
				nextTop = startTop + (startHeight - nextHeight);
			}

			this.element.style.left = `${nextLeft}px`;
			this.element.style.top = `${nextTop}px`;
			this.element.style.width = `${nextWidth}px`;
			this.element.style.height = `${nextHeight}px`;
		};

		const onUp = (ev: PointerEvent) => {
			if (ev.pointerId !== pointerId) return;
			handle.removeEventListener("pointermove", onMove);
			handle.removeEventListener("pointerup", onUp);
			handle.removeEventListener("pointercancel", onUp);
			try {
				handle.releasePointerCapture(pointerId);
			} catch {
				// ignore
			}
		};

		handle.addEventListener("pointermove", onMove);
		handle.addEventListener("pointerup", onUp);
		handle.addEventListener("pointercancel", onUp);
	}

	setTitle(title: string) {
		this.titleEl.textContent = title;
	}

	setContent(content: HTMLElement | string) {
		this.contentEl.replaceChildren();
		if (typeof content === "string") {
			const p = document.createElement("div");
			p.style.whiteSpace = "pre-wrap";
			p.style.lineHeight = "1.4";
			p.textContent = content;
			this.contentEl.appendChild(p);
		} else {
			this.contentEl.appendChild(content);
		}
	}

	getContentElement() {
		return this.contentEl;
	}

	setActive(active: boolean) {
		this.element.style.borderColor = active
			? "rgba(120, 200, 255, 0.55)"
			: "rgba(255, 255, 255, 0.18)";
		this.element.style.boxShadow = active
			? "0 12px 32px rgba(0, 0, 0, 0.55)"
			: "0 10px 28px rgba(0, 0, 0, 0.45)";
	}

	close() {
		if (this.destroyed) return;
		this.destroyed = true;
		windowManager.unregister(this);
		this.element.remove();
		this.options.onClose?.();
	}

	isClosed() {
		return this.destroyed;
	}

	private clamp(value: number, min: number, max: number) {
		return Math.min(max, Math.max(min, value));
	}

	private toPx(value: string, fallback: number) {
		const n = Number.parseFloat(value);
		return Number.isFinite(n) ? n : fallback;
	}
}

export function createPageWindow(options: PageWindowOptions = {}) {
	return new PageWindow(options);
}
