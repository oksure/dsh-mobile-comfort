window.__ModuleLoader__.load({
	id: "@oksure/dsh-client-ui-mobile-comfort",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		/**
		 * Touch-device comfort sheet.
		 *
		 * 1. Tooltips are a hover affordance. On touch browsers a tap synthesizes
		 *    mouseenter/focus, and when the tapped control then moves or unmounts
		 *    (sidebar collapse), no trailing mouseleave ever fires, so the bubble
		 *    lingers indefinitely. Coarse pointers get no tooltips at all.
		 * 2. `touch-action: manipulation` on controls removes the double-tap-zoom
		 *    ambiguity (the 300ms click delay and zoom-instead-of-click on rapid
		 *    second taps) without disabling pinch zoom.
		 * 3. Narrow screens need the sidebar as an overlay, not a 280px grid track;
		 *    the composer also needs one stable row instead of flex wrapping.
		 *    DSH 0.1.5 names the collapsed details flag data-rightbar-collapsed.
		 *    DSH 0.2.2-alpha.3 ships its own narrow drawer (data-sidebar-drawer, a
		 *    mask as the frame's first child), so the layout rules and the
		 *    outside-tap handler stand down there and the sidebar column is
		 *    found by name rather than position.
		 * 4. Session HoverCard uses pointerenter without a touch-pointer guard; the
		 *    browser half suppresses that hover path while leaving row onClick intact.
		 * 5. Workspace session groups render only five rows initially; the browser
		 *    half uses the shipped overflow command to expand each group by default.
		 */
		const CSS = [
			"@media (hover: none) and (pointer: coarse) {",
			"  [role=\"tooltip\"] { display: none !important; }",
			"  [data-sidebar-collapsed=\"true\"] > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"Open sidebar\"],",
			"  [data-sidebar-collapsed=\"true\"] > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"New session\"],",
			"  [data-sidebar-collapsed=\"true\"] > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"Add workspace\"],",
			"  [data-sidebar-collapsed=\"true\"] > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"Search sessions\"],",
			"  [data-sidebar-collapsed=\"true\"] > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[class*=\"_rail\"] {",
			"    width: 44px !important;",
			"    height: 44px !important;",
			"    min-width: 44px !important;",
			"    min-height: 44px !important;",
			"  }",
			"}",
			"@media (hover: none) and (pointer: coarse) and (max-width: 700px) {",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer])[data-sidebar-collapsed=\"true\"] {",
			"    grid-template-columns: 0 minmax(0, 1fr) 0 !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer]) > :nth-child(2) {",
			"    grid-column: 2 !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer]) > :nth-child(3) {",
			"    grid-column: 3 !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer])[data-sidebar-collapsed=\"true\"] > :first-child {",
			"    position: absolute !important;",
			"    inset: 0 auto auto 0;",
			"    z-index: 30;",
			"    width: 56px !important;",
			"    height: 72px !important;",
			"    overflow: hidden;",
			"    border: 0;",
			"    background: transparent;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer])[data-sidebar-collapsed=\"true\"] > :nth-child(2) header.wSkVaW_header {",
			"    padding-left: 56px !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer]):not([data-sidebar-collapsed=\"true\"]) {",
			"    grid-template-columns: 0 minmax(0, 1fr) 0 !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer]):not([data-sidebar-collapsed=\"true\"]) > :first-child {",
			"    position: absolute !important;",
			"    inset: 0 auto 0 0;",
			"    z-index: 30;",
			"    width: min(280px, calc(100% - 56px)) !important;",
			"    max-width: calc(100% - 56px) !important;",
			"    box-shadow: 8px 0 24px rgb(0 0 0 / 12%);",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"Collapse sidebar\"],",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"Search sessions\"],",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"View options\"],",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[aria-label=\"Add workspace\"] {",
			"    width: 40px !important;",
			"    height: 40px !important;",
			"    min-width: 40px !important;",
			"    min-height: 40px !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) button[class*=\"_newSession\"] {",
			"    min-height: 44px !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) [class*=\"_sessionRow\"][role=\"treeitem\"][aria-selected] {",
			"    height: 32px !important;",
			"    min-height: 32px !important;",
			"    margin-block: 0 !important;",
			"    position: relative !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) [class*=\"_sessionRow\"][role=\"treeitem\"][aria-selected]::before {",
			"    content: \"\";",
			"    position: absolute;",
			"    inset: -6px 0;",
			"    z-index: 0;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) [class*=\"_sessionRow\"][role=\"treeitem\"][aria-selected] > * {",
			"    position: relative;",
			"    z-index: 1;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) [class*=\"_headerActions\"] {",
			"    width: 84px !important;",
			"    min-width: 84px !important;",
			"    overflow: visible !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-collapsed=\"true\"]) > :is(:first-child:not([data-sidebar-mask]), [class*=\"_sidebarCol\"]) [class*=\"_sectionHeader\"] {",
			"    overflow: visible !important;",
			"  }",
			"  [data-rightbar-collapsed]:not([data-sidebar-drawer]):not([data-sidebar-collapsed=\"true\"])::after {",
			"    content: \"\";",
			"    position: absolute;",
			"    inset: 0;",
			"    z-index: 20;",
			"    pointer-events: auto;",
			"    background: rgb(0 0 0 / 10%);",
			"  }",
			"  .uV2eYG_row {",
			"    flex-wrap: nowrap !important;",
			"    gap: 4px !important;",
			"    padding: 2px 6px 6px !important;",
			"  }",
			"  .uV2eYG_row > :is(.uV2eYG_tools, .uV2eYG_modes, .uV2eYG_trailing) {",
			"    min-width: 0 !important;",
			"    gap: 4px !important;",
			"  }",
			"  .uV2eYG_trailing {",
			"    flex: 1 1 auto !important;",
			"    min-width: 0 !important;",
			"    margin-left: auto !important;",
			"  }",
			"  .uV2eYG_add, .uV2eYG_primary {",
			"    width: 44px !important;",
			"    height: 44px !important;",
			"  }",
			"  button[aria-label^=\"Access mode\"], button[aria-label^=\"Select model\"] {",
			"    min-width: 0 !important;",
			"    min-height: 44px !important;",
			"  }",
			"  .uV2eYG_trailing [data-slot=\"conversation.input.model\"] > * {",
			"    min-width: 0 !important;",
			"    flex: 1 1 0 !important;",
			"  }",
			"  button[aria-label^=\"Select model\"] {",
			"    width: 100% !important;",
			"    max-width: none !important;",
			"  }",
			"  button[aria-label^=\"Select model\"] > span {",
			"    min-width: 0 !important;",
			"    overflow: hidden !important;",
			"    text-overflow: ellipsis !important;",
			"    white-space: nowrap !important;",
			"  }",
			"}",
			"button, [role=\"button\"], a[href], input, select, textarea, label {",
			"  touch-action: manipulation;",
			"}"
		].join("\n");
		const TAG = "@oksure/dsh-client-ui-mobile-comfort/global.css";
		/**
		 * Inject the comfort sheet for the lifetime of the plugin fiber.
		 * @param ctx - Client root context.
		 */
		function apply(ctx) {
			ctx.effect(() => {
				if (typeof document === "undefined") return;
				let tag = document.querySelector("style[data-plugin-css=" + JSON.stringify(TAG) + "]");
				if (tag === null) {
					tag = document.createElement("style");
					tag.dataset.plugin = "@oksure/dsh-client-ui-mobile-comfort";
					tag.dataset.pluginCss = TAG;
					tag.textContent = CSS;
					document.head.appendChild(tag);
				}
				const coarse = window.matchMedia("(hover: none) and (pointer: coarse)");
				// The plugin's own overlay drawer exists only on phone widths (the 700px
				// sheet block). Tablets keep the sidebar as a docked column, so tapping a
				// session or the conversation there must not close it (iPad, 2026-12-09).
				const overlay = window.matchMedia("(hover: none) and (pointer: coarse) and (max-width: 700px)");
				let manualSessionCollapse = false;
				let expandTimer = null;
				let swallowOutsideClick = false;
				let swallowTimer = null;
				const expandAllSessionGroups = () => {
					const frame = document.querySelector("[data-rightbar-collapsed]");
					if (frame?.getAttribute("data-sidebar-collapsed") === "true") {
						manualSessionCollapse = false;
						return;
					}
					if (manualSessionCollapse) return;
					for (const button of document.querySelectorAll("button[class*=\"_sessionOverflowButton\"][aria-expanded=\"false\"]")) button.click();
				};
				const scheduleExpandAllSessionGroups = () => {
					if (expandTimer !== null) return;
					expandTimer = setTimeout(() => {
						expandTimer = null;
						expandAllSessionGroups();
					}, 16);
				};
				expandAllSessionGroups();
				const root = document.getElementById("root") ?? document.body;
				const sessionExpansionObserver = new MutationObserver(scheduleExpandAllSessionGroups);
				sessionExpansionObserver.observe(root, { childList: true, subtree: true });
				const sidebarColumn = (frame) => frame.querySelector(":scope > [class*=\"_sidebarCol\"]") ?? frame.firstElementChild;
				const sessionRowFromTarget = (target) => {
					if (!(target instanceof Element)) return null;
					const row = target.closest("[role=\"treeitem\"][aria-selected]");
					if (!(row instanceof HTMLElement)) return null;
					const actionButton = target.closest("button,[role=\"button\"]");
					if (actionButton !== null && !actionButton.matches("[role=\"treeitem\"]")) return null;
					return row;
				};
				const openMobileSession = (row) => {
					const frame = row.closest("[data-rightbar-collapsed]");
					if (!(frame instanceof HTMLElement) || frame.getAttribute("data-sidebar-collapsed") === "true") return null;
					const sidebar = sidebarColumn(frame);
					if (!(sidebar instanceof HTMLElement) || !sidebar.contains(row)) return null;
					return sidebar;
				};
				const closeDrawerOnOutsidePointer = (event) => {
					if (!overlay.matches || !(event.target instanceof Element)) return;
					const frame = event.target.closest("[data-rightbar-collapsed]");
					if (!(frame instanceof HTMLElement) || frame.hasAttribute("data-sidebar-drawer")) return;
					if (frame.getAttribute("data-sidebar-collapsed") === "true") {
						if (swallowOutsideClick) {
							swallowOutsideClick = false;
							if (swallowTimer !== null) clearTimeout(swallowTimer);
							swallowTimer = null;
						}
						return;
					}
					const sidebar = sidebarColumn(frame);
					if (!(sidebar instanceof HTMLElement) || sidebar.contains(event.target)) return;
					event.preventDefault();
					event.stopPropagation();
					sidebar.querySelector("button[aria-label=\"Collapse sidebar\"]")?.click();
					swallowOutsideClick = true;
					if (swallowTimer !== null) clearTimeout(swallowTimer);
					swallowTimer = setTimeout(() => { swallowOutsideClick = false; swallowTimer = null; }, 1000);
				};
				const suppressOutsideClick = (event) => {
					if (!swallowOutsideClick) return;
					swallowOutsideClick = false;
					if (swallowTimer !== null) clearTimeout(swallowTimer);
					swallowTimer = null;
					event.preventDefault();
					event.stopImmediatePropagation();
				};
				const suppressTouchHoverCard = (event) => {
					if (!coarse.matches || event.pointerType !== "touch") return;
					if (sessionRowFromTarget(event.target) !== null) event.stopPropagation();
				};
				const rememberManualSessionCollapse = (event) => {
					if (!(event.target instanceof Element)) return;
					const button = event.target.closest("button[class*=\"_sessionOverflowButton\"]");
					if (button?.getAttribute("aria-expanded") === "true") manualSessionCollapse = true;
				};
				const closeDrawerAfterSessionClick = (event) => {
					if (!coarse.matches) return;
					const row = sessionRowFromTarget(event.target);
					if (row === null) return;
					// Close only where the sidebar covers the conversation: the plugin's phone
					// overlay or DSH's native narrow drawer. A docked tablet sidebar stays open.
					if (!overlay.matches && !row.closest("[data-sidebar-drawer]")) return;
					const sidebar = openMobileSession(row);
					if (sidebar === null) return;
					sidebar.querySelector("button[aria-label=\"Collapse sidebar\"]")?.click();
				};
				document.addEventListener("pointerdown", closeDrawerOnOutsidePointer, true);
				document.addEventListener("click", suppressOutsideClick, true);
				document.addEventListener("pointerover", suppressTouchHoverCard, true);
				document.addEventListener("click", rememberManualSessionCollapse, true);
				document.addEventListener("click", closeDrawerAfterSessionClick);
				return () => {
					sessionExpansionObserver.disconnect();
					if (expandTimer !== null) clearTimeout(expandTimer);
					if (swallowTimer !== null) clearTimeout(swallowTimer);
					document.removeEventListener("pointerdown", closeDrawerOnOutsidePointer, true);
					document.removeEventListener("click", suppressOutsideClick, true);
					document.removeEventListener("pointerover", suppressTouchHoverCard, true);
					document.removeEventListener("click", rememberManualSessionCollapse, true);
					document.removeEventListener("click", closeDrawerAfterSessionClick);
					if (tag?.parentNode !== null) tag.remove();
				};
			}, "ui-mobile-comfort: global stylesheet");
		}
		exports.apply = apply;
		exports.inject = [];
		return module.exports;
	}
});
