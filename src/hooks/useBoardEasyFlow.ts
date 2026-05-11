import { useEffect, useMemo, useState } from 'react';
import type { AppStep, BoardEasyState, BoardingPoint, GeocodedPoint, UserLocation } from '@/types/appFlow';
import { geocodePlace } from '@/features/maps/geocode';
import { geocodeAllBoardingPoints } from '@/features/maps/geocodeBoardingPoint';
import { rankBoardingPointsByDistance } from '@/features/maps/calculateDistance';
import { runOcr } from '@/features/ocr/runOcr';
import { parseBoardingPoints } from '@/features/ocr/parseBoardingPoints';
import {
  extractBoardingPointsWithLlm,
  mergeBoardingPointSources,
  shouldUseLlmExtractionFallback,
  type LlmExtractionResult,
} from '@/features/ocr/llmExtraction';

const stepOrder: AppStep[] = ['LANDING', 'UPLOAD', 'REVIEW', 'LOCATION', 'RESULTS'];

const initialState: BoardEasyState = {
  currentStep: 'LANDING',
  uploadedImage: null,
  uploadedImageUrl: null,
  ocrProgress: 0,
  boardingPoints: [],
  userLocation: null,
  city: 'Hyderabad',
  geocodedResults: [],
  isLoading: false,
  error: null,
};

const demoLocation: UserLocation = {
  lat: 12.9166,
  lng: 77.6101,
  label: 'BTM Layout, Bengaluru',
};

const acceptedImageTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

const placeholderOcrText = [
  'Madiwala Police Station',
  'Silk Board',
  'Electronic City Toll',
  'Majestic Anand Rao Circle',
  'Hebbal',
].join('\n');

const demoBoardingPoints: BoardingPoint[] = [
  { id: 'demo-1', name: 'Madiwala Police Station' },
  { id: 'demo-2', name: 'Silk Board' },
  { id: 'demo-3', name: 'Electronic City Toll' },
  { id: 'demo-4', name: 'Majestic Anand Rao Circle' },
  { id: 'demo-5', name: 'Hebbal' },
];

function buildExtractionError(boardingPoints: BoardingPoint[], llmResult: LlmExtractionResult | null) {
  if (boardingPoints.length > 0) {
    return null;
  }

  if (llmResult?.status === 'failed') {
    return `We could not identify any boarding points. The AI fallback also failed: ${llmResult.error}`;
  }

  return 'We could not identify any boarding points. Please review the OCR text or upload a sharper screenshot.';
}

function isAcceptedImageType(file: File) {
  return acceptedImageTypes.includes(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name);
}

async function buildGeocodedResults(points: BoardingPoint[], userLocation: UserLocation, city: string) {
  const geocodedPoints = await geocodeAllBoardingPoints(points, city);

  return rankBoardingPointsByDistance(geocodedPoints, userLocation);
}

