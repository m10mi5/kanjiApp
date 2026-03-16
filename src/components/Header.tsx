import './Header.css';

interface HeaderProps {
  title: string;
  onBack?: () => void;
  rightAction?: React.ReactNode;
}

export function Header({ title, onBack, rightAction }: HeaderProps) {
  return (
    <header className="header">
      <div className="header-left">
        {onBack && (
          <button className="header-back-btn" onClick={onBack} aria-label="Go back">
            ← Back
          </button>
        )}
      </div>
      <h1 className="header-title">{title}</h1>
      <div className="header-right">{rightAction}</div>
    </header>
  );
}
