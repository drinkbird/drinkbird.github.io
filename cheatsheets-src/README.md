# DrinkBird cheat sheets: source

The printable sheets behind [blog.drinkbird.com/cheatsheets](https://blog.drinkbird.com/cheatsheets/).
Jekyll ignores this folder (`exclude` in `_config.yml`). What it builds goes into
`assets/cheatsheets/<slug>/` and `images/`, and the page for each sheet lives in
`_cheatsheets/<slug>.md`.

```
cheatsheets-src/
├── build.mjs             renders every PDF, the page previews and the card image
├── brand/
│   ├── sheet.css         the series template: title band, three columns, key chips, footer
│   ├── sheet.js          macOS and Windows & Linux editions, A4 and US Letter
│   ├── card.html         710×360 card for the index page and social previews
│   ├── logo*.svg         DrinkBird logos (same files as the Field Guides)
│   └── fonts/            Nunito Sans and JetBrains Mono, both under the SIL Open Font License
└── <slug>/
    ├── sheet.html        the sheet's content
    └── sheet.json        the text on its card image
```

## Build

```sh
npm install                           # once: brings in playwright-core
npm run cheatsheets                   # every sheet
npm run cheatsheets -- claude-desktop # one sheet
```

The build drives a Chromium-based browser that's already installed: Microsoft
Edge on Windows, otherwise Google Chrome. Point `CHEATSHEET_BROWSER` at
`chrome` or `msedge` if it can't find one. It writes, for each sheet:

- `assets/cheatsheets/<slug>/drinkbird-<slug>-cheat-sheet-{macos,windows}-{a4,letter}.pdf`,
  or `drinkbird-<slug>-cheat-sheet-{a4,letter}.pdf` for a sheet with one edition
- `assets/cheatsheets/<slug>/page-1.jpg`, `page-2.jpg`, … (A4, macOS) for the landing page
- `images/cheatsheet-<slug>-1x.jpg` and `-2x.jpg`, the card and social image

The build stops if any column runs past the bottom of its page, so a PDF never
ships with clipped text. It prints the spare pixels in each column, which is
the room left for edits. US Letter is the tighter of the two sizes.

To preview while you write, open `<slug>/sheet.html?os=mac&paper=a4` in a
browser (`os=win`, `paper=letter` for the other editions) and print preview it.

## Write a sheet

Copy `claude-desktop/` to a new folder and keep the markup:

- Each `.page` has a `header.band` (`.band.slim` after the first page), a
  `.cols` with three `.col` divs of `<section>`s, and a `footer.foot`.
  Balance the columns by hand. Spare height is spread between sections.
- End the last page's footer with the `.byline`. It says how the sheet was
  made, and a printout doesn't carry the blog's About page.
- Write shortcuts the macOS way: `<k>Cmd+Shift+D</k>`. The Windows & Linux
  edition turns Cmd into Ctrl, Option into Alt and Cmd+Ctrl into Ctrl+Alt.
  Where Windows differs, add `win="F11"`; where the Mac differs, add `mac="⌥Space"`.
- Text for one edition only goes in `.mac-only` or `.win-only`.
- A sheet about a terminal tool sets `<html data-keys="text">`, so macOS keys
  read Ctrl+R and Option+P, the way terminal docs write them, instead of ⌃R and ⌥P.
- A sheet that isn't about keyboards sets `"editions": false` in `sheet.json`.
  It builds one PDF per paper size, and its page lists one download with no
  `edition` name.
- An optional `aside.strip` above the footer holds four short tips. Add
  `class="t"` tables, `.dl` rows, `.tip` boxes and `ol.steps` as needed, and
  `.nw` to keep a command or a URL part on one line.

Then add `_cheatsheets/<slug>.md` (copy `claude-desktop.md`): title, excerpt,
`last_updated` date, `series_order`, downloads, previews, contents and
sources. The index page and the "More cheat sheets" list pick it up from there.
Optional fields:

- `notice`: a sentence before the sharing note, such as a trademark notice.
- `companions`: slugs of sheets that pair with this one. Each shows as a
  "Goes well with" card instead of in "More cheat sheets". List the pairing on
  both sheets, and point to the other sheet on both PDFs.
- `course`: the slug of a course the sheet comes from, such as `engineers-mba`.
  The sheet's page shows the course, and the course page shows the sheet.

Sources that start with `/` are pages on the blog and open in the same tab.

## Keeping sheets current

Every sheet and its page say when the sheet was last updated. When something
changes, fix `sheet.html` and the date on it, update `last_updated` and add an
entry to `updates` in the page's front matter, then rebuild. The file names
stay the same, so links keep working.
