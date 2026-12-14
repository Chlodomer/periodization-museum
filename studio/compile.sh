#!/bin/zsh
set -e
cd "$(dirname "$0")/.."
python3 studio/patch.py
studio/node_modules/.bin/esbuild studio/renderer.js --bundle --minify --outfile=preview/gallery.js
