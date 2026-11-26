export const ISLAND_STATUSES = [
  'ON TRACK',
  'ACTIVE',
  'NEED TO CATCH UP',
  'INACTIVE',
];

export const STATUS_STYLES = {
  'ON TRACK': {
    dot: 'bg-[#7D9F8D]',
    dotHex: '#7D9F8D',
    text: 'text-[#7D9F8D]',
    border: 'border-[#7D9F8D]/45',
    bg: 'bg-[#7D9F8D]/10',
  },
  ACTIVE: {
    dot: 'bg-[#7D9F8D]',
    dotHex: '#7D9F8D',
    text: 'text-[#7D9F8D]',
    border: 'border-[#7D9F8D]/45',
    bg: 'bg-[#7D9F8D]/10',
  },
  'NEED TO CATCH UP': {
    dot: 'bg-[#d16d64]',
    dotHex: '#d16d64',
    text: 'text-[#d16d64]',
    border: 'border-[#d16d64]/45',
    bg: 'bg-[#d16d64]/10',
  },
  INACTIVE: {
    dot: 'bg-neutral-500',
    dotHex: '#737373',
    text: 'text-neutral-400',
    border: 'border-white/15',
    bg: 'bg-white/[0.03]',
  },
};

export const getStatusStyle = (status) =>
  STATUS_STYLES[status] || STATUS_STYLES.INACTIVE;

const isFiniteNumber = (value) =>
  typeof value === 'number' && Number.isFinite(value);

/**
 * Format numeric values cleanly without inventing missing values.
 */
export const formatMetricValue = (value, unit = '') => {
  if (!isFiniteNumber(value)) return '—';
  const formatted = value.toLocaleString('en-IN');
  if (unit.includes('₹')) return `₹${formatted}`;
  return formatted;
};

/**
 * Derive activity metrics strictly from configured values.
 * Never invents percentages when current or target is unpopulated.
 */
export const getActivityMetrics = (activity) => {
  const milestones = Array.isArray(activity.milestones) ? activity.milestones : [];
  const milestonesTotal = milestones.length;
  const milestonesDone = milestones.filter((m) => Boolean(m.done)).length;

  const hasCurrent = isFiniteNumber(activity.current);
  const hasTarget = isFiniteNumber(activity.target) && activity.target > 0;

  let derivedPct = null;
  if (isFiniteNumber(activity.progress)) {
    derivedPct = Math.min(100, Math.max(0, Math.round(activity.progress)));
  } else if (hasCurrent && hasTarget) {
    derivedPct = Math.min(
      100,
      Math.max(0, Math.round((activity.current / activity.target) * 100))
    );
  }

  let readout = 'AWAITING INPUT';
  if (hasCurrent && hasTarget) {
    readout = `${formatMetricValue(activity.current, activity.unit)} / ${formatMetricValue(
      activity.target,
      activity.unit
    )}${activity.unit && !activity.unit.includes('₹') && activity.unit !== '%' ? ` ${activity.unit}` : activity.unit === '%' ? '%' : ''}`;
    if (activity.unit?.includes('₹')) {
      readout = `${formatMetricValue(activity.current, activity.unit)} / ${formatMetricValue(
        activity.target,
        activity.unit
      )} /mo`;
    }
  } else if (hasCurrent) {
    readout = `${formatMetricValue(activity.current, activity.unit)}${
      activity.unit ? ` ${activity.unit}` : ''
    }`;
  } else if (hasTarget) {
    const targetStr = formatMetricValue(activity.target, activity.unit);
    const suffix =
      activity.unit === '%'
        ? '%'
        : activity.unit?.includes('₹')
          ? '/mo'
          : activity.unit
            ? ` ${activity.unit}`
            : '';
    readout = `— / ${targetStr}${suffix}`;
  } else if (milestonesTotal > 0) {
    readout = `${milestonesDone}/${milestonesTotal} milestones`;
  }

  return {
    hasCurrent,
    hasTarget,
    derivedPct,
    milestonesTotal,
    milestonesDone,
    milestonePct:
      milestonesTotal > 0 ? Math.round((milestonesDone / milestonesTotal) * 100) : null,
    readout,
  };
};

/**
 * Summarize an island's factual progress and visual terrain intensity.
 */
