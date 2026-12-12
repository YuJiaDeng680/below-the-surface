#!/bin/zsh
cd -- "${0:A:h}"
printf 'Open http://localhost:4173 in your browser. Press Control-C to stop.\n'
python3 -m http.server 4173 --directory dist
