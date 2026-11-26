import { useState } from 'react';
import {
  DESKTOP_SEA_ROUTES,
  ISLAND_SHAPES,
  MOBILE_SEA_ROUTES,
} from './islandShapes';
import { getIslandSummary, getStatusStyle } from '../../utils/islandProgress';

const IslandNode = ({
  island,
  shape,
  placement,
  baseScale,
  isSelected,
  isHovered,
  isFocused,
  variant,
  onSelect,
  onHover,
  onFocusChange,
  buttonRef,
}) => {
  const summary = getIslandSummary(island);
  const statusStyle = getStatusStyle(island.status);
  // Strategic weight scaling disabled for now
  // const weight =
  //   typeof island.strategicWeight === 'number' && island.strategicWeight > 0
  //     ? island.strategicWeight
  //     : 1;
  // const scale = baseScale * (0.75 + 0.25 * Math.min(2, Math.max(0.4, weight)));
  const scale = baseScale;

  const isHighlighted = isSelected || isHovered || isFocused;
  const chargeRatio =
    summary.averagePct !== null
      ? Math.min(1, Math.max(0, summary.averagePct / 100))
      : 0;
  const isCatchUp = island.status === 'NEED TO CATCH UP';
  const isInactive = island.status === 'INACTIVE' && chargeRatio === 0;
  const countdownTag =
    isInactive && island.activePeriodInfo?.phase === 'upcoming'
      ? `T-${island.activePeriodInfo.daysUntilStart}D`
      : null;

  const palette = isCatchUp
    ? {
        accent: '#d16d64',
        baseFill: isHighlighted ? '#1a1110' : '#160e0d',
        contourActive: '#8f4b45',
        contourCharged: '#663430',
        contourIdle: '#301b19',
        coastActive: '#8f4b45',
        coastIdle: '#472522',
        terrainOpacity: 1,
        labelFill: isHighlighted ? '#ffffff' : '#d4d4d4',
      }
    : isInactive
      ? {
          accent: '#737373',
          baseFill: isHighlighted ? '#141414' : '#0b0b0b',
          contourActive: '#525252',
          contourCharged: '#3f3f3f',
          contourIdle: '#1a1a1a',
          coastActive: '#404040',
          coastIdle: '#242424',
          terrainOpacity: isHighlighted ? 0.72 : 0.52,
          labelFill: isHighlighted ? '#e5e5e5' : '#737373',
        }
      : {
          accent: '#7D9F8D',
          baseFill: isHighlighted ? '#111814' : '#0e1310',
          contourActive: '#49705b',
          contourCharged: '#3c5b4b',
          contourIdle: '#1f2b24',
          coastActive: '#476957',
          coastIdle: '#2b3a32',
          terrainOpacity: 1,
          labelFill: isHighlighted ? '#ffffff' : '#d4d4d4',
        };
  // Discretize charge into 4 concentric elevation tiers (<25%, <50%, <75%, >=75%)
  const filledLevels =
    chargeRatio <= 0
      ? 0
      : chargeRatio < 0.25
        ? 1
        : chargeRatio < 0.5
          ? 2
          : chargeRatio < 0.75
            ? 3
            : 4;
  const clipId = `island-clip-${variant}-${island.id}`;
  const glowFilter =
    variant === 'desktop'
      ? 'url(#island-sage-glow)'
      : 'url(#island-sage-glow-mobile)';

  const labelCoords =
    variant === 'desktop'
      ? {
          x: placement.x,
          y: placement.y + 74 * scale + 18,
          anchor: 'middle',
        }
      : placement.labelSide === 'right'
        ? {
            x: placement.x + 90 * scale + 16,
            y: placement.y + 4,
            anchor: 'start',
          }
        : {
            x: placement.x - 90 * scale - 16,
            y: placement.y + 4,
            anchor: 'end',
          };

  const subLabel =
    summary.averagePct !== null
      ? `${summary.averagePct}%`
      : island.status === 'ACTIVE' || island.status === 'INACTIVE'
        ? island.status
        : null;
  const subLabelWidth = subLabel ? subLabel.length * 6 + 10 : 0;

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onSelect(island.id);
    }
  };

  return (
    <g
      ref={buttonRef}
      role="button"
      tabIndex={0}
      aria-label={`${island.name}. Status: ${island.status}.${
        summary.averagePct !== null ? ` ${summary.averagePct}% charged.` : ''
      } Press Enter to inspect.`}
      aria-pressed={isSelected}
      onClick={() => onSelect(island.id)}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => onHover(island.id)}
      onMouseLeave={() => onHover(null)}
      onFocus={() => onFocusChange(island.id)}
      onBlur={() => onFocusChange(null)}
      className="cursor-pointer focus:outline-none"
    >
      {/* Interactive terrain group with subtle elevation on hover/selection */}
      <g
        style={{
          transform: isHighlighted ? 'translateY(-4px)' : 'translateY(0px)',
          transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="motion-reduce:!transform-none motion-reduce:!transition-none"
      >
        <g
          transform={`translate(${placement.x}, ${placement.y}) scale(${scale}) translate(-110, -80)`}
          opacity={palette.terrainOpacity}
          className="transition-opacity duration-300 motion-reduce:transition-none"
        >
          <defs>
            <clipPath id={clipId}>
              <path d={shape.coast} />
            </clipPath>
          </defs>

          {/* Keyboard focus ring */}
          {isFocused && (
            <path
              d={shape.bathymetry}
              fill="none"
              stroke={palette.accent}
              strokeWidth="1.8"
              strokeDasharray="4 4"
            />
          )}

          {/* Outer bathymetric shelf */}
          <path
            d={shape.bathymetry}
            fill="none"
            stroke={palette.accent}
            strokeWidth="0.9"
            strokeDasharray="3 5"
            opacity={isHighlighted ? 0.45 : 0.14}
            className="transition-opacity duration-300 motion-reduce:transition-none"
          />

          {/* Subtle ambient aura on hover or selection */}
          {isHighlighted && (
            <path
              d={shape.coast}
              fill={palette.accent}
              fillOpacity="0.06"
              filter={glowFilter}
            />
          )}

          {/* Uncharged dark landmass base */}
          <path
            d={shape.coast}
            fill={palette.baseFill}
            className="transition-colors duration-300 motion-reduce:transition-none"
          />

          {/* Charging fill clipped to organic island silhouette, stepping inward by contour levels */}
          <g clipPath={`url(#${clipId})`}>
            {filledLevels > 0 ? (
              <>
                <path
                  d={shape.coast}
                  fill={palette.accent}
                  fillOpacity={isHighlighted ? 0.16 : 0.1}
                  className="transition-[fill,fill-opacity] duration-300 motion-reduce:transition-none"
                />
                {filledLevels <= shape.contours.length && (
                  <path
                    d={shape.contours[filledLevels - 1]}
                    fill={palette.baseFill}
                    className="transition-colors duration-300 motion-reduce:transition-none"
                  />
                )}
              </>
            ) : (
              !isInactive && (
                <g>
                  {[0, 2.2, 4.4].map((delaySec, idx) => (
                    <path
                      key={delaySec}
                      d={shape.coast}
                      fill={palette.accent}
                      fillOpacity={isHighlighted ? 0.13 : 0.08}
                      stroke={palette.accent}
                      strokeWidth="1.2"
                      style={{
                        transformOrigin: `${shape.peak[0] + (idx === 1 ? 4 : idx === 2 ? -3 : 0)}px ${
                          shape.peak[1] + (idx === 2 ? 3 : 0)
                        }px`,
                        animationDelay: `${delaySec}s`,
                      }}
                      className="animate-island-ripple"
                    />
                  ))}
                  <circle
                    cx={shape.peak[0]}
                    cy={shape.peak[1]}
                    r="2.4"
                    fill={palette.accent}
                    fillOpacity={isHighlighted ? 0.9 : 0.65}
                  />
                </g>
              )
            )}
          </g>

          {/* Topographic contour rings */}
          {shape.contours.map((contourPath, idx) => {
            const isFrontier =
              filledLevels > 0 && idx === filledLevels - 1;
            const isSubmerged =
              filledLevels > 0 && idx < filledLevels - 1;
            const contourStroke = isHighlighted
              ? isFrontier || idx === shape.contours.length - 1
                ? palette.accent
                : palette.contourActive
              : isFrontier
                ? palette.accent
                : isSubmerged || filledLevels > shape.contours.length
                  ? palette.contourCharged
                  : palette.contourIdle;

            return (
              <path
                key={idx}
                d={contourPath}
                fill="none"
                stroke={contourStroke}
                strokeWidth={
                  isFrontier || idx === shape.contours.length - 1 ? '1' : '0.8'
                }
                strokeOpacity={
                  isHighlighted ? 0.72 : isFrontier ? 0.48 : 0.58
                }
                className="transition-colors duration-300 motion-reduce:transition-none"
              />
            );
          })}

          {/* Coastline border */}
          <path
            d={shape.coast}
            fill="none"
            stroke={
              isHighlighted
                ? palette.accent
                : chargeRatio > 0 ||
                    island.status === 'ON TRACK' ||
                    island.status === 'ACTIVE' ||
                    isCatchUp
                  ? palette.coastActive
                  : palette.coastIdle
            }
            strokeWidth={isSelected ? '1.7' : '1.2'}
            className="transition-colors duration-300 motion-reduce:transition-none"
          />

          {/* Countdown badge on inactive island silhouette */}
          {countdownTag && (
            <text
              x={shape.peak[0]}
              y={shape.peak[1] + 4}
              textAnchor="middle"
              fill={isHighlighted ? '#e5e5e5' : '#8a8a8a'}
              fontSize="11"
              fontFamily="Space Mono, monospace"
              letterSpacing="0.14em"
              className="pointer-events-none select-none transition-colors duration-300"
            >
              {countdownTag}
            </text>
          )}
        </g>
      </g>

      {/* Minimal island label + status dot */}
      <g className="pointer-events-none select-none">
        <text
          x={labelCoords.x}
          y={labelCoords.y}
          textAnchor={labelCoords.anchor}
          fill={palette.labelFill}
          fontSize={variant === 'desktop' ? '15.5' : '15'}
          fontFamily="Bebas Neue, sans-serif"
          letterSpacing="0.09em"
        >
          {island.name}
        </text>

        {/* Tiny status dot + optional charge percentage or ACTIVE label */}
        <g
          transform={`translate(${
            labelCoords.anchor === 'middle'
              ? subLabel
                ? labelCoords.x - subLabelWidth / 2
                : labelCoords.x
              : labelCoords.anchor === 'start'
                ? labelCoords.x + 4
                : subLabel
                  ? labelCoords.x - subLabelWidth
                  : labelCoords.x - 4
          }, ${labelCoords.y + 12})`}
        >
          <circle cx="0" cy="-3" r="2.6" fill={statusStyle.dotHex} />
          {subLabel && (
            <text
              x="8"
              y="0"
              fill={isHighlighted ? '#e5e5e5' : palette.accent}
              fontSize="9"
              fontFamily="Space Mono, monospace"
              letterSpacing="0.08em"
            >
              {subLabel}
            </text>
          )}
        </g>
      </g>
    </g>
  );
};