export const getIslandSummary = (island) => {
  const activities = Array.isArray(island.activities) ? island.activities : [];
  const enriched = activities.map(getActivityMetrics);

  const milestonesTotal = enriched.reduce((sum, m) => sum + m.milestonesTotal, 0);
  const milestonesDone = enriched.reduce((sum, m) => sum + m.milestonesDone, 0);
  const populatedNumeric = enriched.filter((m) => m.hasCurrent).length;
  const targetCount = enriched.filter((m) => m.hasTarget).length;

  const pctList = enriched
    .map((m) => (m.derivedPct !== null ? m.derivedPct : m.milestonePct))
    .filter((v) => v !== null && (v > 0 || populatedNumeric > 0 || milestonesDone > 0));

  const hasAnyCompletedWork = populatedNumeric > 0 || milestonesDone > 0;
  const averageRatio =
    hasAnyCompletedWork && pctList.length > 0
      ? pctList.reduce((sum, v) => sum + v, 0) / (pctList.length * 100)
      : 0;

  // Terrain visual intensity: strictly 0 when not started, subtle baseline when active,
  // scaling up smoothly only as real metrics or milestones are populated.
  let terrainIntensity = averageRatio;
  if (!hasAnyCompletedWork) {
    if (island.status === 'ON TRACK' || island.status === 'ACTIVE') terrainIntensity = 0.22;
    else if (island.status === 'NEED TO CATCH UP') terrainIntensity = 0.16;
    else terrainIntensity = 0;
  }

  let previewLine;
  if (hasAnyCompletedWork && pctList.length > 0) {
    const avg = Math.round(averageRatio * 100);
    previewLine = `${activities.length} tracks · ${avg}% derived`;
  } else if (milestonesTotal > 0 && targetCount > 0) {
    previewLine = `${activities.length} tracks · ${milestonesDone}/${milestonesTotal} milestones`;
  } else if (milestonesTotal > 0) {
    previewLine = `${milestonesDone}/${milestonesTotal} milestones`;
  } else {
    previewLine = `${activities.length} tracked metrics`;
  }

  return {
    activityCount: activities.length,
    milestonesTotal,
    milestonesDone,
    populatedNumeric,
    targetCount,
    hasAnyCompletedWork,
    averagePct: hasAnyCompletedWork && pctList.length > 0 ? Math.round(averageRatio * 100) : null,
    terrainIntensity,
    previewLine,
  };
};

/**
 * Estimate remaining days, Weekly contests, Biweekly contests, and projected total
 * against a target deadline using configured daily and contest solve rates.
 */
const MS_PER_DAY = 86400000;
// LeetCode Weekly (Sunday 02:30 UTC) & Biweekly (Saturday 14:30 UTC) cadence anchors
const BIWEEKLY_EPOCH_MS = 1778337000 * 1000;
const WEEKLY_EPOCH_MS = BIWEEKLY_EPOCH_MS + 12 * 3600 * 1000;

const countScheduleOccurrences = (epochMs, stepMs, startMs, endMs) => {
  if (endMs < startMs) return 0;
  let k = Math.ceil((startMs - epochMs) / stepMs);
  let count = 0;
  while (epochMs + k * stepMs <= endMs) {
    count += 1;
    k += 1;
  }
  return count;
};

