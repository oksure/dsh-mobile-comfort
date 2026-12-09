#!/usr/bin/env python3
"""Exercise the shipped plugin against the current DSH mobile layout contract."""
import os
import shutil
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
CLIENT = ROOT / 'lib/client.js'
DSH_ROOT = Path(os.environ.get('DSH_PACKAGE_ROOT',
               Path.home() / '.local/lib/node_modules/@deepseek-ai/dsh'))
LAYOUT = DSH_ROOT / 'node_modules/@deepseek-ai/dsh-client-ui-layout/lib/client.js'

source = CLIENT.read_text()
assert 'data-details-collapsed' not in source
assert source.count('data-rightbar-collapsed') >= 16
if LAYOUT.is_file():
  assert '"data-rightbar-collapsed": cols.rightbar === 0' in LAYOUT.read_text()

HTML = '''<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body { margin: 0; }
#root > .frame { display: grid; position: relative;
  grid-template-columns: 280px minmax(0,1fr) 0px; height: 100vh; }
aside { width: 280px; }
#outside { position: absolute; left: 320px; top: 400px; }
</style>
<div id="root"><div class="frame" data-rightbar-collapsed="true">
  <aside><button aria-label="Collapse sidebar">Close</button>
    <div role="treeitem" aria-selected="false">Session</div></aside>
  <main><header class="wSkVaW_header">Heading</header><button id="outside">Outside</button></main><div></div>
</div></div>'''

# 0.2.2-alpha.3 shape: the native narrow drawer puts its mask first and sets
# the grid itself; the plugin must leave both alone.
DRAWER_HTML = '''<meta name="viewport" content="width=device-width,initial-scale=1"><style>
body { margin: 0; }
#root > .frame { display: grid; position: relative; height: 100vh; }
.frame > [data-sidebar-mask] { position: absolute; inset: 0; }
.frame > .x_sidebarCol { position: absolute; inset: 0 auto 0 0; width: 280px; z-index: 70; }
.frame > main { grid-column: 2; }
#outside { position: absolute; left: 320px; top: 400px; }
</style>
<div id="root"><div class="frame" data-rightbar-collapsed="true" data-sidebar-drawer="true"
    style="grid-template-columns: 0px minmax(0px, 1fr) minmax(0px, 0px);">
  <div data-sidebar-mask></div>
  <div class="x_sidebarCol"><button aria-label="Collapse sidebar">Close</button>
    <div role="treeitem" aria-selected="false">Session</div></div>
  <main><button id="outside">Outside</button></main><div></div>
</div></div>'''


def mount(page, html=HTML):
  page.set_content(html)
  page.evaluate('''() => {
    window.__ModuleLoader__ = {load({factory}) { window.mobileComfort = factory(() => {}); }};
    window.closeCount = 0;
    window.outsideCount = 0;
    document.querySelector('#outside').addEventListener('click', () => { window.outsideCount += 1; });
    document.querySelector('button[aria-label="Collapse sidebar"]').addEventListener('click', () => {
      window.closeCount += 1;
      document.querySelector('.frame').setAttribute('data-sidebar-collapsed', 'true');
    });
  }''')
  page.add_script_tag(path=str(CLIENT))
  page.evaluate('window.mobileComfort.apply({effect(fn) { window.disposeMobile = fn(); }});')


