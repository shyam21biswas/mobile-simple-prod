# LLM Extraction Fallback

BoardEasy now keeps the existing local-first flow:

1. Tesseract OCR reads the screenshot in the browser.
2. The heuristic parser extracts likely boarding points.
3. If local extraction returns no points, or only one point from a noisy multi-line OCR result, the app calls an optional Gemini-powered LLM endpoint.
4. Results from the LLM are sanitized, de-duplicated, and merged into the review list.

## Frontend Configuration

Create `.env.local` if you want to override the endpoint during local development:

```bash
VITE_LLM_EXTRACTION_ENDPOINT=http://localhost:8787/api/extract-boarding-points
```

Leave the variable unset to run fully local OCR and parsing only. In production, the app defaults to `/api/extract-boarding-points` on Vercel.

## Vercel Configuration

Set this environment variable in the Vercel project settings:

```bash
GEMINI_API_KEY=your-gemini-api-key
```

The serverless function at `/api/extract-boarding-points` uses `gemini-2.5-flash` and keeps the provider key off the browser bundle.

The backend also enforces basic validation, a 6 MB image limit, a short Gemini timeout, and a soft per-client rate limit.

## Endpoint Contract

The frontend sends a `POST` request with `multipart/form-data`.

Fields:

- `image`: the original uploaded screenshot file.
- `rawOcrText`: browser OCR text from Tesseract.
- `city`: the current city hint from the app.

Return JSON in any of these shapes:

```json
{
  "boardingPoints": ["Silk Board", "Electronic City Toll", "Madiwala Police Station"],
  "extractedText": "Silk Board\nElectronic City Toll\nMadiwala Police Station"
}
```

```json
{
  "points": [
    { "name": "Silk Board" },
    { "name": "Electronic City Toll" }
  ]
}
```

The client also accepts a top-level JSON array of strings or `{ "name": "..." }` objects.

## Prompt Guidance

Ask the LLM to return only pickup or boarding point place names visible in the screenshot. The model should ignore dropping points, prices, dates, times, seat data, buttons, and instructions. Keep landmark qualifiers when they identify the pickup location, for example `Majestic Near Vinayaka Temple`.

Recommended response schema:

```json
{
  "boardingPoints": ["string"],
  "extractedText": "string"
}
```

Keep this endpoint on a backend so provider API keys are never exposed in the browser bundle.

## Deployment Notes

- The Vercel deployment uses the static Vite build for the UI and an Edge Function for Gemini extraction.
- If you run the frontend locally with `npm run dev`, the fallback endpoint stays disabled unless you explicitly set `VITE_LLM_EXTRACTION_ENDPOINT`.
