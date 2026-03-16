import { useState } from 'react';
import { HomeScreen } from './screens/HomeScreen';
import { ScriptScreen } from './screens/ScriptScreen';
import { DrawScreen } from './screens/DrawScreen';
import { ImprovementScreen } from './screens/ImprovementScreen';
import { useImprovementNeeded } from './hooks/useImprovementNeeded';
import { getRadicalsByIds } from './data/radicals';
import './index.css';

type Screen = 'home' | 'script' | 'draw' | 'improvement' | 'draw-improvement';

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const improvement = useImprovementNeeded();

  const goHome = () => setScreen('home');

  switch (screen) {
    case 'home':
      return (
        <HomeScreen
          onNavigate={(s) => setScreen(s as Screen)}
          improvementCount={improvement.radicalIds.length}
        />
      );

    case 'script':
      return (
        <ScriptScreen
          onBack={goHome}
          isMarked={improvement.isMarked}
          toggleMarked={improvement.toggleRadical}
        />
      );

    case 'draw':
      return (
        <DrawScreen
          onBack={goHome}
          addImprovement={improvement.addRadical}
          isMarked={improvement.isMarked}
        />
      );

    case 'draw-improvement':
      return (
        <DrawScreen
          onBack={() => setScreen('improvement')}
          addImprovement={improvement.addRadical}
          isMarked={improvement.isMarked}
          customRadicals={getRadicalsByIds(improvement.radicalIds)}
        />
      );

    case 'improvement':
      return (
        <ImprovementScreen
          onBack={goHome}
          radicalIds={improvement.radicalIds}
          removeRadical={improvement.removeRadical}
          clearAll={improvement.clearAll}
          onPracticeDraw={
            improvement.radicalIds.length > 0
              ? () => setScreen('draw-improvement')
              : undefined
          }
        />
      );
  }
}
