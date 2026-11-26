const SAFE_HANDLE_RE = /^[a-zA-Z0-9_.-]{1,40}$/;
const SAFE_REPO_RE = /^[a-zA-Z0-9_.-]{1,40}\/[a-zA-Z0-9_.-]{1,80}$/;
const SAFE_FOLDER_RE = /^[a-zA-Z0-9_.-]{1,80}$/;
const SOLUTION_EXT_RE = /\.(cpp|cc|cxx|c|py|java|rs|go|js|ts|kt|cs|rb|swift)$/i;

const sanitizeHandle = (value, fallback) =>
  typeof value === 'string' && SAFE_HANDLE_RE.test(value.trim())
    ? value.trim()
    : fallback;

const sanitizeRepo = (value, fallback) =>
  typeof value === 'string' && SAFE_REPO_RE.test(value.trim())
    ? value.trim()
    : fallback;

const sanitizeFolder = (value, fallback) =>
  typeof value === 'string' && SAFE_FOLDER_RE.test(value.trim())
    ? value.trim()
    : fallback;

async function fetchLeetCodeStats(username) {
  const response = await fetch('https://leetcode.com/graphql', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Referer: `https://leetcode.com/u/${username}/`,
    },
    body: JSON.stringify({
      query: `query getUserTelemetry($username: String!) {
        matchedUser(username: $username) {
          submitStatsGlobal {
            acSubmissionNum {
              difficulty
              count
            }
          }
        }
        userContestRanking(username: $username) {
          rating
          attendedContestsCount
          topPercentage
          badge {
            name
          }
        }
        userContestRankingHistory(username: $username) {
          attended
          rating
          contest {
            title
            startTime
          }
        }
      }`,
      variables: { username },
    }),
    signal: AbortSignal.timeout(6500),
  });

  if (!response.ok) {
    throw new Error(`LeetCode GraphQL returned ${response.status}`);
  }

  const payload = await response.json();
  const acList = payload?.data?.matchedUser?.submitStatsGlobal?.acSubmissionNum;
  const countFor = (diff) =>
    Array.isArray(acList)
      ? acList.find((item) => item.difficulty === diff)?.count ?? null
      : null;
  const rawRating = payload?.data?.userContestRanking?.rating;
  const rawHistory = payload?.data?.userContestRankingHistory;
  const history = Array.isArray(rawHistory)
    ? rawHistory
        .filter((item) => item?.attended && typeof item.rating === 'number')
        .map((item) => ({
          title: item?.contest?.title || 'Contest',
          rating: Math.round(item.rating),
          date: item?.contest?.startTime ? item.contest.startTime * 1000 : null,
        }))
    : [];

  return {
    rating: typeof rawRating === 'number' ? Math.round(rawRating) : null,
    solved: countFor('All'),
    badge: payload?.data?.userContestRanking?.badge?.name || null,
    topPercentage:
      typeof payload?.data?.userContestRanking?.topPercentage === 'number'
        ? payload.data.userContestRanking.topPercentage
        : null,
    history,
    contests:
      typeof payload?.data?.userContestRanking?.attendedContestsCount === 'number'
        ? payload.data.userContestRanking.attendedContestsCount
        : null,
  };
}

async function fetchCodeforcesStats(handle) {
  const [infoRes, statusRes, ratingRes] = await Promise.all([
    fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`, {
      signal: AbortSignal.timeout(6500),
    }),
    fetch(
      `https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=10000`,
      { signal: AbortSignal.timeout(6500) }
    ),
    fetch(
      `https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`,
      { signal: AbortSignal.timeout(6500) }
    ),
  ]);

  if (!infoRes.ok || !statusRes.ok) {
    throw new Error(`Codeforces API error (${infoRes.status}/${statusRes.status})`);
  }

  const [infoJson, statusJson, ratingJson] = await Promise.all([
    infoRes.json(),
    statusRes.json(),
    ratingRes.ok ? ratingRes.json() : Promise.resolve(null),
  ]);

  const user = infoJson?.result?.[0];
  const submissions = Array.isArray(statusJson?.result) ? statusJson.result : [];
  const solvedSet = new Set();

  for (const sub of submissions) {
    if (sub?.verdict === 'OK' && sub.problem) {
      const key = sub.problem.contestId
        ? `${sub.problem.contestId}-${sub.problem.index}`
        : sub.problem.name;
      if (key) solvedSet.add(key);
    }
  }

  const history = Array.isArray(ratingJson?.result)
    ? ratingJson.result.map((item) => ({
        title: item?.contestName || 'Round',
        rating: item?.newRating,
        date: item?.ratingUpdateTimeSeconds ? item.ratingUpdateTimeSeconds * 1000 : null,
      })).filter((item) => typeof item.rating === 'number')
    : [];

  return {
    rating: typeof user?.rating === 'number' ? user.rating : null,
    maxRating: typeof user?.maxRating === 'number' ? user.maxRating : null,
    rank: typeof user?.rank === 'string' ? user.rank : null,
    solved: statusJson?.status === 'OK' ? solvedSet.size : null,
    history,
  };
}

async function fetchCsesStats(repoSlug) {
  const [treeRes, problemsetRes] = await Promise.all([
    fetch(
      `https://api.github.com/repos/${repoSlug}/git/trees/HEAD?recursive=1`,
      {
        headers: {
          Accept: 'application/vnd.github+json',
          'User-Agent': 'aravind-portfolio-cp-stats',
        },
        signal: AbortSignal.timeout(6500),
      }
    ),
    fetch('https://cses.fi/problemset/', {
      signal: AbortSignal.timeout(6500),
    }),
  ]);

  let solved = null;
  if (treeRes.status === 409) {
    // 409 indicates an initialized repository with zero commits pushed yet.
    solved = 0;
  } else if (treeRes.ok) {
    const treeJson = await treeRes.json();
    const blobs = Array.isArray(treeJson?.tree) ? treeJson.tree : [];
    solved = blobs.filter(
      (item) =>
        item?.type === 'blob' &&
        typeof item.path === 'string' &&
        !item.path.startsWith('.') &&
        !item.path.includes('/.') &&
        SOLUTION_EXT_RE.test(item.path)
    ).length;
  }

  let total = null;
  if (problemsetRes.ok) {
    const html = await problemsetRes.text();
    const matches = html.match(/\/problemset\/task\/\d+/g);
    if (matches && matches.length > 0) {
      total = new Set(matches).size;
    }
  }

  if (solved === null && total === null) {
    throw new Error(`CSES stats unavailable (${treeRes.status}/${problemsetRes.status})`);
  }

  return {
    solved,
    total,
    repo: repoSlug,
  };
}

