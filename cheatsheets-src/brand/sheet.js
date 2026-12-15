// DrinkBird cheat sheets: editions and key chips.
//
// Open a sheet as sheet.html?os=mac|win&paper=a4|letter. build.mjs does the same.
//
//   <k>Cmd+Shift+D</k>         macOS: ⇧⌘D   Windows & Linux: Ctrl+Shift+D
//   <k win="F11">Ctrl+Cmd+F</k> a different key on Windows & Linux
//   <k mac="⌥Space">...</k>    a different key on macOS
//   <span class="mac-only">    text for one edition only (also .win-only)
//
// Write shortcuts the macOS way, as Anthropic's docs do. On Windows & Linux,
// Cmd becomes Ctrl, Option becomes Alt, and Cmd+Ctrl becomes Ctrl+Alt.
//
// <html data-keys="text"> spells macOS keys out (Ctrl+R, Option+P) instead of
// using symbols. Terminal sheets use it, because terminal docs write keys that way.
(function () {
  const q = new URLSearchParams(location.search);
  const os = q.get('os') === 'win' ? 'win' : 'mac';
  const paper = q.get('paper') === 'letter' ? 'letter' : 'a4';
  const root = document.documentElement;
  root.dataset.os = os;
  root.dataset.paper = paper;

  const size = document.createElement('style');
  size.textContent = paper === 'letter'
    ? '@page { size: 8.5in 11in; margin: 0 } :root { --page-w: 8.5in; --page-h: 11in; --pad-x: 11mm }'
    : '@page { size: 210mm 297mm; margin: 0 } :root { --page-w: 210mm; --page-h: 297mm }';
  document.head.appendChild(size);

  const MAC = { cmd: '⌘', shift: '⇧', option: '⌥', alt: '⌥', ctrl: '⌃', enter: '⏎', return: '⏎',
    esc: 'Esc', tab: 'Tab', space: 'Space', up: '↑', down: '↓', left: '←', right: '→', backspace: '⌫' };
  const MAC_ORDER = ['ctrl', 'option', 'alt', 'shift', 'cmd'];
  const WIN = { ctrl: 'Ctrl', alt: 'Alt', shift: 'Shift', enter: 'Enter', return: 'Enter', esc: 'Esc',
    tab: 'Tab', space: 'Space', up: '↑', down: '↓', left: '←', right: '→', backspace: 'Backspace' };
  const WIN_ORDER = ['ctrl', 'alt', 'shift'];

  function parts(spec) {
    return spec.split('+').map(s => s.trim()).filter(Boolean);
  }

  function mac(spec) {
    const p = parts(spec);
    const mods = p.filter(x => MAC_ORDER.includes(x.toLowerCase()))
      .sort((a, b) => MAC_ORDER.indexOf(a.toLowerCase()) - MAC_ORDER.indexOf(b.toLowerCase()));
    const keys = p.filter(x => !MAC_ORDER.includes(x.toLowerCase()));
    const sym = x => MAC[x.toLowerCase()] || x;
    // A bare modifier (for "Option-click") reads better as a word.
    if (!keys.length && mods.length === 1) return { cmd: '⌘ Cmd', option: '⌥ Option', alt: '⌥ Option', shift: '⇧ Shift', ctrl: '⌃ Ctrl' }[mods[0].toLowerCase()];
    return mods.map(sym).join('') + keys.map(sym).join(' ');
  }

  // Spelled-out macOS keys for sheets that set <html data-keys="text">.
  const MAC_TEXT = { cmd: 'Cmd', shift: 'Shift', option: 'Option', alt: 'Option', ctrl: 'Ctrl', enter: 'Enter',
    return: 'Enter', esc: 'Esc', tab: 'Tab', space: 'Space', up: '↑', down: '↓', left: '←', right: '→', backspace: 'Delete' };

  function macText(spec) {
    const p = parts(spec);
    const mods = p.filter(x => MAC_ORDER.includes(x.toLowerCase()))
      .sort((a, b) => MAC_ORDER.indexOf(a.toLowerCase()) - MAC_ORDER.indexOf(b.toLowerCase()));
    const keys = p.filter(x => !MAC_ORDER.includes(x.toLowerCase()));
    return [...mods, ...keys].map(x => MAC_TEXT[x.toLowerCase()] || x).join('+');
  }

  function win(spec) {
    let p = parts(spec).map(x => x.toLowerCase() === 'option' ? 'alt' : x);
    const hasCmd = p.some(x => x.toLowerCase() === 'cmd');
    if (hasCmd) p = p.map(x => x.toLowerCase() === 'ctrl' ? 'alt' : x.toLowerCase() === 'cmd' ? 'ctrl' : x);
    const lower = p.map(x => x.toLowerCase());
    const mods = WIN_ORDER.filter(m => lower.includes(m));
    const keys = p.filter(x => !WIN_ORDER.includes(x.toLowerCase()));
    const name = x => WIN[x.toLowerCase()] || x;
    return [...mods.map(name), ...keys.map(name)].join('+');
  }

  const macKeys = root.dataset.keys === 'text' ? macText : mac;
  for (const k of document.querySelectorAll('k')) {
    const spec = k.textContent;
    const text = os === 'mac' ? (k.getAttribute('mac') || macKeys(spec)) : (k.getAttribute('win') || win(spec));
    const chip = document.createElement('kbd');
    chip.textContent = text;
    k.replaceWith(chip);
  }

  for (const el of document.querySelectorAll('[data-mac][data-win]')) {
    el.textContent = el.dataset[os];
  }
})();