# Chromium puts SingletonSocket under its own TMPDIR. Give the browser a short,
# private path even when Playwright's profile lives deep in a task scratch tree.
temp_root = '/tmp' if os.name == 'posix' else None
with TemporaryDirectory(prefix='dsh-mobile-', dir=temp_root) as browser_tmp, sync_playwright() as playwright:
  executable = os.environ.get('DSH_TEST_CHROMIUM') or shutil.which('microsoft-edge')
  launch_options = {'executable_path': executable} if executable else {}
  browser = playwright.chromium.launch(
    headless=True, env={**os.environ, 'TMPDIR': browser_tmp}, **launch_options)
  try:
    phone = browser.new_context(viewport={'width': 393, 'height': 852},
                                is_mobile=True, has_touch=True)
    page = phone.new_page()
    mount(page)
    mobile = page.evaluate('''() => {
      const frame = document.querySelector('.frame');
      return {coarse: matchMedia('(hover: none) and (pointer: coarse)').matches,
        grid: getComputedStyle(frame).gridTemplateColumns,
        position: getComputedStyle(frame.firstElementChild).position,
        center: frame.children[1].getBoundingClientRect().width};
    }''')
    assert mobile['coarse'] and mobile['grid'].split()[0] == '0px', mobile
    assert mobile['position'] == 'absolute', mobile
    assert mobile['center'] == 393, mobile
    page.touchscreen.tap(350, 400)
    assert page.evaluate('window.closeCount') == 1
    assert page.evaluate('window.outsideCount') == 0
    closed = page.evaluate('''() => {
      const frame = document.querySelector('.frame');
      frame.setAttribute('data-sidebar-collapsed', 'true');
      return {grid: getComputedStyle(frame).gridTemplateColumns,
        center: frame.children[1].getBoundingClientRect().width,
        rail: frame.firstElementChild.getBoundingClientRect().height,
        header: getComputedStyle(frame.children[1].querySelector('header')).paddingLeft};
    }''')
    assert closed['grid'].split()[0] == '0px' and closed['center'] == 393, closed
    assert closed['rail'] == 72 and closed['header'] == '56px', closed
    page.get_by_role('button', name='Collapse sidebar').tap()
    assert page.evaluate('window.closeCount') == 2
    phone.close()

    phone = browser.new_context(viewport={'width': 393, 'height': 852},
                                is_mobile=True, has_touch=True)
    page = phone.new_page()
    mount(page, DRAWER_HTML)
    drawer = page.evaluate('''() => {
      const frame = document.querySelector('.frame');
      const main = frame.querySelector('main').getBoundingClientRect();
      const mask = frame.firstElementChild.getBoundingClientRect();
      return {grid: getComputedStyle(frame).gridTemplateColumns,
        mainX: main.x, mainW: main.width, maskW: mask.width};
    }''')
    assert drawer['grid'].split() == ['0px', '393px', '0px'], drawer
    assert drawer['mainX'] == 0 and drawer['mainW'] == 393, drawer
    assert drawer['maskW'] == 393, drawer
    page.touchscreen.tap(350, 400)
    assert page.evaluate('window.closeCount') == 0
    assert page.evaluate('window.outsideCount') == 1
    page.get_by_role('treeitem').tap()
    assert page.evaluate('window.closeCount') == 1
    phone.close()

    # iPad portrait: touch device, but the sidebar is a docked column, not an
    # overlay. Choosing a session or tapping the conversation must leave it open.
    tablet = browser.new_context(viewport={'width': 834, 'height': 1194},
                                 is_mobile=True, has_touch=True)
    page = tablet.new_page()
    mount(page)
    docked = page.evaluate('''() => {
      const frame = document.querySelector('.frame');
      return {coarse: matchMedia('(hover: none) and (pointer: coarse)').matches,
        grid: getComputedStyle(frame).gridTemplateColumns};
    }''')
    assert docked['coarse'] and docked['grid'].split()[0] == '280px', docked
    page.get_by_role('treeitem').tap()
    assert page.evaluate('window.closeCount') == 0
    page.touchscreen.tap(350, 410)
    assert page.evaluate('window.closeCount') == 0
    assert page.evaluate('window.outsideCount') == 1
    tablet.close()

    desktop = browser.new_context(viewport={'width': 1440, 'height': 900})
    page = desktop.new_page()
    mount(page)
    wide = page.evaluate('''() => {
      const frame = document.querySelector('.frame');
      return {coarse: matchMedia('(hover: none) and (pointer: coarse)').matches,
        grid: getComputedStyle(frame).gridTemplateColumns,
        position: getComputedStyle(frame.firstElementChild).position};
    }''')
    assert not wide['coarse'] and wide['grid'].split()[0] == '280px', wide
    assert wide['position'] == 'static', wide
    desktop.close()
  finally:
    browser.close()

print('MOBILE-COMFORT-OK')