export const computePaceForecast = (paceModel, current, target, referenceDate = new Date()) => {
  if (!paceModel?.deadline || !isFiniteNumber(current) || !isFiniteNumber(target)) {
    return null;
  }

  const [year, month, day] = paceModel.deadline.split('-').map(Number);
  if (!year || !month || !day) return null;

  const endOfDeadlineMs = new Date(year, month - 1, day, 23, 59, 59, 999).getTime();
  const nowMs = referenceDate.getTime();

  const startDayUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const endDayUtc = Date.UTC(year, month - 1, day);
  const daysLeft = endDayUtc >= startDayUtc
    ? Math.floor((endDayUtc - startDayUtc) / MS_PER_DAY) + 1
    : 0;

  const deadlineFormatted = new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });

  if (paceModel.mode === 'schedule' && paceModel.startDate) {
    const [sy, sm, sd] = paceModel.startDate.split('-').map(Number);
    if (!sy || !sm || !sd) return null;

    const originUtc = Date.UTC(sy, sm - 1, sd);
    const totalDays = Math.max(1, Math.floor((endDayUtc - originUtc) / MS_PER_DAY) + 1);
    const elapsedDays =
      startDayUtc >= originUtc
        ? Math.min(totalDays, Math.floor((startDayUtc - originUtc) / MS_PER_DAY) + 1)
        : 0;

    const expectedByNow = Math.round((elapsedDays / totalDays) * target * 10) / 10;
    const remaining = Math.max(0, target - current);
    const weeksLeft = Math.max(1 / 7, daysLeft / 7);
    const requiredPerWeek =
      remaining > 0 ? Math.round((remaining / weeksLeft) * 10) / 10 : 0;
    const delta = Math.round((current - expectedByNow) * 10) / 10;
    const isOnTrack = current >= target || current >= Math.floor(expectedByNow);

    const startLabel = new Date(sy, sm - 1, sd).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

    return {
      mode: 'schedule',
      deadline: paceModel.deadline,
      deadlineLabel: deadlineFormatted,
      startLabel,
      daysLeft,
      elapsedDays,
      totalDays,
      expectedByNow,
      remaining,
      requiredPerWeek,
      delta,
      isOnTrack,
      verdict: isOnTrack ? 'ON TRACK' : 'NEED TO CATCH UP',
    };
  }

  const usesWeeklyRate = isFiniteNumber(paceModel.contestsPerWeek);
  const weeklyContests = usesWeeklyRate
    ? 0
    : countScheduleOccurrences(WEEKLY_EPOCH_MS, 7 * MS_PER_DAY, nowMs, endOfDeadlineMs);
  const biweeklyContests = usesWeeklyRate
    ? 0
    : countScheduleOccurrences(BIWEEKLY_EPOCH_MS, 14 * MS_PER_DAY, nowMs, endOfDeadlineMs);
  const totalContests = usesWeeklyRate
    ? Math.floor((daysLeft / 7) * paceModel.contestsPerWeek)
    : weeklyContests + biweeklyContests;

  const contestSummaryLabel = usesWeeklyRate
    ? `~${totalContests} contests (${paceModel.contestsPerWeek}/wk)`
    : `${weeklyContests}W + ${biweeklyContests}B contests (${totalContests})`;

  const dailyRate = isFiniteNumber(paceModel.dailyRate) ? paceModel.dailyRate : 1;
  const perContestRate = isFiniteNumber(paceModel.perContestRate)
    ? paceModel.perContestRate
    : 2.5;

  const estimatedDailyGain = daysLeft * dailyRate;
  const estimatedContestGain = totalContests * perContestRate;
  const estimatedAdditional = estimatedDailyGain + estimatedContestGain;
  const projectedTotal = Math.round((current + estimatedAdditional) * 10) / 10;
  const delta = Math.round((projectedTotal - target) * 10) / 10;
  const isOnTrack = current >= target || projectedTotal >= target;

  return {
    mode: 'rate',
    deadline: paceModel.deadline,
    deadlineLabel: deadlineFormatted,
    daysLeft,
    weeklyContests,
    biweeklyContests,
    totalContests,
    contestSummaryLabel,
    dailyRate,
    perContestRate,
    estimatedDailyGain,
    estimatedContestGain,
    estimatedAdditional,
    projectedTotal,
    delta,
    isOnTrack,
    verdict: isOnTrack ? 'ON TRACK' : 'NEED TO CATCH UP',
  };
};

/**
 * Evaluate whether a date falls inside a YYYY-MM-DD active period (inclusive).
 * Supports open-ended windows when `end` is omitted.
 */
export const evaluateActivePeriod = (activePeriod, referenceDate = new Date()) => {
  if (!activePeriod?.start) return null;

  const [sy, sm, sd] = activePeriod.start.split('-').map(Number);
  if (!sy || !sm || !sd) return null;

  let endUtc = Infinity;
  let ey = null;
  let em = null;
  let ed = null;
  if (activePeriod.end) {
    [ey, em, ed] = activePeriod.end.split('-').map(Number);
    if (!ey || !em || !ed) return null;
    endUtc = Date.UTC(ey, em - 1, ed);
  }

  const todayUtc = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const startUtc = Date.UTC(sy, sm - 1, sd);

  const isActive = todayUtc >= startUtc && todayUtc <= endUtc;
  const phase = todayUtc < startUtc ? 'upcoming' : isActive ? 'active' : 'ended';
  const daysUntilStart =
    todayUtc < startUtc ? Math.round((startUtc - todayUtc) / MS_PER_DAY) : 0;
  const daysLeftInWindow =
    isActive && Number.isFinite(endUtc)
      ? Math.floor((endUtc - todayUtc) / MS_PER_DAY) + 1
      : null;

  const fmt = (y, m, d) =>
    new Date(y, m - 1, d).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });

  return {
    start: activePeriod.start,
    end: activePeriod.end || null,
    startLabel: fmt(sy, sm, sd),
    endLabel: ey ? fmt(ey, em, ed) : null,
    isActive,
    phase,
    daysUntilStart,
    daysLeftInWindow,
  };
};

/**
 * Aggregate overall objective summary across all islands.
 */
export const getArchipelagoSummary = (islands) => {
  const statusCounts = {
    'ON TRACK': 0,
    ACTIVE: 0,
    'NEED TO CATCH UP': 0,
    INACTIVE: 0,
  };

  let totalObjectives = 0;
  let totalMilestones = 0;
  let completedMilestones = 0;
  let populatedMetrics = 0;

  for (const island of islands) {
    if (statusCounts[island.status] !== undefined) {
      statusCounts[island.status] += 1;
    }
    const summary = getIslandSummary(island);
    totalObjectives += summary.activityCount;
    totalMilestones += summary.milestonesTotal;
    completedMilestones += summary.milestonesDone;
    populatedMetrics += summary.populatedNumeric;
  }

  return {
    totalIslands: islands.length,
    totalObjectives,
    totalMilestones,
    completedMilestones,
    populatedMetrics,
    statusCounts,
  };
};