const ArchipelagoMap = ({
  islands,
  selectedId,
  onSelectIsland,
  buttonRefs,
}) => {
  const [hoveredId, setHoveredId] = useState(null);
  const [focusedId, setFocusedId] = useState(null);

  const previewId = hoveredId || focusedId || selectedId;
  const previewIsland = islands.find((item) => item.id === previewId) || null;
  const previewSummary = previewIsland ? getIslandSummary(previewIsland) : null;
  const previewStatus = previewIsland ? getStatusStyle(previewIsland.status) : null;

  return (
    <div className="border border-white/10 bg-[#090909] rounded-lg overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.65)]">
      {/* Minimal Cartographic Header */}
      <div className="flex items-center justify-between gap-4 px-4 md:px-6 py-2.5 border-b border-white/10 bg-[#0c0c0c]">
        <span className="font-space text-[10px] tracking-[0.2em] text-brand-gray/60 uppercase">
          ARCHIPELAGO
        </span>

        <div
          aria-live="polite"
          className="font-space text-[10px] tracking-[0.14em] uppercase flex items-center gap-2 min-h-[16px]"
        >
          {previewIsland ? (
            <>
              <span className={`w-1.5 h-1.5 rounded-full ${previewStatus.dot}`}></span>
              <span className="text-white truncate max-w-[180px] sm:max-w-none">
                {previewIsland.name}
              </span>
              <span className="text-white/20">·</span>
              <span className={previewStatus.text}>
                {previewSummary.averagePct !== null
                  ? `${previewSummary.averagePct}%`
                  : previewIsland.status === 'INACTIVE' &&
                      previewIsland.activePeriodInfo?.phase === 'upcoming'
                    ? `ACTIVATES ${previewIsland.activePeriodInfo.startLabel} (T-${previewIsland.activePeriodInfo.daysUntilStart}D)`
                    : previewIsland.status}
              </span>
            </>
          ) : (
            <span className="text-brand-gray/50">CLICK AN ISLAND</span>
          )}
        </div>
      </div>

      {/* Desktop & Tablet Landscape Archipelago */}
      <div className="hidden md:block relative w-full bg-[#090909]">
        <svg
          viewBox="0 0 1000 500"
          className="w-full h-auto block"
          role="img"
          aria-label="Interactive archipelago map of five achievement islands"
        >
          <defs>
            <pattern
              id="archipelago-grid-desktop"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="rgba(255,255,255,0.025)"
                strokeWidth="1"
              />
            </pattern>
            <radialGradient id="ocean-vignette-desktop" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor="#0f1713" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#090909" stopOpacity="0" />
            </radialGradient>
            <filter id="island-sage-glow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="8" result="blur" />
            </filter>
          </defs>

          <rect width="1000" height="500" fill="#090909" />
          <rect width="1000" height="500" fill="url(#ocean-vignette-desktop)" />
          <rect width="1000" height="500" fill="url(#archipelago-grid-desktop)" />

          {/* Subtle sea-route links */}
          <g stroke="#7D9F8D" strokeOpacity="0.12" strokeWidth="1" strokeDasharray="4 6">
            {DESKTOP_SEA_ROUTES.map(([fromId, toId]) => {
              const from = ISLAND_SHAPES[fromId]?.desktop;
              const to = ISLAND_SHAPES[toId]?.desktop;
              if (!from || !to) return null;
              const active =
                hoveredId === fromId ||
                hoveredId === toId ||
                selectedId === fromId ||
                selectedId === toId;
              return (
                <line
                  key={`${fromId}-${toId}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  strokeOpacity={active ? 0.3 : 0.12}
                />
              );
            })}
          </g>

          {islands.map((island) => {
            const shape = ISLAND_SHAPES[island.id];
            if (!shape) return null;
            return (
              <IslandNode
                key={island.id}
                island={island}
                shape={shape}
                placement={shape.desktop}
                baseScale={1}
                variant="desktop"
                isSelected={selectedId === island.id}
                isHovered={hoveredId === island.id}
                isFocused={focusedId === island.id}
                onSelect={onSelectIsland}
                onHover={setHoveredId}
                onFocusChange={setFocusedId}
                buttonRef={(el) => {
                  if (buttonRefs?.current) {
                    buttonRefs.current[island.id] = el;
                  }
                }}
              />
            );
          })}
        </svg>
      </div>

      {/* Mobile Portrait Archipelago */}
      <div className="md:hidden relative w-full bg-[#090909]">
        <svg
          viewBox="0 0 420 740"
          className="w-full h-auto block"
          role="img"
          aria-label="Interactive archipelago map of five achievement islands"
        >
          <defs>
            <pattern
              id="archipelago-grid-mobile"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="rgba(255,255,255,0.025)"
                strokeWidth="1"
              />
            </pattern>
            <filter id="island-sage-glow-mobile" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="7" result="blur" />
            </filter>
          </defs>

          <rect width="420" height="740" fill="#090909" />
          <rect width="420" height="740" fill="url(#archipelago-grid-mobile)" />

          {/* Mobile sea routes */}
          <g stroke="#7D9F8D" strokeOpacity="0.14" strokeWidth="1" strokeDasharray="4 6">
            {MOBILE_SEA_ROUTES.map(([fromId, toId]) => {
              const from = ISLAND_SHAPES[fromId]?.mobile;
              const to = ISLAND_SHAPES[toId]?.mobile;
              if (!from || !to) return null;
              return (
                <line
                  key={`m-${fromId}-${toId}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                />
              );
            })}
          </g>

          {islands.map((island) => {
            const shape = ISLAND_SHAPES[island.id];
            if (!shape) return null;
            return (
              <IslandNode
                key={`m-${island.id}`}
                island={island}
                shape={shape}
                placement={shape.mobile}
                baseScale={0.76}
                variant="mobile"
                isSelected={selectedId === island.id}
                isHovered={hoveredId === island.id}
                isFocused={focusedId === island.id}
                onSelect={onSelectIsland}
                onHover={setHoveredId}
                onFocusChange={setFocusedId}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
};

export default ArchipelagoMap;
