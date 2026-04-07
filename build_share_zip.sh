#!/bin/zsh
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
EXPORT_DIR="$ROOT_DIR/share-export"
PACKAGE_DIR="$EXPORT_DIR/Pokemon-Echoes-of-Choice"
ZIP_PATH="$EXPORT_DIR/Pokemon-Echoes-of-Choice.zip"

rm -rf "$PACKAGE_DIR"
mkdir -p "$PACKAGE_DIR"

cp "$ROOT_DIR/index.html" "$PACKAGE_DIR/"
cp "$ROOT_DIR/script.js" "$PACKAGE_DIR/"
cp "$ROOT_DIR/style.css" "$PACKAGE_DIR/"
cp "$ROOT_DIR/serve.py" "$PACKAGE_DIR/"

cat > "$PACKAGE_DIR/HOW_TO_PLAY.txt" <<'EOF'
Pokemon: Echoes of Choice

Fastest way to play:
1. Open index.html in any modern browser.
2. Type the main character name.
3. Start Season 1.
4. The game autosaves after every choice.

If the browser blocks local features:
1. Run serve.py with Python 3.
2. Open http://127.0.0.1:8000 in the browser.

Notes:
- Saves stay in the browser on that computer.
- The story routes back into three endings.
- Use the Home button to return to the setup screen without clearing progress.
EOF

rm -f "$ZIP_PATH"
cd "$EXPORT_DIR"
zip -rq "$ZIP_PATH" "Pokemon-Echoes-of-Choice"

echo "Created:"
echo "$ZIP_PATH"
