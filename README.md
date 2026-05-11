# BoardEasy Mobile

This folder is a simplified mobile-first copy of the main BoardEasy project. It keeps the same backend and OCR flow, but the first-time experience is trimmed down so mobile users can start with fewer choices and less visual clutter.

## What Has Been Done So Far

The app already has the core product flow wired end to end.

### 1. Landing Experience
- A polished landing page explains the product value before the user starts the flow.
- Primary actions let the user upload a screenshot or try a demo immediately.
- The app starts on a landing step and then moves into the workflow once the user begins.

### 2. Screenshot Upload and Paste Support
- Users can upload boarding-point screenshots in PNG, JPG, JPEG, or WEBP format.
- Clipboard image paste is supported when the browser allows `navigator.clipboard.read()`.
- Uploaded images are previewed, tracked in state, and cleaned up when replaced or removed.

### 3. OCR Extraction
- OCR is powered by Tesseract.js on the client.
- The app shows extraction progress while OCR is running.
- Raw OCR text is preserved so users can inspect what was read from the image.
- If OCR produces weak results, the flow can fall back to a Gemini 2.5 Flash endpoint when configured.

### 4. Boarding-Point Parsing and Review
- OCR output is normalized into a list of boarding-point candidates.
- Duplicate, noisy, or low-quality entries are filtered.
- Users can edit the extracted boarding points before ranking.
- Users can add or remove points manually if OCR missed something.

### 5. Location Capture
- The app supports browser geolocation for the user’s current position.
- Manual location entry is also supported when geolocation is unavailable or denied.
- City context is required for better matching and geocoding accuracy.

### 6. Geocoding and Matching
- Boarding points are matched against a local curated dataset first.
- When the local dataset cannot resolve a point, the app falls back to Nominatim.
- User locations can also be resolved through local matching first, then Nominatim.
- The system tracks geocode source and confidence so the UI can explain result quality.

### 7. Distance Ranking and Recommendation
- Distances are calculated from the user location to each resolved boarding point.
- Results are sorted so the nearest practical stop appears first.
- The ranking view surfaces unresolved or failed geocodes instead of hiding them.

### 8. Map and Results View
- Results are displayed with a map using React Leaflet and OpenStreetMap tiles.
- The user location and boarding-point markers are shown together for quick comparison.
- The final screen combines the map, ranking, and status details in one place.

### 9. Demo Flow
- A built-in demo path seeds sample OCR text, boarding points, city context, and location.
- The demo path lets someone understand the experience without uploading a real screenshot.

### 10. Error Handling and Resilience
- The flow handles invalid uploads, missing images, missing boarding points, and denied location access.
- Partial failures are surfaced in the UI instead of crashing the experience.
- Users can start over and retry the workflow without reloading the page.

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Framer Motion
- Lucide React
- React Leaflet
- Leaflet
- Tesseract.js

## Current App Flow

1. Land on the product introduction screen.
2. Upload or paste a boarding-point screenshot, or try the demo.
3. Run OCR and inspect the extracted text.
4. Review and correct boarding-point names.
5. Enter a city and provide your location.
6. Resolve each boarding point to coordinates.
7. Rank the stops by distance.
8. View the nearest boarding point on the map and in the results list.

## Project Structure

- `src/components` reusable UI primitives and layout pieces
- `src/pages` route-level screens
- `src/features` feature-oriented modules for OCR and maps
- `src/hooks` flow and state orchestration hooks
- `src/data` static demo and seed content
- `src/types` shared TypeScript models
- `src/utils` pure helper functions

## Notable Implementation Details

- `src/hooks/useBoardEasyFlow.ts` coordinates the full app state machine.
- `src/features/ocr/runOcr.ts` handles OCR extraction.
- `src/features/ocr/llmExtraction.ts` provides the optional fallback extraction endpoint.
- `src/features/maps/geocode.ts` and `src/features/maps/geocodeBoardingPoint.ts` handle location and stop geocoding.
- `src/features/maps/calculateDistance.ts` ranks results by distance.
- `src/features/flow/ResultsMap.tsx` renders the map view.

## Environment Variables

- `GEMINI_API_KEY`: required by the Vercel API route that calls Gemini 2.5 Flash.
- `VITE_LLM_EXTRACTION_ENDPOINT`: optional local override for the OCR fallback service.

If `VITE_LLM_EXTRACTION_ENDPOINT` is not set, production automatically uses `/api/extract-boarding-points` on Vercel and local development skips the fallback service.

## Deploy To Vercel

1. Push the repository to GitHub.
2. Create a new Vercel project from the repo.
3. Set the Root Directory to `mobile-simple`.
4. Keep the build command as `npm run build` and the output directory as `dist`.
5. Add `GEMINI_API_KEY` in the Vercel Environment Variables panel.
6. Deploy the project.
7. Open the deployed site and test upload, demo, and location flow on a phone.

This folder already includes its own [vercel.json](vercel.json) and mobile-friendly landing flow, so you can deploy it without changing the main project.

If you want to test the Gemini route locally, run Vercel’s local dev server so the `/api/extract-boarding-points` function is available.

## Run Locally

1. Install Node.js 20 or later.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Preview the production build:
   ```bash
   npm run preview
   ```

## Notes

- This copy is meant to be the easier mobile version.
- The original project remains unchanged in the parent folder.
- For production, keep `VITE_LLM_EXTRACTION_ENDPOINT` unset so the app uses the Vercel API route automatically.