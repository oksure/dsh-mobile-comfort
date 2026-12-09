# @oksure/dsh-client-ui-mobile-comfort

Touch-device comfort fixes for the [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) web client, packaged as an out-of-tree `dsh` bundle plugin.

## What it fixes

On phone and tablet browsers the dsh web UI shows six touch-specific problems:

1. **Ghost tooltips.** Tapping a sidebar control synthesizes `mouseenter`/`focus`, which mounts a tooltip; when the tapped control then moves (sidebar collapse animation), no trailing `mouseleave` ever fires on touch browsers, so the bubble lingers indefinitely. Reproduced on WebKit: the tooltip stays visible 3+ seconds after every tap with no pointer anywhere near. This sheet hides `[role="tooltip"]` under `(hover: none) and (pointer: coarse)` — tooltips are a hover affordance, and coarse pointers get none.
2. **Double-tap-zoom ambiguity.** The app ships no `touch-action` rules, so on iOS Safari rapid second taps zoom the page instead of clicking (and first clicks carry the legacy delay). The sheet sets `touch-action: manipulation` on interactive elements, leaving pinch zoom untouched.
3. **Small touch targets.** The collapsed rail controls and composer controls are smaller than a comfortable touch target. The sheet expands them to 44px, and expands the open drawer actions to 40px.
4. **Narrow-screen layout collapse.** The stock layout keeps a 56px sidebar rail on phones, leaving less room for the conversation. The sheet gives the conversation the full viewport width, keeps one 44px menu button at the top, and opens the sidebar as a drawer over the conversation. It explicitly places the conversation in grid column two so it stays visible behind the drawer. Tapping the backdrop closes the drawer without activating an underlying conversation control. Selecting a session also closes it. Both apply only where the sidebar covers the conversation (the plugin overlay at phone widths up to 700px, or the native drawer below 768px); on a tablet the sidebar is a docked column and stays open when a session is chosen or the conversation is tapped. DSH 0.1.5 renamed the layout flag from `data-details-collapsed` to `data-rightbar-collapsed`; the plugin follows that flag. DSH 0.2.2-alpha.3 ships its own drawer below 768px (`data-sidebar-drawer`, with a mask as the frame's first child). There the layout rules and the outside-tap handler stand down, and the plugin finds the sidebar column by class instead of position. Before 0.1.4 the plugin read the mask as the sidebar and pushed the conversation into a zero-width column, which left phones with a blank screen.
5. **Touch hover interception.** The session hover card can treat a touch as hover before the row click is handled. The sheet suppresses that touch-only hover path and leaves the native row click as the activation path.
6. **Collapsed session groups.** The stock workspace browser initially shows only five sessions per workspace. The sheet expands those groups on sidebar entry, while preserving an explicit user request to show fewer until the sidebar is reopened.

Desktop pointers are unaffected: both rules key off input modality (`touch-action`) or pointer class (`hover`/`pointer` media features).

## Install

```sh
dsh plugin --profile web add file:/path/to/dsh-mobile-comfort
```

Then restart the profile (`dsh web`). Verify by loading the UI on a phone: tapping the sidebar toggle must not leave a tooltip behind.

For the drawer regression, run `python3 tests/mobile_comfort_test.py` with Playwright installed. It checks the installed DSH layout flag, full-width conversation behind the 393px touch drawer, outside-tap dismissal without click-through, the 0.2.2-alpha.3 native drawer left to DSH (full-width conversation, no swallowed taps, session tap still closes it), and unchanged 1440px desktop layout.

On POSIX the test gives the browser a short, private temporary directory for its profile socket. The Playwright test profile uses the caller's temporary directory.

## Compatibility and disposable-profile evidence

- Node.js: `>=22.0.0`.
- DSH: `0.1.5-rc.2` and `0.1.7-rc.2` are declared as compatible in `package.json`. The 0.1.2 plugin release gave the closed mobile drawer a full-width conversation and fixed its grid placement and backdrop behavior.
- A disposable profile check passed on DSH `0.1.5-rc.2`: local install, `dsh --profile smoke --help` composition check, and uninstall.
- DSH `0.1.7-rc.2` was checked in a separate isolated `DSH_HOME` using a profile created from the shipped Web template. The plugin installed and composed, the Web server started, and Chromium and WebKit phone views loaded its stylesheet with a full-width conversation. WebKit opened and dismissed the mobile drawer without click-through. The plugin then uninstalled cleanly. Neither test touched the normal profile or session state; rollback remains untested.
- DSH `0.2.1-alpha.1`, `0.2.1-alpha.2` and `0.2.1-alpha.3` were each checked in their own isolated `DSH_HOME` with a profile created from the shipped Web template. For all three: the plugin installed, composed with its `ui-mobile-comfort` row, uninstalled cleanly, and `dsh --profile <name> --dump-config` showed the row present before removal and absent after. On `0.2.1-alpha.2` the Web server also booted and its boot payload listed `@oksure/dsh-client-ui-mobile-comfort/client.js` among the served client modules. The layout contract the stylesheet keys off (`data-rightbar-collapsed`, `data-sidebar-collapsed`) and the selectors it uses (`_sessionOverflowButton`, `Collapse sidebar`) are present in all three releases. Rollback remains untested.
- DSH `0.2.2-alpha.3` was checked on the live gpu profile: at 390px the conversation fills the screen, the native drawer opens, a session tap opens that session and closes the drawer, and a tap outside closes it. Uninstall and rollback were not run.
- DSH `0.2.3-alpha.2` was checked on the live gpu profile: the plugin is installed as a bundle row and its client module is served, `python3 tests/mobile_comfort_test.py` passes against that release, and every selector the sheet keys off (`data-rightbar-collapsed`, `data-sidebar-drawer`, `data-sidebar-mask`, `_sidebarCol`, `_sessionOverflowButton`, the `Open sidebar`/`Collapse sidebar` labels) is still present. The stock 0.2.3 client uses `pointer: coarse` for iOS input-zoom sizing and ships no 44px touch target on the sidebar rail, so the sheet still carries work here. Uninstall and rollback were not run.

## Files

- `lib/client.js` — browser half: injects the responsive stylesheet and the mobile drawer outside-tap handler for the lifetime of the plugin fiber (`ctx.effect`, HMR-safe disposer).
- `lib/index.js` — host half: no-op (browser-only plugin).
- `cordis.patch.yml` — bundle patch inserting the `ui-mobile-comfort` row.

## Notes for upstream

The root causes live in `@deepseek-ai/dsh-client-ui-primitives` (`Tooltip.tsx`: `onFocus` shows immediately and only `disabled` handles the no-mouseleave case) and in the absence of any `touch-action` policy. A full diagnosis with engine-level event traces is in [`docs/mobile-touch-report.md`](docs/mobile-touch-report.md); it is written up to be posted to the upstream Discussions as well.

## License

MIT
