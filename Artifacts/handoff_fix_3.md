# Fix Handoff — Stale model literals in chat.ts VALID_MODELS

## Changes
| File | Change |
|------|--------|
| backend/src/routes/chat.ts | `mixtral-8x7b-32768` → `llama-3.1-8b-instant`; `gemma2-9b-it` → `openai/gpt-oss-120b` in `VALID_MODELS` array |

## Notes
- Previous patch updated `ModelId` in `types.ts` but missed the parallel `VALID_MODELS` literal array in `chat.ts`; TypeScript TS2322 fired because those strings were no longer members of the union.
- Docker rebuild required: `docker compose up --build`
