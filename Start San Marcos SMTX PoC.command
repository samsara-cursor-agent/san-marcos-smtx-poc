#!/bin/bash
set -e
cd "$(dirname "$0")"

if ! command -v npm >/dev/null 2>&1; then
  osascript -e 'display alert "Node.js is required" message "Install Node.js LTS from https://nodejs.org, then double-click this file again."'
  open "https://nodejs.org"
  exit 1
fi

if [ ! -f .env.local ]; then
  cp .env.example .env.local
  osascript -e 'display alert "Add your Samsara token" message "A .env.local file will open. Paste your demo dashboard token after SAMSARA_API_TOKEN=, save, then double-click this file again."'
  open -e .env.local
  exit 0
fi

if [ ! -d node_modules ]; then
  npm install
fi

# Open the form once the server is up
( sleep 3; open "http://localhost:3000" ) &

npm run dev
