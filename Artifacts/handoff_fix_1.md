# Fix Handoff — chat stream hangs on "..." then sometimes errors

## Changes
| File | Change |
|------|--------|
| backend/src/routes/chat.ts | Swapped `req.on('close', ...)` for `res.on('close', ...)` guarded by `!res.writableEnded`, so the abort/closed flag is only set on a real premature client disconnect, not on normal request-body completion |

## Notes
- `req.on('close')` fires as soon as the request body is fully read (effectively immediately), not on client disconnect — this caused `closed=true` before any Groq output, breaking the stream loop with no `res.end()` ever sent.
- If running via Docker, rebuild the backend image: `docker compose up --build`
