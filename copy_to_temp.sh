mkdir -p ./temp

cp frontend/src/hooks/useChat.ts ./temp/useChat.ts \
  || { echo "ERROR: missing frontend/src/hooks/useChat.ts" >&2; exit 1; }

cp frontend/src/api.ts ./temp/api.ts \
  || { echo "ERROR: missing frontend/src/api.ts" >&2; exit 1; }

cp backend/src/routes/chat.ts ./temp/chat.ts \
  || { echo "ERROR: missing backend/src/routes/chat.ts" >&2; exit 1; }

cp backend/src/index.ts ./temp/index.ts \
  || { echo "ERROR: missing backend/src/index.ts" >&2; exit 1; }

echo "Done. Upload everything in ./temp/"