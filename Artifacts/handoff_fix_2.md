# Fix Handoff — Replace decommissioned Groq models

## Changes
| File | Change |
|------|--------|
| backend/src/types.ts | `mixtral-8x7b-32768` → `llama-3.1-8b-instant` (id + label); `gemma2-9b-it` → `openai/gpt-oss-120b` (id + label) in `ModelId` union and `MODEL_OPTIONS` |
| frontend/src/types.ts | Same replacements as backend |

## Notes
- `mixtral-8x7b-32768` decommissioned by Groq March 2025; `gemma2-9b-it` decommissioned August 2025.
- `llama-3.1-8b-instant` is Groq's official recommended replacement for `gemma2-9b-it` (fast, same speed tier).
- `openai/gpt-oss-120b` is Groq's current featured 120B reasoning model; fills the Mixtral slot with a more capable option.
- Docker rebuild required: `docker compose up --build`
