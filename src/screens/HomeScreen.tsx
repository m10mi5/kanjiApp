import './HomeScreen.css';

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
  improvementCount: number;
}

export function HomeScreen({ onNavigate, improvementCount }: HomeScreenProps) {
  return (
    <div className="home-screen">
      <div className="home-header">
        <h1 className="home-title">漢字</h1>
        <p className="home-subtitle">Kanji Radicals</p>
      </div>

      <div className="home-modes">
        <button
          className="home-mode-btn home-mode-btn--script"
          onClick={() => onNavigate('script')}
        >
          <span className="home-mode-icon">📖</span>
          <span className="home-mode-label">Script</span>
          <span className="home-mode-desc">Flashcard learning</span>
        </button>

        <button
          className="home-mode-btn home-mode-btn--draw"
          onClick={() => onNavigate('draw')}
        >
          <span className="home-mode-icon">✏️</span>
          <span className="home-mode-label">Draw</span>
          <span className="home-mode-desc">Practice writing</span>
        </button>

        <button
          className="home-mode-btn home-mode-btn--improvement"
          onClick={() => onNavigate('improvement')}
        >
          <span className="home-mode-icon">⭐</span>
          <span className="home-mode-label">Improvement Needed</span>
          <span className="home-mode-desc">Review difficult radicals</span>
          {improvementCount > 0 && (
            <span className="home-mode-badge" data-testid="improvement-badge">{improvementCount}</span>
          )}
        </button>
      </div>
    </div>
  );
}
