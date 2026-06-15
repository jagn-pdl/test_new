# Docker rebuild required after this patch: docker compose up --build

grep -q "mixtral-8x7b-32768" backend/src/routes/chat.ts && \
  sed -i "s|'mixtral-8x7b-32768',|'llama-3.1-8b-instant',|" backend/src/routes/chat.ts

grep -q "gemma2-9b-it" backend/src/routes/chat.ts && \
  sed -i "s|'gemma2-9b-it',|'openai/gpt-oss-120b',|" backend/src/routes/chat.ts

# ── Handoff ───────────────────────────────────────────────────────────────────
mkdir -p Artifacts
_n=$(ls Artifacts/handoff_fix_*.md 2>/dev/null | wc -l)
_n=$(( _n + 1 ))
cat > "Artifacts/handoff_fix_${_n}.md" << 'EOF'
# Fix Handoff — Stale model literals in chat.ts VALID_MODELS

## Changes
| File | Change |
|------|--------|
| backend/src/routes/chat.ts | `mixtral-8x7b-32768` → `llama-3.1-8b-instant`; `gemma2-9b-it` → `openai/gpt-oss-120b` in `VALID_MODELS` array |

## Notes
- Previous patch updated `ModelId` in `types.ts` but missed the parallel `VALID_MODELS` literal array in `chat.ts`; TypeScript TS2322 fired because those strings were no longer members of the union.
- Docker rebuild required: `docker compose up --build`
EOF

rm -rf ./temp