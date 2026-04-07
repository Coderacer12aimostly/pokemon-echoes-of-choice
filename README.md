# Pokemon: Echoes of Choice

A browser-based choose-your-own-path Pokemon-themed story game with:

- custom trainer name input
- automatic scene-by-scene review updates after every choice
- Ash as the lead guide, plus Clemont, Bonnie, Serena, and Dawn across the route
- four story decision points that converge into three endings
- autosave in the browser so you can resume later
- a season and chapter presentation for every scene

## Run in IntelliJ IDEA

1. Open this folder as a project:
   - `/Users/theodoremengeringhaus/IdeaProjects/escape-game`
2. Right click `index.html` and choose **Open in Browser**

Or run a local server from IntelliJ:

1. Open `serve.py`
2. Click the Run icon next to `if __name__ == "__main__":`
3. Open `http://127.0.0.1:8000`

## Files

- `index.html` - start screen and story layout
- `style.css` - the Pokemon-inspired visual theme and responsive layout
- `script.js` - branching story engine, recaps, autosave, and ending logic
- `serve.py` - local development server
- `build_share_zip.sh` - packages the game into a shareable zip

## Share It

1. Run `./build_share_zip.sh`
2. Send the generated zip from `share-export`
3. The other person can unzip it and open `index.html`
