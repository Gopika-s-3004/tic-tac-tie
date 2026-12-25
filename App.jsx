import { useEffect, useMemo, useState } from 'react';
import './styles.css';

const WIN_LINES = [
  { line: [0, 1, 2], coords: [50, 16.66, 50, 83.33] },
  { line: [3, 4, 5], coords: [50, 50, 50, 50] },
  { line: [6, 7, 8], coords: [83.33, 16.66, 83.33, 83.33] },
  { line: [0, 3, 6], coords: [16.66, 50, 83.33, 50] },
  { line: [1, 4, 7], coords: [50, 50, 50, 50] },
  { line: [2, 5, 8], coords: [83.33, 50, 83.33, 50] },
  { line: [0, 4, 8], coords: [16.66, 16.66, 83.33, 83.33] },
  { line: [2, 4, 6], coords: [16.66, 83.33, 83.33, 16.66] },
];

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function evaluateBoard(board) {
  for (const [a, b, c] of LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line: [a, b, c], isDraw: false };
    }
  }
  if (board.every(Boolean)) {
    return { winner: null, line: null, isDraw: true };
  }
  return { winner: null, line: null, isDraw: false };
}

function chooseBotMove(board) {
  const empty = board
    .map((val, idx) => (val === null ? idx : null))
    .filter((idx) => idx !== null);
  if (empty.length === 0) return null;

  // Win if possible
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'O';
    if (evaluateBoard(copy).winner === 'O') return idx;
  }
  // Block X if needed
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'X';
    if (evaluateBoard(copy).winner === 'X') return idx;
  }
  // Prefer center, then corners, then edges
  if (board[4] === null) return 4;
  const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
  if (corners.length) return corners[Math.floor(Math.random() * corners.length)];
  return empty[Math.floor(Math.random() * empty.length)];
}

export default function App() {
  const [mode, setMode] = useState('pvp'); // 'pvp' | 'bot'
  const [board, setBoard] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useState({ X: 0, O: 0, draws: 0 });
  const [scoredRound, setScoredRound] = useState(false);

  const outcome = useMemo(() => evaluateBoard(board), [board]);
  const currentPlayer = xIsNext ? 'X' : 'O';

  useEffect(() => {
    if (scoredRound) return;
    if (outcome.winner) {
      setScores((prev) => ({
        ...prev,
        [outcome.winner]: prev[outcome.winner] + 1,
      }));
      setScoredRound(true);
    } else if (outcome.isDraw) {
      setScores((prev) => ({ ...prev, draws: prev.draws + 1 }));
      setScoredRound(true);
    }
  }, [outcome, scoredRound]);

  useEffect(() => {
    if (mode !== 'bot' || xIsNext || outcome.winner || outcome.isDraw) return;
    const timer = setTimeout(() => {
      const botIdx = chooseBotMove(board);
      if (botIdx === null) return;
      setBoard((prev) => {
        if (prev[botIdx]) return prev;
        const next = [...prev];
        next[botIdx] = 'O';
        return next;
      });
      setXIsNext(true);
    }, 350);
    return () => clearTimeout(timer);
  }, [mode, xIsNext, board, outcome]);

  function handleSquareClick(index) {
    if (board[index] || outcome.winner || outcome.isDraw) return;
    if (mode === 'bot' && !xIsNext) return;

    const next = [...board];
    next[index] = currentPlayer;
    setBoard(next);
    setXIsNext(!xIsNext);
  }

  function restartRound() {
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setScoredRound(false);
  }

  function resetMatch(nextMode = mode) {
    setMode(nextMode);
    setBoard(Array(9).fill(null));
    setXIsNext(true);
    setScoredRound(false);
    setScores({ X: 0, O: 0, draws: 0 });
  }

  const statusText = outcome.winner
    ? `Player ${outcome.winner} Wins!`
    : outcome.isDraw
      ? "It's a Draw!"
      : mode === 'bot' && !xIsNext
        ? "Bot's Turn (O)"
        : `Player ${currentPlayer}'s Turn`;

  const winningCoords = useMemo(() => {
    if (!outcome.line) return null;
    const map = {
      '0,1,2': [16.66, 16.66, 83.33, 16.66],
      '3,4,5': [16.66, 50, 83.33, 50],
      '6,7,8': [16.66, 83.33, 83.33, 83.33],
      '0,3,6': [16.66, 16.66, 16.66, 83.33],
      '1,4,7': [50, 16.66, 50, 83.33],
      '2,5,8': [83.33, 16.66, 83.33, 83.33],
      '0,4,8': [16.66, 16.66, 83.33, 83.33],
      '2,4,6': [83.33, 16.66, 16.66, 83.33],
    };
    return map[outcome.line.join(',')];
  }, [outcome.line]);

  return (
    <main className="shell">
      <header className="header">
        <h1>Tic-Tac-Toe</h1>
        <p>{mode === 'pvp' ? 'Two-player local match' : 'Play against Bot (O)'}</p>
      </header>

      <div className="mode-switch" role="tablist" aria-label="Game mode">
        <button
          type="button"
          className={mode === 'pvp' ? 'active' : ''}
          onClick={() => resetMatch('pvp')}
        >
          2 Players
        </button>
        <button
          type="button"
          className={mode === 'bot' ? 'active' : ''}
          onClick={() => resetMatch('bot')}
        >
          vs Bot
        </button>
      </div>

      <section className="scoreboard" aria-label="Scoreboard">
        <div className="score-box x-box">
          <span className="label">● Player X</span>
          <strong>{scores.X}</strong>
        </div>
        <div className="score-box">
          <span className="label">Draws</span>
          <strong>{scores.draws}</strong>
        </div>
        <div className="score-box o-box">
          <span className="label">● Player O</span>
          <strong>{scores.O}</strong>
        </div>
      </section>

      <div
        className={`status-banner ${outcome.winner ? `win-${outcome.winner.toLowerCase()}` : `turn-${currentPlayer.toLowerCase()}`}`}
        role="status"
        aria-live="polite"
      >
        {statusText}
      </div>

      <section className="board-wrap" aria-label="Tic-Tac-Toe board">
        <div className="board">
          {board.map((cell, idx) => {
            const isWinningCell = outcome.line?.includes(idx);
            return (
              <button
                key={idx}
                type="button"
                className={`cell ${cell ? `cell-${cell.toLowerCase()}` : ''} ${isWinningCell ? 'win-cell' : ''}`}
                onClick={() => handleSquareClick(idx)}
                disabled={Boolean(cell) || Boolean(outcome.winner) || outcome.isDraw}
                aria-label={`Row ${Math.floor(idx / 3) + 1} Column ${(idx % 3) + 1}, ${cell || 'empty'}`}
              >
                {cell}
              </button>
            );
          })}
        </div>

        {winningCoords && (
          <svg className="strike-overlay" viewBox="0 0 100 100" aria-hidden="true">
            <line
              x1={winningCoords[0]}
              y1={winningCoords[1]}
              x2={winningCoords[2]}
              y2={winningCoords[3]}
              stroke={outcome.winner === 'X' ? '#38bdf8' : '#fb7185'}
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          </svg>
        )}
      </section>

      <footer className="controls">
        <button type="button" className="btn primary" onClick={restartRound}>
          Restart Game
        </button>
        <button type="button" className="btn secondary" onClick={() => resetMatch(mode)}>
          New Game
        </button>
      </footer>
    </main>
  );
}
