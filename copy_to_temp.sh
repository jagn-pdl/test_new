mkdir -p temp
if [ ! -f frontend/tailwind.config.js ]; then echo "Missing frontend/tailwind.config.js" >&2; exit 1; fi
cp frontend/tailwind.config.js temp/
if [ ! -f frontend/src/index.css ]; then echo "Missing frontend/src/index.css" >&2; exit 1; fi
cp frontend/src/index.css temp/
if [ ! -f frontend/src/App.tsx ]; then echo "Missing frontend/src/App.tsx" >&2; exit 1; fi
cp frontend/src/App.tsx temp/
if [ ! -f frontend/src/components/Sidebar.tsx ]; then echo "Missing frontend/src/components/Sidebar.tsx" >&2; exit 1; fi
cp frontend/src/components/Sidebar.tsx temp/