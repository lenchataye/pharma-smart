#!/bin/bash
# Re-creates app.js and style.css from the source modules (keep them identical).
cd "$(dirname "$0")"
cat js/*.js  > ../app.js
cat css/*.css > ../style.css
echo "Rebuilt app.js and style.css"
