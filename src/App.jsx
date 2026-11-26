import { useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Projects from './components/Projects';
import Experience from './components/Experience';
import About from './components/About';
import Pwd from './components/Pwd';
import AchievementIslands from './components/AchievementIslands';
import Contact from './components/Contact';
import islandsConfig from './data/islands.json';
import { fetchLiveCpStats } from './utils/cpStatsSync';

const App = () => {
  const [liveStats, setLiveStats] = useState(null);
  const [syncState, setSyncState] = useState('syncing');

  useEffect(() => {
    const controller = new AbortController();
    fetchLiveCpStats(islandsConfig.liveSync, controller.signal)
      .then((data) => {
        if (controller.signal.aborted) return;
        if (data) {
          setLiveStats(data);
          setSyncState('synced');
        } else {
          setSyncState('offline');
        }
      })
      .catch((err) => {
        if (err?.name === 'AbortError') return;
        setSyncState('offline');
      });

    return () => controller.abort();
  }, []);

  return (
    <div className="relative w-full min-h-screen bg-[#0a0a0a] text-white font-inter selection:bg-brand-teal/30">
      <Navbar />
      <Hero />
      <Projects />
      <Experience />
      <About />
      <Pwd liveStats={liveStats} />
      <AchievementIslands liveStats={liveStats} syncState={syncState} />
      <Contact />
    </div>
  );
};

export default App;
