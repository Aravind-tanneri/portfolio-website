import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getActivityMetrics, getStatusStyle } from '../../utils/islandProgress';
import CpTelemetryCharts from './CpTelemetryCharts';

const SegmentedBar = ({ pct }) => {
  const segments = 20;
  const filled = Math.round((pct / 100) * segments);
  const bar = '█'.repeat(filled) + '░'.repeat(segments - filled);

  return (
    <div className="flex items-center gap-3 font-space text-[11px]">
      <span className="text-[#7D9F8D] tracking-[0.04em] font-mono">{`[${bar}]`}</span>
      <span className="text-white font-medium">{pct}%</span>
    </div>
  );
};

const MilestoneList = ({ milestones }) => {
  const hasGroups = milestones.some((m) => Boolean(m.group));
  const isLong = milestones.length > 8;

  if (!hasGroups) {
    return (
      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 pt-1">
        {milestones.map((milestone) => (
          <li
            key={milestone.label}
            className={`font-space text-[11px] flex items-start gap-2.5 leading-relaxed ${
              milestone.done ? 'text-white' : 'text-brand-gray/75'
            }`}
          >
            <span
              className={`flex-shrink-0 whitespace-nowrap ${
                milestone.done ? 'text-[#7D9F8D]' : 'text-brand-gray/45'
              }`}
            >
              {milestone.done ? '[x]' : '[ ]'}
            </span>
            <span>{milestone.label}</span>
          </li>
        ))}
      </ul>
    );
  }

  const groups = [];
  for (const m of milestones) {
    const groupName = m.group || 'General';
    let entry = groups.find((g) => g.name === groupName);
    if (!entry) {
      entry = { name: groupName, items: [] };
      groups.push(entry);
    }
    entry.items.push(m);
  }

  return (
    <div
      className={`space-y-3 pt-1 ${
        isLong
          ? 'max-h-72 overflow-y-auto terminal-scroll pr-2 border border-white/5 rounded p-3 bg-[#0a0a0a]'
          : ''
      }`}
    >
      {groups.map((group) => (
        <div key={group.name} className="space-y-1.5">
          <p className="font-space text-[9px] tracking-[0.18em] uppercase text-[#7D9F8D]/85">
            {group.name}
          </p>
          <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
            {group.items.map((milestone) => (
              <li
                key={milestone.label}
                className={`font-space text-[11px] flex items-start gap-2.5 leading-snug ${
                  milestone.done ? 'text-white' : 'text-brand-gray/75'
                }`}
              >
                <span
                  className={`flex-shrink-0 whitespace-nowrap ${
                    milestone.done ? 'text-[#7D9F8D]' : 'text-brand-gray/45'
                  }`}
                >
                  {milestone.done ? '[x]' : '[ ]'}
                </span>
                <span>{milestone.label}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

const GateRoadmapSequence = ({ activities }) => {
  const steps = activities
    .flatMap((a) => a.milestones || [])
    .filter((m) => typeof m.step === 'number')
    .sort((a, b) => a.step - b.step);

  if (steps.length === 0) return null;

  const doneCount = steps.filter((s) => s.done).length;

  return (
    <div className="border border-white/10 rounded-lg bg-[#090909]/90 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 font-space text-[10px] tracking-[0.18em] uppercase">
        <span className="text-brand-gray/70">COMPUTER SCIENCE ROADMAP SEQUENCE</span>
        <span className="text-[#7D9F8D]">
          {doneCount} / {steps.length} COMPLETED
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
        {steps.map((node) => (
          <div
            key={node.step}
            title={node.label}
            className={`px-2.5 py-2 rounded border font-space transition-colors ${
              node.done
                ? 'border-[#7D9F8D]/60 bg-[#7D9F8D]/15 text-white'
                : 'border-white/10 bg-white/[0.02] text-brand-gray/75'
            }`}
          >
            <div className="flex items-center justify-between text-[9px] tracking-wider mb-0.5">
              <span className={node.done ? 'text-[#7D9F8D]' : 'text-brand-gray/50'}>
                #{String(node.step).padStart(2, '0')}
              </span>
              <span className={node.done ? 'text-[#7D9F8D]' : 'text-brand-gray/45'}>
                {node.done ? '[x]' : '[ ]'}
              </span>
            </div>
            <p className="text-xs font-medium text-white tracking-wide truncate">
              {node.short}
            </p>
            <p className="text-[9px] text-brand-gray/60 tracking-wide truncate">
              {node.month}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
};

const IslandDetailPanel = ({
  island,
  liveStats,
  onClose,
  onPrev,
  onNext,
  closeButtonRef,
  panelRef,
}) => {
  if (!island) return null;

  const islandStatusStyle = getStatusStyle(island.status);
  // Strategic weight display disabled for now
  // const weight =
  //   typeof island.strategicWeight === 'number' ? island.strategicWeight : 1;

  return (
    <div
      ref={panelRef}
      role="region"
      aria-label={`Island ${island.code} details: ${island.name}`}
      className="border border-white/10 rounded-xl bg-[#0d0d0d]/95 backdrop-blur-xl overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.65)] animate-panel-reveal"
    >
      {/* Terminal Header Bar — consistent with Pwd.jsx */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-white/10 bg-[#141414]">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-3 h-3 rounded-full bg-[#ff5f57]/80 flex-shrink-0"></div>
          <div className="w-3 h-3 rounded-full bg-[#ffbd2e]/80 flex-shrink-0"></div>
          <div className="w-3 h-3 rounded-full bg-[#28c941]/80 flex-shrink-0"></div>
          <span className="ml-2 font-space text-[11px] text-brand-gray/70 tracking-widest truncate">
            aravind@archipelago: ~/islands/{island.id}
          </span>
        </div>

        <div className="flex items-center gap-2 font-space text-[10px] tracking-wider">
          <button
            type="button"
            onClick={onPrev}
            aria-label="Previous island"
            className="p-1.5 rounded border border-white/10 text-brand-gray hover:text-white hover:border-white/25 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#7D9F8D]"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={onNext}
            aria-label="Next island"
            className="p-1.5 rounded border border-white/10 text-brand-gray hover:text-white hover:border-white/25 transition-colors focus:outline-none focus-visible:ring-1 focus-visible:ring-[#7D9F8D]"
          >
            <ChevronRight size={14} />
          </button>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-white/15 bg-white/[0.04] text-brand-light hover:border-[#7D9F8D]/60 hover:text-white transition-colors uppercase focus:outline-none focus-visible:ring-1 focus-visible:ring-[#7D9F8D]"
          >
            <X size={13} />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Panel Body */}
      <div className="p-6 md:p-8 space-y-6">
        {/* Island Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 font-space text-[10px] tracking-[0.2em] uppercase">
              <span className="text-[#7D9F8D]">ISLAND {island.code}</span>
              <span className="text-white/20">/</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2 py-0.5 border rounded-sm ${islandStatusStyle.border} ${islandStatusStyle.bg} ${islandStatusStyle.text}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${islandStatusStyle.dot}`}></span>
                {island.status}
              </span>
            </div>
            <h4 className="font-bebas text-3xl md:text-5xl tracking-wide text-white leading-none">
              {island.name}
            </h4>
            <p className="text-brand-gray font-light text-xs md:text-sm max-w-2xl">
              {island.tagline}
            </p>
            {island.activePeriodInfo && !island.activePeriodInfo.isActive && (
              <p className="font-space text-[10px] tracking-[0.14em] uppercase text-neutral-400">
                &gt; activates {island.activePeriodInfo.startLabel} (in{' '}
                {island.activePeriodInfo.daysUntilStart}d)
              </p>
            )}
          </div>

          {/* Strategic weight & tracked objectives disabled for now */}
        </div>

        {/* Command prompt header */}
        <div className="font-space text-xs text-brand-gray/60 flex items-center gap-2">
          <span className="text-[#7D9F8D]">$</span>
          <span>inspect --island {island.id} --objectives --milestones</span>
        </div>

        {/* Island Content: CP Charts, GATE Roadmap, or Objectives List */}
        {island.id === 'competitive-programming' ? (
          <CpTelemetryCharts
            liveStats={liveStats}
            lcPaceForecast={
              island.activities.find(
                (a) => a.telemetryKey === 'leetcode.solved' && a.paceForecast
              )?.paceForecast || null
            }
            cfPaceForecast={
              island.activities.find(
                (a) => a.telemetryKey === 'codeforces.solved' && a.paceForecast
              )?.paceForecast || null
            }
            csesPeriod={
              island.activities.find((a) => a.activePeriodInfo)?.activePeriodInfo ||
              null
            }
          />
        ) : island.id === 'gate-preparation' ? (
          <GateRoadmapSequence activities={island.activities} />
        ) : (
          <div className="divide-y divide-white/10 border border-white/10 rounded-lg bg-[#090909]/80">
          {island.activities.map((activity) => {
            const metrics = getActivityMetrics(activity);
            const actStyle = getStatusStyle(activity.status);

            return (
              <div key={activity.title} className="p-4 md:p-5 space-y-3">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h5 className="font-space text-xs md:text-sm text-white font-medium tracking-wide">
                        {activity.title}
                      </h5>
                      <span
                        className={`inline-flex items-center gap-1.5 font-space text-[9px] tracking-[0.15em] uppercase px-2 py-0.5 border rounded-sm ${actStyle.border} ${actStyle.bg} ${actStyle.text}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${actStyle.dot}`}></span>
                        {activity.status}
                      </span>
                      {activity.isLive && (
                        <span className="font-space text-[9px] tracking-[0.15em] uppercase px-1.5 py-0.5 border border-[#7D9F8D]/30 bg-[#7D9F8D]/10 text-[#7D9F8D] rounded-sm">
                          LIVE
                        </span>
                      )}
                    </div>
                    <p className="text-brand-gray text-xs font-light leading-relaxed">
                      {activity.description}
                    </p>
                  </div>

                  {/* Current / Target Readout */}
                  <div className="font-space text-xs tracking-wider md:text-right flex-shrink-0">
                    <p className="text-[9px] text-brand-gray/50 uppercase tracking-[0.18em] mb-0.5">
                      {metrics.hasCurrent
                        ? 'Current / Target'
                        : metrics.hasTarget
                          ? 'Target'
                          : 'Tracking'}
                    </p>
                    <p
                      className={
                        metrics.hasCurrent || metrics.milestonesDone > 0
                          ? 'text-white font-medium'
                          : 'text-brand-gray'
                      }
                    >
                      {metrics.readout}
                    </p>
                  </div>
                </div>

                {/* Derived Progress Bar — ONLY rendered when valid current & target (or explicit progress) exist */}
                {metrics.derivedPct !== null ? (
                  <div className="pt-1 space-y-2">
                    <SegmentedBar pct={metrics.derivedPct} />
                    {activity.paceForecast && (
                      <div className="border-l-2 pl-3 py-1 space-y-1 font-space text-[10px] border-white/15 bg-white/[0.02]">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          {activity.paceForecast.mode === 'schedule' ? (
                            <span className="text-brand-gray">
                              DEADLINE {activity.paceForecast.deadlineLabel}:{' '}
                              <span className="text-white">
                                {activity.paceForecast.daysLeft}d
                              </span>{' '}
                              ·{' '}
                              <span className="text-white">
                                {activity.paceForecast.remaining} {activity.unit} left
                              </span>
                            </span>
                          ) : (
                            <span className="text-brand-gray">
                              DEADLINE {activity.paceForecast.deadlineLabel}:{' '}
                              <span className="text-white">
                                {activity.paceForecast.daysLeft}d
                              </span>{' '}
                              ·{' '}
                              <span className="text-white">
                                {activity.paceForecast.contestSummaryLabel}
                              </span>
                            </span>
                          )}
                          <span
                            className={
                              activity.paceForecast.isOnTrack
                                ? 'text-[#7D9F8D] font-medium'
                                : 'text-[#d16d64] font-medium'
                            }
                          >
                            {activity.paceForecast.verdict}
                          </span>
                        </div>
                        {activity.paceForecast.mode === 'schedule' ? (
                          <p className="text-brand-gray/75">
                            expected by now (since {activity.paceForecast.startLabel}):{' '}
                            <span className="text-white">
                              {activity.paceForecast.expectedByNow}
                            </span>{' '}
                            · pace needed:{' '}
                            <span className="text-white">
                              ~{activity.paceForecast.requiredPerWeek} {activity.unit}/wk
                            </span>{' '}
                            <span
                              className={
                                activity.paceForecast.delta >= 0
                                  ? 'text-[#7D9F8D]'
                                  : 'text-[#d16d64]'
                              }
                            >
                              ({activity.paceForecast.delta >= 0 ? '+' : ''}
                              {activity.paceForecast.delta})
                            </span>
                          </p>
                        ) : (
                          <p className="text-brand-gray/75">
                            pace ({activity.paceForecast.dailyRate}/day +{' '}
                            {activity.paceForecast.perContestRate}/contest): +
                            {activity.paceForecast.estimatedAdditional} → projected{' '}
                            <span className="text-white">
                              {activity.paceForecast.projectedTotal.toLocaleString('en-IN')}
                            </span>{' '}
                            / {activity.target?.toLocaleString('en-IN')}{' '}
                            <span
                              className={
                                activity.paceForecast.delta >= 0
                                  ? 'text-[#7D9F8D]'
                                  : 'text-[#d16d64]'
                              }
                            >
                              ({activity.paceForecast.delta >= 0 ? '+' : ''}
                              {activity.paceForecast.delta})
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                ) : (
                  metrics.hasTarget &&
                  !metrics.hasCurrent && (
                    <p className="font-space text-[10px] tracking-[0.12em] text-brand-gray/55">
                      &gt; telemetry unpopulated — percentage will derive automatically once current value is logged
                    </p>
                  )
                )}

                {activity.activePeriodInfo && (
                  <p className="font-space text-[10px] tracking-[0.12em] text-brand-gray/70">
                    {activity.activePeriodInfo.endLabel ? (
                      <>
                        &gt; active window: {activity.activePeriodInfo.startLabel} –{' '}
                        {activity.activePeriodInfo.endLabel} ·{' '}
                      </>
                    ) : (
                      <>&gt; activates {activity.activePeriodInfo.startLabel} · </>
                    )}
                    <span
                      className={
                        activity.activePeriodInfo.isActive
                          ? 'text-[#7D9F8D]'
                          : 'text-neutral-400'
                      }
                    >
                      {activity.activePeriodInfo.phase === 'active'
                        ? activity.activePeriodInfo.daysLeftInWindow
                          ? `ACTIVE (${activity.activePeriodInfo.daysLeftInWindow}d left)`
                          : 'ACTIVE'
                        : activity.activePeriodInfo.phase === 'upcoming'
                          ? `INACTIVE (opens in ${activity.activePeriodInfo.daysUntilStart}d)`
                          : 'INACTIVE (window ended)'}
                    </span>
                  </p>
                )}

                {/* Milestones for qualitative or checkpoint-driven objectives */}
                {metrics.milestonesTotal > 0 && (
                  <div className="pt-2 space-y-2 border-t border-white/5">
                    <div className="flex items-center justify-between font-space text-[10px] tracking-[0.16em] uppercase text-brand-gray/70">
                      <span>Milestones</span>
                      <span className="text-[#7D9F8D]">
                        {metrics.milestonesDone} / {metrics.milestonesTotal} completed
                      </span>
                    </div>
                    <MilestoneList milestones={activity.milestones} />
                  </div>
                )}
              </div>
            );
          })}
          </div>
        )}

        {/* Footer Return Action */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-space text-[11px] border-t border-white/5">
          <div className="text-brand-gray/50 flex items-center gap-2">
            <span className="text-[#7D9F8D]">$</span>
            <span>press ESC or close to return to archipelago</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-fit px-3.5 py-1.5 rounded border border-white/15 text-brand-light hover:border-[#7D9F8D] hover:text-[#7D9F8D] transition-colors uppercase tracking-wider text-[10px] focus:outline-none focus-visible:ring-1 focus-visible:ring-[#7D9F8D]"
          >
            ← Return to Map
          </button>
        </div>
      </div>
    </div>
  );
};

export default IslandDetailPanel;
