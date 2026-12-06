import { useRef } from 'react';
import { useQuitController } from '../controllers/useQuitController.js';
import { useClock } from '../controllers/useClock.js';
import { useGameController } from '../controllers/useGameController.js';
import { useSoundController } from '../controllers/useSoundController.js';
import { useInstallController } from '../controllers/useInstallController.js';
import { computeStats } from '../models/stats.js';
import Hero from './components/Hero.jsx';
import DosesSection from './components/DosesSection.jsx';
import GainsSection from './components/GainsSection.jsx';
import Timeline from './components/Timeline.jsx';
import CravingHistory from './components/CravingHistory.jsx';
import SettingsForm from './components/SettingsForm.jsx';
import RelapseBox from './components/RelapseBox.jsx';
import RecordsSection from './components/RecordsSection.jsx';
import Footer from './components/Footer.jsx';
import SoundButton from './components/SoundButton.jsx';
import InstallButton from './components/InstallButton.jsx';
import Lamp from './components/Lamp.jsx';
import GameOverlay from './games/GameOverlay.jsx';

const Tiles = () => <div className="tiles" aria-hidden="true" />;

export default function App() {
  const { state, persistent, actions } = useQuitController();
  const games = useGameController(actions.recordCraving);
  const now = useClock(!games.screen); // pausa o relógio da página enquanto um jogo está aberto
  const sound = useSoundController();
  const installer = useInstallController();
  const sceneRef = useRef(null);
  const blockedRef = useRef(false);
  blockedRef.current = !!games.screen;

  if (!state) return <div className="loading">Abrindo o boteco…</div>;
  const stats = computeStats(state, now);

  return (
    <>
      <Lamp sceneRef={sceneRef} blockedRef={blockedRef} />
      <Hero state={state} stats={stats} actions={actions} onSOS={games.open} sceneRef={sceneRef} />
      <Tiles />
      <DosesSection state={state} now={now} actions={actions} />
      <GainsSection stats={stats} />
      <Timeline ms={stats.ms} />
      <section className="band" style={{ paddingTop: 0 }}>
        <div className="wrap two">
          <div><h2>Fissuras vencidas</h2><CravingHistory records={state.records} /></div>
          <div>
            <h2>Seus dados</h2>
            <SettingsForm state={state} onSave={actions.saveSettings} />
            <RelapseBox state={state} onRelapse={actions.relapse} />
          </div>
        </div>
      </section>
      <RecordsSection state={state} persistent={persistent} actions={actions} />
      <Tiles />
      <Footer />
      <InstallButton {...installer} />
      <SoundButton {...sound} onToggle={sound.toggle} />
      <GameOverlay games={games} />
    </>
  );
}
