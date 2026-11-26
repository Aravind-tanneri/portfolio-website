import { computePaceForecast, evaluateActivePeriod } from './islandProgress.js';

const SOLUTION_EXT_RE = /\.(cpp|cc|cxx|c|py|java|rs|go|js|ts|kt|cs|rb|swift)$/i;

const readNestedStat = (stats, path) => {
  if (!stats || typeof path !== 'string') return null;
  const [platform, metric] = path.split('.');
  const val = stats?.[platform]?.[metric];
  return typeof val === 'number' && Number.isFinite(val) ? val : null;
};

async function fetchDirectGitHubCses(repoSlug, signal) {
  const res = await fetch(
    `https://api.github.com/repos/${repoSlug}/git/trees/HEAD?recursive=1`,
    { signal }
  );
  if (res.status === 409) {
    return { solved: 0, total: null, repo: repoSlug };
  }
  if (!res.ok) return null;

  const treeJson = await res.json();
  const blobs = Array.isArray(treeJson?.tree) ? treeJson.tree : [];
  const solved = blobs.filter(
    (item) =>
      item?.type === 'blob' &&
      typeof item.path === 'string' &&
      !item.path.startsWith('.') &&
      !item.path.includes('/.') &&
      SOLUTION_EXT_RE.test(item.path)
  ).length;

  return { solved, total: null, repo: repoSlug };
}

async function fetchDirectGitHubAiml(repoSlug, folder, signal) {
  const res = await fetch(
    `https://api.github.com/repos/${repoSlug}/git/trees/HEAD?recursive=1`,
    { signal }
  );
  if (res.status === 409) {
    return { completed: 0, completedIndices: [], repo: repoSlug, folder };
  }
  if (!res.ok) return null;

  const treeJson = await res.json();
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
    if (match) indexSet.add(Number(match[1]));
  }
  const completedIndices = Array.from(indexSet).sort((a, b) => a - b);

  return {
    completed: completedIndices.length > 0 ? completedIndices.length : sheetFiles.length,
    completedIndices,
    repo: repoSlug,
    folder,
  };
}

/**
 * Direct Codeforces fallback (CORS-enabled) when /api/cp-stats is unavailable
 * (e.g., static vite preview without serverless runtime).
 */
async function fetchDirectCodeforces(handle, signal) {
  const [infoRes, statusRes, ratingRes] = await Promise.all([
    fetch(`https://codeforces.com/api/user.info?handles=${encodeURIComponent(handle)}`, { signal }),
    fetch(
      `https://codeforces.com/api/user.status?handle=${encodeURIComponent(handle)}&from=1&count=10000`,
      { signal }
    ),
    fetch(`https://codeforces.com/api/user.rating?handle=${encodeURIComponent(handle)}`, { signal }),
  ]);

  if (!infoRes.ok || !statusRes.ok) return null;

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
    ? ratingJson.result
        .map((item) => ({
          title: item?.contestName || 'Round',
          rating: item?.newRating,
          date: item?.ratingUpdateTimeSeconds ? item.ratingUpdateTimeSeconds * 1000 : null,
        }))
        .filter((item) => typeof item.rating === 'number')
    : [];

  return {
    rating: typeof user?.rating === 'number' ? user.rating : null,
    solved: statusJson?.status === 'OK' ? solvedSet.size : null,
    history,
  };
}

/**
 * Fetch live LeetCode + Codeforces + CSES telemetry from /api/cp-stats with graceful fallback.
 */
export async function fetchLiveCpStats(liveSync, signal) {
  const lc = liveSync?.leetcodeUsername;
  const cf = liveSync?.codeforcesHandle;
  const cses = liveSync?.csesRepo;
  const aimlRepo = liveSync?.aimlRepo;
  const aimlFolder = liveSync?.aimlFolder;
  if (!lc && !cf && !cses && !aimlRepo) return null;

  const params = new URLSearchParams();
  if (lc) params.set('lc', lc);
  if (cf) params.set('cf', cf);
  if (cses) params.set('cses', cses);
  if (aimlRepo) params.set('aimlRepo', aimlRepo);
  if (aimlFolder) params.set('aimlFolder', aimlFolder);

  try {
    const res = await fetch(`/api/cp-stats?${params.toString()}`, { signal });
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = await res.json();
      if (data?.leetcode || data?.codeforces || data?.cses || data?.aiml) {
        return data;
      }
    }
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
  }

  // Fallback to CORS-enabled direct APIs if serverless route wasn't active
  const [cfRes, csesRes, aimlRes] = await Promise.allSettled([
    cf ? fetchDirectCodeforces(cf, signal) : Promise.resolve(null),
    cses ? fetchDirectGitHubCses(cses, signal) : Promise.resolve(null),
    aimlRepo && aimlFolder
      ? fetchDirectGitHubAiml(aimlRepo, aimlFolder, signal)
      : Promise.resolve(null),
  ]);

  if (
    (cfRes.status === 'fulfilled' && cfRes.value) ||
    (csesRes.status === 'fulfilled' && csesRes.value) ||
    (aimlRes.status === 'fulfilled' && aimlRes.value)
  ) {
    return {
      leetcode: null,
      codeforces: cfRes.status === 'fulfilled' ? cfRes.value : null,
      cses: csesRes.status === 'fulfilled' ? csesRes.value : null,
      aiml: aimlRes.status === 'fulfilled' ? aimlRes.value : null,
      fetchedAt: new Date().toISOString(),
    };
  }

  return null;
}

