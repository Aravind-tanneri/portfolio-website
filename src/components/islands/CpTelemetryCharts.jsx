import { useState } from 'react';

const CHART_WIDTH = 440;
const CHART_HEIGHT = 170;
const PAD = { top: 18, right: 14, bottom: 24, left: 38 };

const getCodeforcesTitle = (rating) => {
  if (typeof rating !== 'number') return null;
  if (rating >= 2400) return 'Grandmaster';
  if (rating >= 2300) return 'Intl. Master';
  if (rating >= 2100) return 'Master';
  if (rating >= 1900) return 'Candidate Master';
  if (rating >= 1600) return 'Expert';
  if (rating >= 1400) return 'Specialist';
  if (rating >= 1200) return 'Pupil';
  return 'Newbie';
};

const getLeetCodeTitle = (rating, badgeName) => {
  if (typeof rating !== 'number') return null;
  if (badgeName) return badgeName;
  if (rating >= 2200) return 'Guardian';
  if (rating >= 1850) return 'Knight';
  if (rating >= 1600) return 'Contender';
  return 'Learner';
};

const getRatingTitle = (platform, rating, extra = {}) =>
  platform === 'leetcode'
    ? getLeetCodeTitle(rating, extra.badgeName)
    : getCodeforcesTitle(rating);

