# BoardEasy PRD and Technical Architecture

## 1. Problem Statement
Bus booking apps expose many boarding points, but users do not know which one is actually nearest to them. They manually copy each boarding point name, paste it into Google Maps, compare distances, and then return to the booking flow. This creates friction, delays decisions, and increases the chance of choosing the wrong boarding point.

## 2. Target Users
- Mobile-first bus travelers booking intercity tickets
- Users with limited time who need a fast boarding point decision
- Users booking on behalf of family members
- Travel agents or assistants helping customers choose boarding points
- Users in India and similar markets where boarding point lists are often embedded in screenshots or PDFs

## 3. User Pain Points
- Boarding points are presented as plain text without distance context
- Users have to manually search each boarding point one by one
- Copying names across apps is tedious on mobile
- Many users do not know their exact current location
- Some boarding points are ambiguous, misspelled, or formatted inconsistently
- Search and comparison cause decision fatigue during checkout

## 4. Core Value Proposition
BoardEasy turns a screenshot or pasted boarding-point list into a ranked, map-based recommendation engine. It extracts the boarding points automatically, cleans them, asks for the user’s location, geocodes the stops, and recommends the nearest practical boarding point with a confidence score.

## 5. MVP Scope
### Included
- Landing page with product explanation and primary CTA
- Screenshot upload or paste flow
- OCR extraction with visible progress
- Text cleaning and boarding-point parsing
- Editable review list for extracted points
- Current location or manual location selection
- City context input
- Geocoding using a local dataset first, then Nominatim fallback
- Haversine distance calculation
- Map visualization with React Leaflet and OpenStreetMap
- Ranked boarding-point list with nearest recommendation
- Confidence score and geocoding status
- Demo mode with seeded sample inputs
- Responsive, mobile-first UI

### Out of Scope for MVP
- Authentication and user accounts
- Payment or checkout flows
- Trip history and saved favorites
- Real-time GPS background tracking
- Multi-language OCR tuning
- Backend persistence and database sync
- Route optimization across multiple boarding points
- Admin tooling for dataset management
- Native mobile app builds

## 6. User Journey
1. User lands on BoardEasy and understands the value in one screen.
2. User uploads or pastes a screenshot of boarding points.
3. OCR runs and shows progress feedback.
4. Extracted boarding points are normalized and shown for review.
5. User edits incorrect names or removes noise.
6. User enters city context and chooses current location or types a manual location.
7. The app geocodes each boarding point using the local dataset first.
8. When local matching fails, the app calls Nominatim as a fallback.
9. Distances are calculated and ranked.
10. A map and list show the nearest recommended boarding point.
11. User can switch inputs, retry failed geocodes, or use demo mode.

## 7. Main Screens
- Landing page
- OCR upload screen
- Extracted points review screen
- Location selection screen
- Results screen with map and ranking
- Demo mode screen or seeded example state
- Error and fallback states

## 8. Functional Requirements
### Input and OCR
- Accept image upload and paste input
- Show upload validation and file errors
- Run OCR on images with progress
- Preserve raw OCR output for debugging and retries

### Parsing and Review
- Clean extracted text into boarding-point candidates
- Filter noise, duplicates, and empty entries
- Let users edit, add, and delete boarding points
- Allow manual corrections before geocoding

### Location and Context
- Support browser geolocation when available
- Support manual location entry
- Accept city context to improve geocoding accuracy

### Geocoding and Ranking
- Search local dataset first for deterministic matches
- Fall back to Nominatim when needed
- Compute distances using Haversine formula
- Sort boarding points by nearest distance
- Surface a recommended best boarding point
- Calculate confidence score from match quality, geocode quality, and location certainty

### Map and Results
- Show user location and boarding-point markers on a map
- Display failed geocodes separately
- Highlight the recommended stop
- Allow map/list interaction and result inspection

### Demo and Resilience
- Provide demo mode with mock data
- Handle partial failures gracefully
- Allow retries without full page reload

## 9. Non-Functional Requirements
- Mobile-first responsive design
- Fast first load and progressive rendering
- Clear loading, empty, and error states
- Accessible contrast, labels, and keyboard interaction
- Modular TypeScript architecture
- Deterministic local matching where possible
- Minimal dependency coupling to backend assumptions
- Easy transition to a future FastAPI or Node backend