export function useBoardEasyFlow() {
  const [state, setState] = useState<BoardEasyState>(initialState);

  useEffect(() => {
    return () => {
      if (state.uploadedImageUrl) {
        URL.revokeObjectURL(state.uploadedImageUrl);
      }
    };
  }, [state.uploadedImageUrl]);

  const currentStepIndex = useMemo(
    () => stepOrder.findIndex((step) => step === state.currentStep),
    [state.currentStep],
  );

  const setStep = (step: AppStep) => {
    setState((previous) => ({ ...previous, currentStep: step, error: null }));
  };

  const startUpload = () => setStep('UPLOAD');

  const goBack = () => {
    if (state.currentStep === 'LANDING') return;

    const previousStep = stepOrder[Math.max(currentStepIndex - 1, 0)] ?? 'LANDING';
    setStep(previousStep);
  };

  const startOver = () => {
    setState((previous) => {
      if (previous.uploadedImageUrl) {
        URL.revokeObjectURL(previous.uploadedImageUrl);
      }

      return {
        ...initialState,
        uploadedImageUrl: null,
        ocrProgress: 0,
        currentStep: 'LANDING',
      };
    });
  };

  const setCity = (city: string) => {
    setState((previous) => ({ ...previous, city }));
  };

  const setUserLocation = (userLocation: UserLocation | null) => {
    setState((previous) => ({ ...previous, userLocation }));
  };

  const useCurrentLocation = async (_city: string) => {
    if (!navigator.geolocation) {
      setState((previous) => ({
        ...previous,
        isLoading: false,
        error: 'Location is not supported in this browser. Please enter your location manually.',
      }));
      return false;
    }

    setState((previous) => ({ ...previous, isLoading: true, error: null }));

    return new Promise<boolean>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setState((previous) => ({
            ...previous,
            userLocation: {
              lat: position.coords.latitude,
              lng: position.coords.longitude,
              label: 'Current location',
            },
            isLoading: false,
            error: null,
          }));
          resolve(true);
        },
        (positionError) => {
          setState((previous) => ({
            ...previous,
            isLoading: false,
            error:
              positionError.code === positionError.PERMISSION_DENIED
                ? 'Location permission was denied. Please enter your location manually.'
                : 'Unable to fetch your location. Please enter it manually.',
          }));
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 30000,
        },
      );
    });
  };

  const resolveManualLocation = async (location: string, city: string) => {
    const trimmedLocation = location.trim();
    const trimmedCity = city.trim();

    if (!trimmedCity) {
      setState((previous) => ({
        ...previous,
        error: 'City is required for better boarding point matching.',
      }));
      return false;
    }

    if (!trimmedLocation) {
      setState((previous) => ({
        ...previous,
        error: 'Please enter your location manually.',
      }));
      return false;
    }

    setState((previous) => ({ ...previous, isLoading: true, error: null }));

    const geocode = await geocodePlace(trimmedLocation, trimmedCity);

    if (geocode.lat === undefined || geocode.lng === undefined) {
      setState((previous) => ({
        ...previous,
        isLoading: false,
        error: geocode.error ?? 'We could not resolve that location. Try a nearby landmark or a sharper city name.',
      }));
      return false;
    }

    const resolvedLat = geocode.lat;
    const resolvedLng = geocode.lng;

    setState((previous) => ({
      ...previous,
      userLocation: {
        lat: resolvedLat,
        lng: resolvedLng,
        label: `${trimmedLocation}, ${trimmedCity}`,
      },
      isLoading: false,
      error: null,
    }));

    return true;
  };

  const updateBoardingPoint = (id: string, name: string) => {
    setState((previous) => ({
      ...previous,
      boardingPoints: previous.boardingPoints.map((point) => (point.id === id ? { ...point, name } : point)),
    }));
  };

  const addBoardingPoint = (name = '') => {
    setState((previous) => ({
      ...previous,
      boardingPoints: [
        ...previous.boardingPoints,
        {
          id: crypto.randomUUID(),
          name,
        },
      ],
    }));
  };

  const removeBoardingPoint = (id: string) => {
    setState((previous) => ({
      ...previous,
      boardingPoints: previous.boardingPoints.filter((point) => point.id !== id),
    }));
  };

  const prepareDemo = async () => {
    setState((previous) => ({ ...previous, isLoading: true, ocrProgress: 100, error: null }));

    await new Promise((resolve) => setTimeout(resolve, 800));

    const boardingPoints = demoBoardingPoints;
    const geocodedResults = await buildGeocodedResults(boardingPoints, demoLocation, 'Bengaluru');

    setState((previous) => ({
      ...previous,
      currentStep: 'LOCATION',
      uploadedImage: null,
      uploadedImageUrl: null,
      ocrProgress: 100,
      boardingPoints,
      userLocation: demoLocation,
      city: 'Bengaluru',
      geocodedResults: geocodedResults.sort((left, right) => (left.distanceKm ?? 999) - (right.distanceKm ?? 999)),
      isLoading: false,
      error: null,
    }));
  };

  const handleImageUpload = async (file: File) => {
    if (!isAcceptedImageType(file)) {
      setState((previous) => ({
        ...previous,
        error: 'Please upload a PNG, JPG, JPEG, or WEBP image.',
      }));
      return;
    }

    setState((previous) => {
      if (previous.uploadedImageUrl) {
        URL.revokeObjectURL(previous.uploadedImageUrl);
      }

      return {
        ...previous,
        uploadedImage: file,
        uploadedImageUrl: URL.createObjectURL(file),
        isLoading: false,
        ocrProgress: 0,
        error: null,
        currentStep: 'UPLOAD',
      };
    });
  };

  const removeUploadedImage = () => {
    setState((previous) => {
      if (previous.uploadedImageUrl) {
        URL.revokeObjectURL(previous.uploadedImageUrl);
      }

      return {
        ...previous,
        uploadedImage: null,
        uploadedImageUrl: null,
        ocrProgress: 0,
        boardingPoints: [],
        geocodedResults: [],
        error: null,
        isLoading: false,
      };
    });
  };

  const extractBoardingPoints = async () => {
    if (!state.uploadedImage) {
      setState((previous) => ({
        ...previous,
        error: 'Upload an image before extracting boarding points.',
      }));
      return;
    }

    setState((previous) => ({ ...previous, isLoading: true, ocrProgress: 0, error: null }));

    try {
      const rawText = await runOcr(state.uploadedImage, (progress) => {
        setState((previous) => ({
          ...previous,
          ocrProgress: progress,
          isLoading: true,
        }));
      });

      let boardingPoints = parseBoardingPoints(rawText, state.city);
      let llmResult: LlmExtractionResult | null = null;

      if (shouldUseLlmExtractionFallback(rawText, boardingPoints)) {
        setState((previous) => ({
          ...previous,
          ocrProgress: 100,
          isLoading: true,
        }));

        llmResult = await extractBoardingPointsWithLlm({
          image: state.uploadedImage,
          rawOcrText: rawText,
          city: state.city,
        });

        const llmParsedNames = llmResult.extractedText
          ? parseBoardingPoints(llmResult.extractedText, state.city).map((point) => point.name)
          : [];

        boardingPoints = mergeBoardingPointSources(boardingPoints, [
          ...llmResult.boardingPointNames,
          ...llmParsedNames,
        ]);
      }

      setState((previous) => ({
        ...previous,
        boardingPoints,
        ocrProgress: 100,
        isLoading: false,
        currentStep: 'REVIEW',
        error: buildExtractionError(boardingPoints, llmResult),
      }));
    } catch (error) {
      setState((previous) => ({
        ...previous,
        isLoading: false,
        ocrProgress: 0,
        error: error instanceof Error ? error.message : 'OCR extraction failed.',
      }));
    }
  };

  const handlePasteImage = async () => {
    if (!navigator.clipboard?.read) {
      setState((previous) => ({
        ...previous,
        error: 'Clipboard image paste is not available in this browser.',
      }));
      return;
    }

    try {
      const clipboardItems = await navigator.clipboard.read();
      const imageItem = clipboardItems.find((item) => item.types.some((type) => type.startsWith('image/')));

      if (!imageItem) {
        setState((previous) => ({ ...previous, error: 'No image found in clipboard.' }));
        return;
      }

      const type = imageItem.types.find((value) => value.startsWith('image/')) ?? 'image/png';
      const blob = await imageItem.getType(type);
      const file = new File([blob], 'clipboard-image.png', { type });

      await handleImageUpload(file);
    } catch (error) {
      setState((previous) => ({
        ...previous,
        error: error instanceof Error ? error.message : 'Failed to paste clipboard image.',
      }));
    }
  };

  const runRanking = async () => {
    if (!state.userLocation) {
      setState((previous) => ({ ...previous, error: 'Add your location before finding the nearest boarding point.' }));
      return;
    }

    if (!state.boardingPoints.length) {
      setState((previous) => ({ ...previous, error: 'Add at least one boarding point before ranking.' }));
      return;
    }

    setState((previous) => ({ ...previous, isLoading: true, error: null }));

    const geocodedResults = await buildGeocodedResults(state.boardingPoints, state.userLocation, state.city);
    const sortedResults = [...geocodedResults].sort((left, right) => {
      const leftDistance = left.distanceKm ?? Number.POSITIVE_INFINITY;
      const rightDistance = right.distanceKm ?? Number.POSITIVE_INFINITY;
      return leftDistance - rightDistance;
    });

    setState((previous) => ({
      ...previous,
      geocodedResults: sortedResults,
      currentStep: 'RESULTS',
      isLoading: false,
    }));
  };

  return {
    ...state,
    currentStepIndex,
    startUpload,
    goBack,
    startOver,
    setStep,
    setCity,
    setUserLocation,
    updateBoardingPoint,
    addBoardingPoint,
    removeBoardingPoint,
    handleImageUpload,
    handlePasteImage,
    removeUploadedImage,
    extractBoardingPoints,
    useCurrentLocation,
    resolveManualLocation,
    prepareDemo,
    runRanking,
  };
}
