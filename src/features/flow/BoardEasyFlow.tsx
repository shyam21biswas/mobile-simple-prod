import type { AppStep } from '@/types/appFlow';
import { FlowHeader } from './FlowHeader';
import { UploadStep } from './UploadStep';
import { ReviewStep } from './ReviewStep';
import { LocationStep } from './LocationStep';
import { ResultsStep } from './ResultsStep';

interface BoardEasyFlowProps {
  currentStep: AppStep;
  currentStepIndex: number;
  uploadedImageUrl: string | null;
  uploadedImageName: string | null;
  ocrProgress: number;
  boardingPoints: Array<{ id: string; name: string }>;
  userLocation: { lat: number; lng: number; label?: string } | null;
  city: string;
  geocodedResults: Array<{
    id: string;
    name: string;
    lat?: number;
    lng?: number;
    distanceKm?: number;
    confidence: 'high' | 'medium' | 'low';
    source: 'local' | 'nominatim' | 'failed';
    error?: string;
  }>;
  isLoading: boolean;
  error: string | null;
  onBack: () => void;
  onStartOver: () => void;
  onUploadFile: (file: File) => void | Promise<void>;
  onPasteImage: () => void | Promise<void>;
  onRemoveImage: () => void;
  onExtract: () => void | Promise<void>;
  onChangeBoardingPoint: (id: string, name: string) => void;
  onAddBoardingPoint: () => void;
  onRemoveBoardingPoint: (id: string) => void;
  onSetCity: (city: string) => void;
  onUseCurrentLocation: (city: string) => Promise<boolean>;
  onResolveManualLocation: (location: string, city: string) => Promise<boolean>;
  onContinueFromReview: () => void;
  onFindNearest: () => void | Promise<void>;
}

export function BoardEasyFlow({
  currentStep,
  currentStepIndex,
  uploadedImageUrl,
  uploadedImageName,
  ocrProgress,
  boardingPoints,
  userLocation,
  city,
  geocodedResults,
  isLoading,
  error,
  onBack,
  onStartOver,
  onUploadFile,
  onPasteImage,
  onRemoveImage,
  onExtract,
  onChangeBoardingPoint,
  onAddBoardingPoint,
  onRemoveBoardingPoint,
  onSetCity,
  onUseCurrentLocation,
  onResolveManualLocation,
  onContinueFromReview,
  onFindNearest,
}: BoardEasyFlowProps) {
  return (
    <div className="min-h-screen bg-slate-50">
      <FlowHeader currentStep={currentStep} currentStepIndex={currentStepIndex} onBack={onBack} onStartOver={onStartOver} />

      {currentStep === 'UPLOAD' ? (
        <UploadStep
          isLoading={isLoading}
          ocrProgress={ocrProgress}
          error={error}
          uploadedImageUrl={uploadedImageUrl}
          uploadedImageName={uploadedImageName}
          onFileUpload={onUploadFile}
          onPasteImage={onPasteImage}
          onRemoveImage={onRemoveImage}
          onExtract={onExtract}
        />
      ) : null}

      {currentStep === 'REVIEW' ? (
        <ReviewStep
          boardingPoints={boardingPoints}
          error={error}
          onAddPoint={onAddBoardingPoint}
          onChangePoint={onChangeBoardingPoint}
          onRemovePoint={onRemoveBoardingPoint}
          onContinue={onContinueFromReview}
          onBack={onBack}
        />
      ) : null}

      {currentStep === 'LOCATION' ? (
        <LocationStep
          city={city}
          userLocation={userLocation}
          isLoading={isLoading}
          error={error}
          onCityChange={onSetCity}
          onFindNearest={onFindNearest}
          onUseCurrentLocation={onUseCurrentLocation}
          onResolveManualLocation={onResolveManualLocation}
        />
      ) : null}

      {currentStep === 'RESULTS' ? (
        <ResultsStep
          geocodedResults={geocodedResults}
          userLocation={userLocation}
          city={city}
          isLoading={isLoading}
          error={error}
          onRestart={onStartOver}
          onBack={onBack}
        />
      ) : null}
    </div>
  );
}