async function fetchAimlSheetStats(repoSlug, folder) {
  const treeRes = await fetch(
    `https://api.github.com/repos/${repoSlug}/git/trees/HEAD?recursive=1`,
    {
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'aravind-portfolio-cp-stats',
      },
      signal: AbortSignal.timeout(6500),
    }
  );

  if (treeRes.status === 409) {
    return { completed: 0, completedIndices: [], repo: repoSlug, folder };
  }
  if (!treeRes.ok) {
    throw new Error(`GitHub AI/ML sheets error (${treeRes.status})`);
  }

  const treeJson = await treeRes.json();
  const blobs = Array.isArray(treeJson?.tree) ? treeJson.tree : [];
  const prefix = `${folder}/`;

  const sheetFiles = blobs.filter((item) => {
    if (item?.type !== 'blob' || typeof item.path !== 'string') return false;
    if (!item.path.startsWith(prefix)) return false;
    const base = item.path.split('/').pop() || '';
    if (!base || base.startsWith('.') || /^readme\.md$/i.test(base)) return false;
    return /\.(md|mdx|pdf|ipynb)$/i.test(base);
  });

  const indexSet = new Set();
  for (const file of sheetFiles) {
    const base = file.path.split('/').pop() || '';
    const match = base.match(/^(\d+)/);
    if (match) {
      indexSet.add(Number(match[1]));
    }
  }

  const completedIndices = Array.from(indexSet).sort((a, b) => a - b);

  return {
    completed: completedIndices.length > 0 ? completedIndices.length : sheetFiles.length,
    completedIndices,
    repo: repoSlug,
    folder,
  };
}

export default async function handler(req, res) {
  if (req.method && req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed' }));
    return;
  }

  const url = new URL(req.url || '/api/cp-stats', 'http://localhost');
  const lcHandle = sanitizeHandle(url.searchParams.get('lc'), 'AravindTanneri');
  const cfHandle = sanitizeHandle(url.searchParams.get('cf'), 'aravindcp');
  const csesRepo = sanitizeRepo(
    url.searchParams.get('cses'),
    'Aravind-tanneri/cses-solutions'
  );
  const aimlRepo = sanitizeRepo(
    url.searchParams.get('aimlRepo'),
    'Aravind-tanneri/AI-ML-cheatsheets'
  );
  const aimlFolder = sanitizeFolder(url.searchParams.get('aimlFolder'), 'claudeSheets');

  const [lcResult, cfResult, csesResult, aimlResult] = await Promise.allSettled([
    fetchLeetCodeStats(lcHandle),
    fetchCodeforcesStats(cfHandle),
    fetchCsesStats(csesRepo),
    fetchAimlSheetStats(aimlRepo, aimlFolder),
  ]);

  const body = {
    leetcode: lcResult.status === 'fulfilled' ? lcResult.value : null,
    codeforces: cfResult.status === 'fulfilled' ? cfResult.value : null,
    cses: csesResult.status === 'fulfilled' ? csesResult.value : null,
    aiml: aimlResult.status === 'fulfilled' ? aimlResult.value : null,
    fetchedAt: new Date().toISOString(),
  };

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'public, s-maxage=1800, stale-while-revalidate=86400');
  res.end(JSON.stringify(body));
}
