import { knownBoardingPoints, type KnownBoardingPoint } from '@/data/knownBoardingPoints';

function normalize(value: string) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\bbangalore\b/g, 'bengaluru')
    .replace(/\b(k\s*r|k\.r\.|k r)\b/g, 'kr')
    .replace(/\b(b\s*t\s*m|b.t.m.)\b/g, 'btm')
    .replace(/\b(h\s*s\s*r|h.s.r.)\b/g, 'hsr')
    .replace(/\b(e\s*city|e\.city)\b/g, 'electronic city')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(value: string) {
  return normalize(value).split(' ').filter(Boolean);
}

function isGenericToken(token: string) {
  return ['road', 'stop', 'station', 'junction', 'circle', 'cross', 'highway', 'toll', 'tollgate', 'showroom', 'bank', 'layout', 'metro', 'bus', 'stand', 'near', 'opp', 'opposite', 'gate', 'flyover', 'hotel', 'nagar'].includes(token);
}

function significantTokens(value: string) {
  return tokenize(value).filter((token) => !isGenericToken(token));
}

function levenshtein(a: string, b: string) {
  if (a === b) {
    return 0;
  }

  if (a.length === 0) {
    return b.length;
  }

  if (b.length === 0) {
    return a.length;
  }

  const matrix: number[][] = Array.from({ length: b.length + 1 }, (_, row) => [row]);

  for (let column = 0; column <= a.length; column += 1) {
    matrix[0][column] = column;
  }

  for (let row = 1; row <= b.length; row += 1) {
    for (let column = 1; column <= a.length; column += 1) {
      const cost = a[column - 1] === b[row - 1] ? 0 : 1;
      matrix[row][column] = Math.min(
        matrix[row - 1][column] + 1,
        matrix[row][column - 1] + 1,
        matrix[row - 1][column - 1] + cost,
      );
    }
  }

  return matrix[b.length][a.length];
}

function similarityScore(left: string, right: string) {
  const normalizedLeft = normalize(left);
  const normalizedRight = normalize(right);

  if (!normalizedLeft || !normalizedRight) {
    return 0;
  }

  if (normalizedLeft === normalizedRight) {
    return 1;
  }

  const maxLength = Math.max(normalizedLeft.length, normalizedRight.length);
  const editScore = 1 - levenshtein(normalizedLeft, normalizedRight) / maxLength;

  const leftTokens = new Set(tokenize(normalizedLeft));
  const rightTokens = new Set(tokenize(normalizedRight));
  const tokenIntersection = [...leftTokens].filter((token) => rightTokens.has(token)).length;
  const tokenUnion = new Set([...leftTokens, ...rightTokens]).size;
  const tokenScore = tokenUnion === 0 ? 0 : tokenIntersection / tokenUnion;

  const leftContainsRight = normalizedLeft.includes(normalizedRight) || normalizedRight.includes(normalizedLeft) ? 1 : 0;

  return Math.max(editScore, tokenScore, leftContainsRight);
}

function matchesCity(pointCity: string, queryCity: string) {
  if (!queryCity.trim()) {
    return true;
  }

  const normalizedPointCity = normalize(pointCity);
  const normalizedQueryCity = normalize(queryCity);

  return normalizedPointCity === normalizedQueryCity || normalizedPointCity.includes(normalizedQueryCity) || normalizedQueryCity.includes(normalizedPointCity);
}

function scoreBoardingPoint(point: KnownBoardingPoint, query: string) {
  const normalizedQuery = normalize(query);
  const normalizedName = normalize(point.name);
  const queryTokens = significantTokens(normalizedQuery);
  const nameTokens = significantTokens(normalizedName);

  if (!normalizedQuery) {
    return 0;
  }

  if (normalizedName === normalizedQuery) {
    return 1;
  }

  if (point.aliases.some((alias) => normalize(alias) === normalizedQuery)) {
    return 0.98;
  }

  if (queryTokens.length === 1) {
    const exactTokenMatch = nameTokens.includes(queryTokens[0]) || point.aliases.some((alias) => significantTokens(alias).includes(queryTokens[0]));

    if (!exactTokenMatch) {
      return 0;
    }
  }

  if (normalizedName.includes(normalizedQuery) || normalizedQuery.includes(normalizedName)) {
    return 0.9;
  }

  const aliasIncludes = point.aliases.some((alias) => {
    const normalizedAlias = normalize(alias);
    return normalizedAlias.includes(normalizedQuery) || normalizedQuery.includes(normalizedAlias);
  });

  if (aliasIncludes) {
    return 0.88;
  }

  return Math.max(
    similarityScore(normalizedQuery, normalizedName) * 0.92,
    ...point.aliases.map((alias) => similarityScore(normalizedQuery, alias) * 0.9),
  );
}

export function findBestKnownPoint(query: string, city: string): {
  match: KnownBoardingPoint | null;
  score: number;
} {
  const normalizedQuery = normalize(query);
  const queryTokens = significantTokens(normalizedQuery);

  if (!normalizedQuery) {
    return { match: null, score: 0 };
  }

  if (queryTokens.length === 1) {
    const directExact = knownBoardingPoints.find((point) => {
      if (!matchesCity(point.city, city)) {
        return false;
      }

      const normalizedName = normalize(point.name);
      return normalizedName === normalizedQuery || point.aliases.some((alias) => normalize(alias) === normalizedQuery);
    });

    if (!directExact) {
      return { match: null, score: 0 };
    }

    return { match: directExact, score: 1 };
  }

  let bestMatch: KnownBoardingPoint | null = null;
  let bestScore = 0;

  for (const point of knownBoardingPoints) {
    if (!matchesCity(point.city, city)) {
      continue;
    }

    const score = scoreBoardingPoint(point, normalizedQuery);

    if (score > bestScore) {
      bestMatch = point;
      bestScore = score;
    }
  }

  if (bestScore < 0.75) {
    return { match: null, score: bestScore };
  }

  return { match: bestMatch, score: bestScore };
}