## 10. Error Cases
- OCR fails or returns low-confidence text
- Image upload is too large or wrong format
- No boarding points are detected
- User denies location permissions
- Manual location input is empty or ambiguous
- Local geocoding dataset has no match
- Nominatim rate limits or returns no result
- Multiple boarding points resolve to similar names
- Map tiles fail to load
- Browser is offline

## 11. Data Flow
1. Input image or pasted screenshot enters the OCR feature.
2. OCR produces raw text and confidence signals.
3. Parser cleans text into a candidate boarding-point list.
4. User edits the list if needed.
5. Location input produces a coordinate pair.
6. Geocoding resolves each candidate to coordinates.
7. Distance utility calculates meters or kilometers from user location.
8. Ranking logic sorts results and selects the best match.
9. UI renders map markers, ranking cards, and a recommendation panel.
10. Failures and unresolved items are surfaced for retry or manual correction.

## 12. Folder Structure
```text
src/
  components/
  features/
    ocr/
    maps/
  pages/
  data/
  hooks/
  types/
  utils/
  styles/
  assets/
```

### Scalable Structure Notes
- `components` holds reusable design-system primitives
- `features/ocr` contains OCR extraction, parsing, and review logic
- `features/maps` contains geocoding, ranking, and map-related UI orchestration
- `data` stores local boarding-point datasets and demo fixtures
- `types` stores shared TypeScript models
- `utils` stores pure helpers like distance and text cleanup
- `pages` defines route-level screens

## 13. TypeScript Data Models
```ts
export type LocationSource = 'geo' | 'manual' | 'demo';
export type GeocodeSource = 'local' | 'nominatim' | 'manual' | 'unknown';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface UserLocation {
  label: string;
  coordinates: Coordinates;
  source: LocationSource;
}

export interface BoardingPointCandidate {
  id: string;
  rawText: string;
  label: string;
  normalizedLabel: string;
  cityHint?: string;
  isEditable: boolean;
}

export interface GeocodedBoardingPoint extends BoardingPointCandidate {
  coordinates?: Coordinates;
  geocodeSource: GeocodeSource;
  geocodeConfidence: number;
  distanceMeters?: number;
  distanceLabel?: string;
  status: 'resolved' | 'partial' | 'failed';
  failureReason?: string;
}

export interface RankingResult {
  recommendedId?: string;
  items: GeocodedBoardingPoint[];
  confidenceScore: number;
}

export interface OcrResult {
  rawText: string;
  progress: number;
  confidence?: number;
  language?: string;
}
```

## 14. Component Architecture
### Page-Level Components
- Landing page hero
- Upload and paste workspace
- Review/edit panel
- Location picker panel
- Results dashboard

### Feature Components
- OCR extractor
- Boarding point parser preview
- Geocoding status list
- Route ranking list
- Map panel
- Demo state switcher

### Shared UI Components
- Button
- Card
- Input
- Badge
- ProgressBar
- FileUploadBox
- Stepper
- EmptyState
- ErrorMessage
- LoadingSpinner
- Navbar

### Composition Approach
- Pages compose feature containers
- Feature containers compose shared UI primitives
- Logic is isolated in hooks and utils
- Presentational components remain stateless where possible

## 15. Future Backend Architecture
The frontend should be structured so the app can later switch from local-only data access to a backend API with minimal rewrites.

### Proposed Backend Responsibilities
- OCR job persistence and reprocessing
- Board point dataset management
- Cached geocoding lookups
- User sessions and history
- Rate limiting and API key protection
- Analytics and observability

### Proposed API Surface
- `POST /ocr` for OCR job execution
- `POST /geocode` for batch geocoding
- `POST /rank` for ranked route recommendations
- `GET /datasets/boarding-points` for local or remote lookup
- `POST /demo/session` for seeded demo sessions

### Frontend Integration Strategy
- Keep data access behind service modules
- Use typed request and response models
- Avoid direct API calls inside view components
- Treat local dataset access as one implementation of a repository interface
- Replace local mock services with API clients later without changing the UI tree

## 16. Development Phases
### Phase 1
- Project scaffold
- Design system primitives
- Landing page and shell layout
- Demo-ready static states

### Phase 2
- OCR upload and extraction flow
- Parsing and editable review UI
- Location input and validation

### Phase 3
- Local dataset geocoding
- Distance ranking logic
- Map visualization and recommendation panel

### Phase 4
- Nominatim fallback integration
- Error handling and retry states
- Confidence scoring

### Phase 5
- Polish, responsiveness, accessibility, and production hardening
- Prepare backend service boundaries
- Add analytics, telemetry, and persistence hooks later
``