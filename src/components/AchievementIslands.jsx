import { useEffect, useMemo, useRef, useState } from 'react';
import islandsConfig from '../data/islands.json';
import ArchipelagoMap from './islands/ArchipelagoMap';
import IslandDetailPanel from './islands/IslandDetailPanel';
import { mergeLiveStatsIntoIslands } from '../utils/cpStatsSync';

const AchievementIslands = ({ liveStats = null, syncState = 'syncing' }) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const sectionRef = useRef(null);
  const islandButtonRefs = useRef({});
  const closeButtonRef = useRef(null);
  const panelRef = useRef(null);

  const islands = useMemo(
    () => mergeLiveStatsIntoIslands(islandsConfig.islands || [], liveStats),
    [liveStats]
  );
  const selectedIndex = islands.findIndex((item) => item.id === selectedId);
  const selectedIsland = selectedIndex >= 0 ? islands[selectedIndex] : null;

  useEffect(() => {
    const el = sectionRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (el) {
      observer.observe(el);
    }

    return () => {
      if (el) {
        observer.unobserve(el);
      }
    };
  }, []);

  // Close active island detail panel on Escape and restore focus to its island
  useEffect(() => {
    if (!selectedId) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    panelRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });

    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        const prevId = selectedId;
        setSelectedId(null);
        requestAnimationFrame(() => {
          islandButtonRefs.current[prevId]?.focus();
        });
      }
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [selectedId]);

  const handleSelectIsland = (id) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleClosePanel = () => {
    const prevId = selectedId;
    setSelectedId(null);
    if (prevId) {
      requestAnimationFrame(() => {
        islandButtonRefs.current[prevId]?.focus();
      });
    }
  };

  const handleStepIsland = (direction) => {
    if (selectedIndex < 0 || islands.length === 0) return;
    const nextIdx = (selectedIndex + direction + islands.length) % islands.length;
    setSelectedId(islands[nextIdx].id);
  };

  return (
    <section
      id="islands"
      ref={sectionRef}
      className={`px-6 py-24 md:px-16 md:py-32 max-w-[1200px] mx-auto transition-all duration-1000 ease-out transform ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-24'
      } motion-reduce:transition-none motion-reduce:transform-none`}
    >
      {/* Section Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-12 gap-4">
        <div className="space-y-2">
          <p className="font-space text-brand-teal text-xs tracking-[0.25em] uppercase">
            {islandsConfig.eyebrow}
          </p>
          <h3 className="font-bebas text-4xl md:text-6xl tracking-wide leading-none">
            ACHIEVEMENT <span className="text-brand-teal">ISLANDS</span>
          </h3>
          <p className="font-space text-xs md:text-sm text-brand-gray tracking-wide">
            {islandsConfig.subtitle}
          </p>
        </div>

        <div className="font-space text-[10px] tracking-[0.2em] uppercase text-brand-gray/60 flex items-center gap-3">
        
          {syncState === 'synced' &&
            (liveStats?.leetcode ||
              liveStats?.codeforces ||
              liveStats?.cses ||
              liveStats?.aiml) && (
              <span className="text-[#7D9F8D]">
                · LIVE:{' '}
                {[
                  liveStats?.leetcode ? 'LC' : null,
                  liveStats?.codeforces ? 'CF' : null,
                  liveStats?.cses ? 'CSES' : null,
                  liveStats?.aiml ? 'AI/ML' : null,
                ]
                  .filter(Boolean)
                  .join(' + ')}
              </span>
            )}
        </div>
      </div>

      {/* 1 & 2. Interactive Archipelago + Island Labels & Status Indicators */}
      <div className="space-y-8">
        <ArchipelagoMap
          islands={islands}
          selectedId={selectedId}
          onSelectIsland={handleSelectIsland}
          buttonRefs={islandButtonRefs}
        />

        {/* 3. Selected Island Detail Panel */}
        {selectedIsland && (
          <IslandDetailPanel
            island={selectedIsland}
            liveStats={liveStats}
            onClose={handleClosePanel}
            onPrev={() => handleStepIsland(-1)}
            onNext={() => handleStepIsland(1)}
            closeButtonRef={closeButtonRef}
            panelRef={panelRef}
          />
        )}
      </div>
    </section>
  );
};

export default AchievementIslands;
