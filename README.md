# Winc for Raycast

[简体中文](README.zh-CN.md)

Open a recent [Winc](https://winc.si/) project from [Raycast](https://www.raycast.com/) on macOS.
Search by a name you remember, check the current Git branch and press Return to open the folder.

This is an independent community extension. The list and command name are in English,
with Chinese search prompts, alias controls and status messages.

## Install from source

Install Winc and Raycast, start Raycast and open at least one local folder in Winc.
Use Node.js 26 with npm and Git to build the extension.

```sh
git clone https://github.com/loveyu233/raycast-winc.git
cd raycast-winc
npm ci
npm run dev
```

Search for `winc search` in Raycast. Once **Search Recent Projects** appears under **Winc**,
press Ctrl+C in the terminal to stop the watcher. The command stays installed.
To update an existing local installation after editing the source, run `npm run install:local`.

## Find and label projects

| Action                                                   | Shortcut          |
| -------------------------------------------------------- | ----------------- |
| Choose a project and open it in Winc                     | ↑ / ↓ then Return |
| Add or edit an alias                                     | ⌘ E               |
| Save the alias, or clear the field and save to remove it | ⌘ Return          |
| Cancel editing                                           | Esc               |
| View available actions                                   | ⌘ K               |

For example, give `shop/api` the alias **Checkout**. Search for either `Checkout` or `api`
to find it. Each row shows the last two directory names. Hover over the path to see the
full location. An alias never renames a folder.

## Read Git status

The extension runs local `git status` checks in the background each time the list opens.

- A green check means a clean working tree. A detached HEAD shows a short commit ID.
- Orange shows the number of changed entries, including staged, unstaged and untracked items.
  Git can count an entire untracked folder as one entry.
- Red shows conflicts. Hover over the count to see the total number of changes.
- `↑2 ↓1` means two commits ahead of and one behind the locally recorded upstream.
  The extension never runs `git fetch`.

A folder without Git has no badge. Missing Git, errors or a four-second timeout also hide the badge.
The command runs at most four Git checks at once.

Git is optional. The extension checks the developer directory selected by `xcode-select -p` and uses
its Git executable directly. If Xcode or Command Line Tools are unavailable, Git badges are hidden.

## Data and privacy

The command reads the `recent` array in `~/Library/Application Support/winc/state.json`,
preserves its order and skips duplicate or inaccessible paths. It does not write to Winc's history.
Opening a folder in Winc can update that history.

Raycast LocalStorage stores aliases keyed by absolute path. Moving a folder requires a new alias.
The extension has no analytics or upload service. Paths, aliases and branch names can appear
on screen. Redact them before sharing screenshots or error messages.

If reading the history fails, choose **Retry** (⌘ R) to reload it without leaving the command.
If the list is empty, open a folder in Winc and run the command again. The state file is internal
to Winc and its format may change. The reader is in [src/projects.ts](src/projects.ts).
Tested with Winc 0.4.0 and Raycast 2.18.1 on macOS.

## Development

```sh
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run bundle
```

The build goes to `dist/`. The optional bundle is `winc.rayext`.
Use `npm run bundle` so source maps contain relative paths instead of the build machine’s home directory.
Neither belongs in Git. The [extension icon](artwork/winc.svg) is original artwork.

## License

The original code and artwork are available under your choice of the
[BSD Zero Clause License](LICENSE) or the [MIT License](LICENSE-MIT) (`0BSD OR MIT`).
The Raycast manifest selects MIT. Third-party dependencies retain their own licenses.
