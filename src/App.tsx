import { Navbar } from '@/components/ui';
import { BoardEasyFlow } from '@/features/flow/BoardEasyFlow';
import { useBoardEasyFlow } from '@/hooks/useBoardEasyFlow';
import { MobileLandingPage } from '@/pages/MobileLandingPage';

export default function App() {
  const flow = useBoardEasyFlow();

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {flow.currentStep === 'LANDING' ? (
        <>
          <Navbar
            onPrimaryAction={flow.startUpload}
            onSecondaryAction={flow.prepareDemo}
            primaryActionLabel="Upload Screenshot"
            secondaryActionLabel="Try Demo"
          />
          <MobileLandingPage onUploadScreenshot={flow.startUpload} onTryDemo={flow.prepareDemo} />
        </>
      ) : (
        <BoardEasyFlow
          currentStep={flow.currentStep}
          currentStepIndex={flow.currentStepIndex}
          uploadedImageUrl={flow.uploadedImageUrl}
          uploadedImageName={flow.uploadedImage?.name ?? null}
          ocrProgress={flow.ocrProgress}
          boardingPoints={flow.boardingPoints}
          userLocation={flow.userLocation}
          city={flow.city}
          geocodedResults={flow.geocodedResults}
          isLoading={flow.isLoading}
          error={flow.error}
          onBack={flow.goBack}
          onStartOver={flow.startOver}
          onUploadFile={flow.handleImageUpload}
          onPasteImage={flow.handlePasteImage}
          onRemoveImage={flow.removeUploadedImage}
          onExtract={flow.extractBoardingPoints}
          onChangeBoardingPoint={flow.updateBoardingPoint}
          onAddBoardingPoint={() => flow.addBoardingPoint('')}
          onRemoveBoardingPoint={flow.removeBoardingPoint}
          onSetCity={flow.setCity}
          onUseCurrentLocation={flow.useCurrentLocation}
          onResolveManualLocation={flow.resolveManualLocation}
          onContinueFromReview={() => flow.setStep('LOCATION')}
          onFindNearest={flow.runRanking}
        />
      )}
    </div>
  );
}