const RatingTrajectoryChart = ({ liveStats }) => {
  const lcHistory = liveStats?.leetcode?.history || [];
  const cfHistory = liveStats?.codeforces?.history || [];
  const [platform, setPlatform] = useState(
    lcHistory.length > 0 ? 'leetcode' : 'codeforces'
  );
  const [hoverIdx, setHoverIdx] = useState(null);

  const activePlatform =
    platform === 'leetcode' && lcHistory.length === 0 && cfHistory.length > 0
      ? 'codeforces'
      : platform;
  const activeSeries = activePlatform === 'leetcode' ? lcHistory : cfHistory;
  const targetRating = activePlatform === 'leetcode' ? 1800 : 1400;

  if (lcHistory.length === 0 && cfHistory.length === 0) {
    return null;
  }

  const ratings = activeSeries.map((d) => d.rating);
  const rawMin = ratings.length > 0 ? Math.min(...ratings, targetRating) : 0;
  const rawMax = ratings.length > 0 ? Math.max(...ratings, targetRating) : targetRating;
  const span = Math.max(100, rawMax - rawMin);
  const yMin = Math.floor((rawMin - span * 0.12) / 50) * 50;
  const yMax = Math.ceil((rawMax + span * 0.12) / 50) * 50;

  const plotW = CHART_WIDTH - PAD.left - PAD.right;
  const plotH = CHART_HEIGHT - PAD.top - PAD.bottom;

  const toX = (idx) =>
    activeSeries.length <= 1
      ? PAD.left + plotW / 2
      : PAD.left + (idx / (activeSeries.length - 1)) * plotW;

  const toY = (val) =>
    PAD.top + ((yMax - val) / Math.max(1, yMax - yMin)) * plotH;

  const points = activeSeries.map((pt, idx) => ({
    ...pt,
    x: toX(idx),
    y: toY(pt.rating),
  }));

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`)
    .join(' ');

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)},${(PAD.top + plotH).toFixed(1)} L ${points[0].x.toFixed(1)},${(PAD.top + plotH).toFixed(1)} Z`
      : '';

  const targetY = toY(targetRating);
  const activePoint =
    hoverIdx !== null && points[hoverIdx]
      ? points[hoverIdx]
      : points[points.length - 1] || null;

  const isLatestPoint =
    activePoint && points.length > 0 && activePoint === points[points.length - 1];
  const currentTitle =
    activePlatform === 'leetcode'
      ? getRatingTitle(
          'leetcode',
          liveStats?.leetcode?.rating ?? activePoint?.rating,
          { badgeName: liveStats?.leetcode?.badge }
        )
      : liveStats?.codeforces?.rank ||
        getRatingTitle(
          'codeforces',
          liveStats?.codeforces?.rating ?? activePoint?.rating
        );

  const activeTitle = activePoint
    ? getRatingTitle(activePlatform, activePoint.rating, {
        badgeName: isLatestPoint ? liveStats?.leetcode?.badge : null,
      })
    : null;

  const targetTitle = getRatingTitle(activePlatform, targetRating);

  return (
    <div className="border border-white/10 rounded-lg bg-[#090909]/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-space text-[10px] tracking-[0.18em] uppercase">
          <span className="text-brand-gray/70">RATING TRAJECTORY</span>
          {currentTitle && (
            <span className="px-1.5 py-0.5 rounded-sm border border-[#7D9F8D]/35 bg-[#7D9F8D]/10 text-[#7D9F8D] text-[9px] tracking-[0.12em]">
              {currentTitle}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 font-space text-[9px] tracking-wider uppercase">
          {lcHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPlatform('leetcode');
                setHoverIdx(null);
              }}
              className={`px-2 py-0.5 rounded border transition-colors ${
                activePlatform === 'leetcode'
                  ? 'border-[#7D9F8D]/60 bg-[#7D9F8D]/15 text-white'
                  : 'border-white/10 text-brand-gray hover:text-white'
              }`}
            >
              LeetCode
            </button>
          )}
          {cfHistory.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setPlatform('codeforces');
                setHoverIdx(null);
              }}
              className={`px-2 py-0.5 rounded border transition-colors ${
                activePlatform === 'codeforces'
                  ? 'border-[#7D9F8D]/60 bg-[#7D9F8D]/15 text-white'
                  : 'border-white/10 text-brand-gray hover:text-white'
              }`}
            >
              Codeforces
            </button>
          )}
        </div>
      </div>

      {/* Interactive active point readout */}
      <div className="font-space text-[10px] flex items-center justify-between gap-2 text-brand-gray/80 min-h-[16px]">
        <span className="truncate">{activePoint ? activePoint.title : 'No contests'}</span>
        {activePoint && (
          <span className="text-[#7D9F8D] font-medium flex-shrink-0">
            {activeTitle && (
              <span className="text-brand-light/80 uppercase">{activeTitle} · </span>
            )}
            {activePoint.rating}{' '}
            <span className="text-brand-gray/50">/ {targetRating}</span>
          </span>
        )}
      </div>

      <svg
        viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        className="w-full h-auto block"
        role="img"
        aria-label={`${activePlatform} contest rating history chart`}
      >
        <defs>
          <linearGradient id="cp-rating-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7D9F8D" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#7D9F8D" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Horizontal gridlines */}
        {[yMin, Math.round((yMin + yMax) / 2), yMax].map((tick) => {
          const y = toY(tick);
          return (
            <g key={tick}>
              <line
                x1={PAD.left}
                y1={y}
                x2={CHART_WIDTH - PAD.right}
                y2={y}
                stroke="rgba(255,255,255,0.06)"
                strokeWidth="1"
              />
              <text
                x={PAD.left - 6}
                y={y + 3}
                textAnchor="end"
                fill="#737373"
                fontSize="8.5"
                fontFamily="Space Mono, monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Target threshold line */}
        <line
          x1={PAD.left}
          y1={targetY}
          x2={CHART_WIDTH - PAD.right}
          y2={targetY}
          stroke="#7D9F8D"
          strokeOpacity="0.55"
          strokeWidth="1"
          strokeDasharray="4 4"
        />
        <text
          x={CHART_WIDTH - PAD.right}
          y={targetY - 4}
          textAnchor="end"
          fill="#7D9F8D"
          fontSize="8"
          fontFamily="Space Mono, monospace"
          letterSpacing="0.1em"
        >
          {targetTitle ? `${targetRating} · ${targetTitle.toUpperCase()}` : targetRating}
        </text>

        {/* Area & line */}
        {areaPath && <path d={areaPath} fill="url(#cp-rating-area)" />}
        {linePath && (
          <path
            d={linePath}
            fill="none"
            stroke="#7D9F8D"
            strokeWidth="1.75"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        )}

        {/* Interactive nodes */}
        {points.map((pt, idx) => {
          const isCurrent =
            hoverIdx === idx || (hoverIdx === null && idx === points.length - 1);
          return (
            <g
              key={`${pt.title}-${idx}`}
              onMouseEnter={() => setHoverIdx(idx)}
              onMouseLeave={() => setHoverIdx(null)}
              className="cursor-pointer"
            >
              <circle cx={pt.x} cy={pt.y} r="8" fill="transparent" />
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isCurrent ? 3.8 : 2.2}
                fill={isCurrent ? '#ffffff' : '#7D9F8D'}
                stroke="#090909"
                strokeWidth="1"
              />
            </g>
          );
        })}

        {/* X-axis summary labels */}
        <text
          x={PAD.left}
          y={CHART_HEIGHT - 5}
          fill="#737373"
          fontSize="8"
          fontFamily="Space Mono, monospace"
        >
          #1
        </text>
        <text
          x={CHART_WIDTH - PAD.right}
          y={CHART_HEIGHT - 5}
          textAnchor="end"
          fill="#737373"
          fontSize="8"
          fontFamily="Space Mono, monospace"
        >
          {activeSeries.length} CONTESTS
        </text>
      </svg>
    </div>
  );
};

const ProblemVolumeChart = ({
  liveStats,
  lcPaceForecast,
  cfPaceForecast,
  csesPeriod,
}) => {
  const lcTotal = liveStats?.leetcode?.solved ?? null;
  const cfTotal = liveStats?.codeforces?.solved ?? null;
  const csesTotal = liveStats?.cses?.solved ?? null;
  const csesTarget = liveStats?.cses?.total ?? 400;

  const platforms = [
    {
      label: 'LeetCode',
      solved: lcTotal,
      target: 1000,
      forecast: lcPaceForecast,
      inactiveLabel: null,
    },
    {
      label: 'Codeforces',
      solved: cfTotal,
      target: 300,
      forecast: cfPaceForecast,
      inactiveLabel: null,
    },
    {
      label: 'CSES',
      solved: csesTotal,
      target: csesTarget,
      forecast: null,
      inactiveLabel:
        csesPeriod && !csesPeriod.isActive
          ? `INACTIVE (${csesPeriod.startLabel.toUpperCase()}–${csesPeriod.endLabel.toUpperCase()})`
          : null,
    },
  ].filter((p) => typeof p.solved === 'number');

  if (platforms.length === 0) return null;

  return (
    <div className="border border-white/10 rounded-lg bg-[#090909]/90 p-4 space-y-4">
      <div className="flex items-center justify-between gap-2">
        <span className="font-space text-[10px] tracking-[0.18em] uppercase text-brand-gray/70">
          SOLVED VS TARGETS
        </span>
        {(lcPaceForecast || cfPaceForecast) && (
          <span className="font-space text-[9px] tracking-wider uppercase text-brand-gray/55">
            ■ NOW &nbsp; ░ PROJ. APR 30
          </span>
        )}
      </div>

      {/* Platform Solved vs Target Bars */}
      <div className="space-y-3">
        {platforms.map((p) => {
          const forecast = p.forecast;
          const scaleMax = forecast
            ? Math.max(p.target, forecast.projectedTotal)
            : p.target;
          const currentPct = Math.min(100, Math.round((p.solved / scaleMax) * 1000) / 10);
          const projectedPct = forecast
            ? Math.min(100, Math.round((forecast.projectedTotal / scaleMax) * 1000) / 10)
            : null;
          const targetMarkerPct = forecast
            ? Math.min(100, Math.round((p.target / scaleMax) * 1000) / 10)
            : null;
          const displayPct = Math.min(100, Math.round((p.solved / p.target) * 100));
          const isCatchUp = forecast && !forecast.isOnTrack;
          const isInactive = Boolean(p.inactiveLabel);

          return (
            <div key={p.label} className={`space-y-1 ${isInactive ? 'opacity-55' : ''}`}>
              <div className="flex justify-between font-space text-[10px]">
                <span className="text-brand-light">
                  {p.label}
                  {p.inactiveLabel && (
                    <span className="ml-2 text-[9px] text-neutral-400">
                      {p.inactiveLabel}
                    </span>
                  )}
                </span>
                <span
                  className={
                    isCatchUp
                      ? 'text-[#d16d64]'
                      : isInactive
                        ? 'text-neutral-400'
                        : 'text-[#7D9F8D]'
                  }
                >
                  {p.solved.toLocaleString('en-IN')} / {p.target.toLocaleString('en-IN')}{' '}
                  <span className="text-brand-gray/60">({displayPct}%)</span>
                </span>
              </div>

              <div className="relative h-2 w-full rounded-sm bg-white/[0.04] overflow-hidden">
                {projectedPct !== null && projectedPct > currentPct && (
                  <div
                    style={{ width: `${projectedPct}%` }}
                    className={`absolute inset-y-0 left-0 transition-all duration-700 ease-out motion-reduce:transition-none ${
                      isCatchUp ? 'bg-[#d16d64]/30' : 'bg-[#7D9F8D]/30'
                    }`}
                  />
                )}
                <div
                  style={{ width: `${currentPct}%` }}
                  className={`relative h-full transition-all duration-700 ease-out motion-reduce:transition-none ${
                    isCatchUp
                      ? 'bg-[#d16d64]'
                      : isInactive
                        ? 'bg-neutral-500'
                        : 'bg-[#7D9F8D]'
                  }`}
                />
                {targetMarkerPct !== null && (
                  <div
                    style={{ left: `${targetMarkerPct}%` }}
                    title={`Target: ${p.target}`}
                    className="absolute inset-y-0 w-[1.5px] bg-white/80 -translate-x-1/2"
                  />
                )}
              </div>

              {forecast && (
                <div className="flex items-center justify-between font-space text-[9px] text-brand-gray/75 pt-0.5">
                  <span>
                    EST. {forecast.deadlineLabel}:{' '}
                    <span className="text-white">
                      {forecast.projectedTotal.toLocaleString('en-IN')}
                    </span>
                  </span>
                  <span className={forecast.isOnTrack ? 'text-[#7D9F8D]' : 'text-[#d16d64]'}>
                    {forecast.verdict} ({forecast.delta >= 0 ? '+' : ''}
                    {forecast.delta})
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const CpTelemetryCharts = ({
  liveStats,
  lcPaceForecast,
  cfPaceForecast,
  csesPeriod,
}) => {
  if (!liveStats?.leetcode && !liveStats?.codeforces && !liveStats?.cses) {
    return (
      <div className="border border-white/10 rounded-lg bg-[#090909]/90 p-4 font-space text-[11px] text-brand-gray/70">
        &gt; syncing live LeetCode, Codeforces &amp; CSES telemetry...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <RatingTrajectoryChart liveStats={liveStats} />
      <ProblemVolumeChart
        liveStats={liveStats}
        lcPaceForecast={lcPaceForecast}
        cfPaceForecast={cfPaceForecast}
        csesPeriod={csesPeriod}
      />
    </div>
  );
};

export default CpTelemetryCharts;
