const friendlyOcrError = new Error(
  'We could not read this screenshot clearly. Try uploading a sharper image.',
);

type OcrWord = {
  text?: string;
  confidence?: number;
};

type OcrLine = {
  text?: string;
  confidence?: number;
  bbox?: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
  words?: OcrWord[];
};

const timePattern = /\b(?:[01]?\d|2[0-3])[:.][0-5]\d(?:\s?(?:AM|PM))?\b/i;
const datePattern = /\b(?:0?[1-9]|[12]\d|3[01])\s?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)\b/i;
const subtitleHintPattern = /\b(near|opposite|opp\.?|infront of|in front of|beside|behind|hotel|temple|bus stop|bus stand|junction|circle|gate|road|showroom|bank|petrol|motel|flyover|metro|service road|highway)\b/i;

function normalize(value: string) {
  return value.replace(/\s+/g, ' ').trim();
}

function isDateOrTimeOnly(value: string) {
  const normalized = normalize(value).toLowerCase();

  if (!normalized) {
    return true;
  }

  if (timePattern.test(normalized) && normalized.replace(timePattern, '').trim().length === 0) {
    return true;
  }

  return datePattern.test(normalized) || /^\d{1,2}\s?(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)$/i.test(normalized);
}

function scoreLine(line: OcrLine, medianHeight: number) {
  const text = normalize(line.text ?? '');

  if (!text || isDateOrTimeOnly(text)) {
    return -1;
  }

  const words = line.words ?? [];
  const wordTexts = words.map((word) => normalize(word.text ?? '')).filter(Boolean);
  const wordCount = wordTexts.length || text.split(/\s+/).filter(Boolean).length;
  const letters = text.replace(/[^a-z]/gi, '');
  const uppercaseLetters = text.replace(/[^A-Z]/g, '');
  const uppercaseRatio = letters.length > 0 ? uppercaseLetters.length / letters.length : 0;
  const confidenceValues = words.map((word) => word.confidence ?? 0).filter((value) => value > 0);
  const averageConfidence = confidenceValues.length > 0
    ? confidenceValues.reduce((total, value) => total + value, 0) / confidenceValues.length
    : line.confidence ?? 0;
  const height = line.bbox ? Math.max(0, line.bbox.y1 - line.bbox.y0) : medianHeight;
  const heightScore = medianHeight > 0 ? Math.min(1.25, height / medianHeight) : 1;

  let score = 0;

  score += Math.min(1, averageConfidence / 100) * 0.45;
  score += Math.min(1.1, heightScore) * 0.25;
  score += uppercaseRatio * 0.2;

  if (wordCount <= 5) {
    score += 0.15;
  } else if (wordCount <= 8) {
    score += 0.05;
  } else {
    score -= 0.1;
  }

  if (subtitleHintPattern.test(text.toLowerCase())) {
    score -= 0.18;
  }

  if (/(?:AM|PM)\b/i.test(text) || /\d/.test(text)) {
    score -= 0.05;
  }

  return score;
}

function buildBoardingPointFriendlyText(lines: OcrLine[]) {
  const usableLines = lines
    .filter((line) => normalize(line.text ?? '').length > 0)
    .map((line) => ({
      ...line,
      text: normalize(line.text ?? ''),
    }))
    .filter((line) => !isDateOrTimeOnly(line.text ?? ''));

  if (usableLines.length === 0) {
    return '';
  }

  const heights = usableLines
    .map((line) => (line.bbox ? Math.max(0, line.bbox.y1 - line.bbox.y0) : 0))
    .filter((height) => height > 0)
    .sort((left, right) => left - right);

  const medianHeight = heights.length > 0 ? heights[Math.floor(heights.length / 2)] : 0;

  const orderedLines = usableLines.sort((left, right) => {
    const leftMidY = left.bbox ? (left.bbox.y0 + left.bbox.y1) / 2 : 0;
    const rightMidY = right.bbox ? (right.bbox.y0 + right.bbox.y1) / 2 : 0;

    if (leftMidY === rightMidY) {
      const leftX = left.bbox ? left.bbox.x0 : 0;
      const rightX = right.bbox ? right.bbox.x0 : 0;
      return leftX - rightX;
    }

    return leftMidY - rightMidY;
  });

  const clusters: OcrLine[][] = [];

  for (const line of orderedLines) {
    const lastCluster = clusters[clusters.length - 1];

    if (!lastCluster) {
      clusters.push([line]);
      continue;
    }

    const previousLine = lastCluster[lastCluster.length - 1];
    const previousMidY = previousLine.bbox ? (previousLine.bbox.y0 + previousLine.bbox.y1) / 2 : 0;
    const currentMidY = line.bbox ? (line.bbox.y0 + line.bbox.y1) / 2 : 0;
    const previousHeight = previousLine.bbox ? Math.max(0, previousLine.bbox.y1 - previousLine.bbox.y0) : medianHeight;
    const currentHeight = line.bbox ? Math.max(0, line.bbox.y1 - line.bbox.y0) : medianHeight;
    const verticalGap = Math.abs(currentMidY - previousMidY);

    if (verticalGap <= Math.max(previousHeight, currentHeight, medianHeight) * 1.8) {
      lastCluster.push(line);
      continue;
    }

    clusters.push([line]);
  }

  const selectedLines = clusters
    .map((cluster) => {
      const rankedLines = cluster
        .map((line) => ({
          line,
          score: scoreLine(line, medianHeight),
        }))
        .sort((left, right) => right.score - left.score);

      return rankedLines[0];
    })
    .filter((entry): entry is { line: OcrLine; score: number } => Boolean(entry) && entry.score >= 0.35)
    .map((entry) => entry.line.text ?? '')
    .filter((text) => text.length > 0);

  return selectedLines.join('\n');
}

async function preprocessImage(image: File) {
  const bitmap = await createImageBitmap(image);
  const canvas = document.createElement('canvas');
  const scale = 3;

  canvas.width = bitmap.width * scale;
  canvas.height = bitmap.height * scale;

  const context = canvas.getContext('2d');

  if (!context) {
    return image;
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  context.filter = 'grayscale(1) contrast(1.8) brightness(1.08)';
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

  const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  for (let index = 0; index < data.length; index += 4) {
    const luminance = Math.round(data[index] * 0.299 + data[index + 1] * 0.587 + data[index + 2] * 0.114);
    const boosted = luminance > 200 ? 255 : luminance < 120 ? 0 : luminance;

    data[index] = boosted;
    data[index + 1] = boosted;
    data[index + 2] = boosted;
  }

  context.putImageData(imageData, 0, 0);

  return canvas;
}

export async function runOcr(image: File, onProgress: (progress: number) => void): Promise<string> {
  onProgress(0);

  try {
    const processedImage = await preprocessImage(image);
    const { default: Tesseract } = await import('tesseract.js');

    const result = await Tesseract.recognize(processedImage, 'eng', {
      logger: (message) => {
        if (typeof message.progress === 'number') {
          const percentage = Math.max(0, Math.min(100, Math.round(message.progress * 100)));
          onProgress(percentage);
        }
      },
    });

    onProgress(100);
    const structuredText = buildBoardingPointFriendlyText((result.data as { lines?: OcrLine[] }).lines ?? []);

    return structuredText || result.data.text;
  } catch (error) {
    console.error('OCR extraction failed', error);
    throw friendlyOcrError;
  }
}