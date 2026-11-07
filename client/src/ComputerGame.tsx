
import React, { useEffect, useState } from "react";
import GBoard, { GameState } from "./GBoard";
import Result from "./Result";

type Props = {
  onExit: () => void;
};

const INITIAL_STATE: GameState = {
  board: Array(9).fill(0),
  turn: 1,
  finished: false,
  winner: 0,
};

function checkWinner(board: number[]): number {
  const lines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of lines) {
    if (
      board[a] !== 0 &&
      board[a] === board[b] &&
      board[b] === board[c]
    ) {
      return board[a];
    }
  }

  return 0;
}

// Minimax algorithm for computer moves
function minimax(board: number[], player: number): number {
  const winner = checkWinner(board);

  if (winner === 2) return 10;
  if (winner === 1) return -10;

  if (board.every((cell) => cell !== 0)) return 0;

  if (player === 2) {
    let bestScore = -Infinity;

    for (let i = 0; i < 9; i++) {
      if (board[i] === 0) {
        board[i] = 2;
        const score = minimax(board, 1);
        board[i] = 0;
        bestScore = Math.max(bestScore, score);
      }
    }

    return bestScore;
  } else {
    let bestScore = Infinity;

    for (let i = 0; i < 9; i++) {
      if (board[i] === 0) {
        board[i] = 1;
        const score = minimax(board, 2);
        board[i] = 0;
        bestScore = Math.min(bestScore, score);
      }
    }

    return bestScore;
  }
}

function getComputerMove(board: number[]): number {
  let bestScore = -Infinity;
  let bestMove = -1;

  for (let i = 0; i < 9; i++) {
    if (board[i] === 0) {
      const testBoard = [...board];
      testBoard[i] = 2;

      const score = minimax(testBoard, 1);

      if (score > bestScore) {
        bestScore = score;
        bestMove = i;
      }
    }
  }

  return bestMove;
}

export default function ComputerGame({ onExit }: Props) {
  const [game, setGame] = useState<GameState>(INITIAL_STATE);

  // Player makes a move (X)
  function handleMove(index: number) {
    setGame((prev) => {
      if (
        prev.finished ||
        prev.turn !== 1 ||
        prev.board[index] !== 0
      ) {
        return prev;
      }

      const board = [...prev.board];
      board[index] = 1;

      const winner = checkWinner(board);
      const finished =
        winner !== 0 || board.every((cell) => cell !== 0);

      return {
        board,
        turn: 2,
        finished,
        winner,
      };
    });
  }

  // Computer automatically makes a move (O)
  useEffect(() => {
    if (game.finished || game.turn !== 2) return;

    const timeout = setTimeout(() => {
      const move = getComputerMove(game.board);

      if (move === -1) return;

      setGame((prev) => {
        if (prev.finished || prev.turn !== 2) return prev;

        const board = [...prev.board];
        board[move] = 2;

        const winner = checkWinner(board);
        const finished =
          winner !== 0 || board.every((cell) => cell !== 0);

        return {
          board,
          turn: 1,
          finished,
          winner,
        };
      });
    }, 500);

    return () => clearTimeout(timeout);
  }, [game]);

  // Restart game
  function handlePlayAgain() {
    setGame({
      ...INITIAL_STATE,
      board: Array(9).fill(0),
    });
  }

  // Show result screen
  if (game.finished) {
    return (
      <Result
        winnerSymbol={game.winner ?? 0}
        mySymbol={1}
        youName="You"
        opponentName="Computer"
        onPlayAgain={handlePlayAgain}
      />
    );
  }

  return (
    <div>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <h2>Play with Computer</h2>
        <p className="text-muted">
          {game.turn === 1
            ? "Your turn (X)"
            : "Computer is thinking..."}
        </p>
      </div>

      <GBoard
        state={game}
        meSymbol={1}
        canPlay={game.turn === 1 && !game.finished}
        onMove={handleMove}
        onLeave={onExit}
        leaveLabel="Back to Lobby"
      />
    </div>
  );
}