/**
 * Merge live stats cleanly into islands configuration without mutating original JSON.
 */
export function mergeLiveStatsIntoIslands(islands, liveStats) {
  return islands.map((island) => {
    const updatedActivities = (island.activities || []).map((activity) => {
      const liveValue = readNestedStat(liveStats, activity.telemetryKey);
      const liveTarget = readNestedStat(liveStats, activity.telemetryTargetKey);

      const resolvedCurrent = liveValue !== null ? liveValue : activity.current;
      const resolvedTarget = liveTarget !== null ? liveTarget : activity.target;

      const completedSheetIndices = Array.isArray(liveStats?.aiml?.completedIndices)
        ? liveStats.aiml.completedIndices
        : null;

      const updatedMilestones = (activity.milestones || []).map((milestone) => {
        if (typeof milestone.threshold === 'number' && typeof resolvedCurrent === 'number') {
          return { ...milestone, done: milestone.done || resolvedCurrent >= milestone.threshold };
        }
        if (
          activity.telemetryKey === 'aiml.completed' &&
          completedSheetIndices &&
          typeof milestone.label === 'string'
        ) {
          const sheetMatch = milestone.label.match(/^(\d+)\./);
          if (sheetMatch && completedSheetIndices.includes(Number(sheetMatch[1]))) {
            return { ...milestone, done: true };
          }
        }
        return milestone;
      });

      const paceForecast = activity.paceModel
        ? computePaceForecast(activity.paceModel, resolvedCurrent, resolvedTarget)
        : null;
      const activePeriodInfo = activity.activePeriod
        ? evaluateActivePeriod(activity.activePeriod)
        : null;

      const reachedTarget =
        typeof resolvedCurrent === 'number' &&
        typeof resolvedTarget === 'number' &&
        resolvedTarget > 0 &&
        resolvedCurrent >= resolvedTarget;

      let nextStatus = activity.status;
      if (activePeriodInfo) {
        nextStatus = activePeriodInfo.isActive ? 'ON TRACK' : 'INACTIVE';
      } else if (reachedTarget) {
        nextStatus = 'ON TRACK';
      } else if (paceForecast) {
        nextStatus = paceForecast.isOnTrack ? 'ON TRACK' : 'NEED TO CATCH UP';
      } else if (
        activity.status === 'INACTIVE' &&
        typeof resolvedCurrent === 'number' &&
        resolvedCurrent > 0
      ) {
        nextStatus = 'ON TRACK';
      }

      return {
        ...activity,
        current: resolvedCurrent,
        target: resolvedTarget,
        isLive: liveValue !== null,
        paceForecast,
        activePeriodInfo,
        status: nextStatus,
        milestones: updatedMilestones,
      };
    });

    const hasWarning = updatedActivities.some(
      (a) => a.status === 'NEED TO CATCH UP'
    );
    const hasPaceOnTrack = updatedActivities.some(
      (a) => Boolean(a.paceForecast) && a.status === 'ON TRACK'
    );
    const hasOnTrack = updatedActivities.some(
      (a) => a.status === 'ON TRACK' || a.status === 'ACTIVE'
    );

    const islandPeriodInfo = island.activePeriod
      ? evaluateActivePeriod(island.activePeriod)
      : null;

    let nextIslandStatus = island.status;
    if (islandPeriodInfo) {
      nextIslandStatus = islandPeriodInfo.isActive ? 'ON TRACK' : 'INACTIVE';
    } else if (hasWarning) {
      nextIslandStatus = 'NEED TO CATCH UP';
    } else if (hasPaceOnTrack || (island.status === 'INACTIVE' && hasOnTrack)) {
      nextIslandStatus = 'ON TRACK';
    }

    return {
      ...island,
      status: nextIslandStatus,
      activePeriodInfo: islandPeriodInfo,
      activities: updatedActivities,
    };
  });
}
