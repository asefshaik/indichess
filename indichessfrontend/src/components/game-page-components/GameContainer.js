import React, { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate, useBlocker } from "react-router-dom";
import BoardLayout from "./BoardLayout";
import { Chess } from "chess.js";
import GameOverModal from "./GameOverModal";
import ConfirmationModal from "./ConfirmationModal";

const GameContainer = ({ matchId, stompClient, isConnected, playerColor, initialGameData, isBotMode, isOfflineFriendMode, user, timeLimit }) => {
  const navigate = useNavigate();
  const isLocalMode = isBotMode || isOfflineFriendMode;

  // Main Game State
  const [game, setGame] = useState(new Chess());
  const [fen, setFen] = useState("start");
  const [moveHistory, setMoveHistory] = useState([]);
  const [gameStatus, setGameStatus] = useState("Game started");
  const [opponentMove, setOpponentMove] = useState(null);
  const [isMyTurn, setIsMyTurn] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  // Modal State
  const [activeModal, setActiveModal] = useState(null); // 'resign' | 'draw' | null

  // Timer State (in seconds)
  const [whiteTime, setWhiteTime] = useState(timeLimit === 'stopwatch' ? 0 : (timeLimit || null));
  const [blackTime, setBlackTime] = useState(timeLimit === 'stopwatch' ? 0 : (timeLimit || null));

  // Refs for Stale Closure Fixes
  const gameRef = useRef(new Chess());
  const engine = useRef(null);
  const hasSaved = useRef(false);

  // Initialize game
  const isInitialized = useRef(false);
  useEffect(() => {
    // Only initialize ONCE per matchId/mode
    if (isInitialized.current && isLocalMode) return;

    console.log("🎮 GameContainer: Initializing board state");
    const newGame = new Chess();
    if (initialGameData?.fenCurrent && initialGameData.fenCurrent !== "start") {
      try {
        newGame.load(initialGameData.fenCurrent);
      } catch (e) {
        console.error("Invalid FEN:", initialGameData.fenCurrent);
      }
    }
    setGame(newGame);
    gameRef.current = newGame;
    newGame.isOfflineFriendMode = isOfflineFriendMode;

    setFen(newGame.fen());
    setMoveHistory(newGame.history({ verbose: true }));

    // Initial Turn
    if (isOfflineFriendMode) {
      setIsMyTurn(true);
    } else {
      const isWhiteTurn = newGame.turn() === 'w';
      setIsMyTurn(playerColor === 'white' ? isWhiteTurn : !isWhiteTurn);
    }

    isInitialized.current = true;
  }, [matchId, playerColor, isOfflineFriendMode]); // Removed initialGameData to prevent late user-loads from resetting game

  // Stockfish Engine Setup
  useEffect(() => {
    if (!isBotMode) return;

    const worker = new Worker("/stockfish.js");
    engine.current = worker;

    worker.onmessage = (event) => {
      const message = event.data;
      if (message === "uciok") {
        worker.postMessage("isready");
      } else if (message === "readyok") {
        worker.postMessage("ucinewgame");
      } else if (message.startsWith("bestmove")) {
        const moveStr = message.split(" ")[1];
        if (moveStr && moveStr !== "(none)") {
          // Add delay for realism (1.5 seconds)
          setTimeout(() => handleBotMove(moveStr), 1500);
        }
      }
    };

    worker.postMessage("uci");

    return () => {
      worker.terminate();
    };
  }, [isBotMode]);

  // Timer Effect
  useEffect(() => {
    if (!timeLimit || isGameOver) return;

    const timer = setInterval(() => {
      const turn = gameRef.current.turn();
      if (turn === 'w') {
        setWhiteTime(prev => {
          if (timeLimit === 'stopwatch') return prev + 1;
          if (prev <= 0) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      } else {
        setBlackTime(prev => {
          if (timeLimit === 'stopwatch') return prev + 1;
          if (prev <= 0) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLimit, isGameOver]);

  const handleTimeout = () => {
    if (isGameOver) return;
    console.log("⏰ Time up!");
    setIsGameOver(true);
    setGameStatus("Draw by Timeout"); // User specifically requested to say "game is drawn"
  };

  // Handle Bot Trigger
  useEffect(() => {
    if (!isBotMode || isGameOver) return;

    const currentTurn = gameRef.current.turn();
    const isBotTurn = (playerColor === 'white' && currentTurn === 'b') || (playerColor === 'black' && currentTurn === 'w');

    if (isBotTurn) {
      console.log("🤖 Bot turn detected, triggering engine...");
      const delay = 500;
      const botTimer = setTimeout(() => {
        if (engine.current) {
          setGameStatus("Computer is thinking...");
          engine.current.postMessage(`position fen ${gameRef.current.fen()}`);
          engine.current.postMessage("go depth 10");
        }
      }, delay);
      return () => clearTimeout(botTimer);
    }
  }, [fen, isBotMode, isGameOver, playerColor]);

  // Navigation Protection
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (!isGameOver && isLocalMode) {
        const message = "A game is currently in progress. Are you sure you want to leave?";
        e.returnValue = message;
        return message;
      }
    };

    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isGameOver, isLocalMode]);

  // Internal Navigation Blocker
  useBlocker(
    ({ currentLocation, nextLocation }) => {
      // Block if game is in progress and the path is changing
      if (!isGameOver && isLocalMode && currentLocation.pathname !== nextLocation.pathname) {
        const confirmed = window.confirm("A game is currently in progress. Are you sure you want to leave?");
        if (!confirmed) return true; // Stay on the current page
      }
      return false; // Allow navigation
    }
  );

  const handleBotMove = (moveSanOrLan) => {
    const from = moveSanOrLan.substring(0, 2);
    const to = moveSanOrLan.substring(2, 4);
    const promotion = moveSanOrLan.length > 4 ? moveSanOrLan.substring(4, 5) : undefined;

    console.log(`🤖 Bot Move: ${from} to ${to}${promotion ? ' (promoted to ' + promotion + ')' : ''}`);
    safeMakeMove({ from, to, promotion: promotion || 'q' });
  };

  const safeMakeMove = useCallback((move) => {
    try {
      const currentGame = gameRef.current;
      // CRITICAL: Mutate master ref to preserve history
      const result = currentGame.move(move);

      if (result) {
        // Update Ref & State
        const gameStateForUI = new Chess(currentGame.fen());
        setGame(gameStateForUI);
        setFen(currentGame.fen());
        setMoveHistory(currentGame.history({ verbose: true }));

        // Game Over & Status Logic
        if (currentGame.isGameOver()) {
          setIsGameOver(true);
          if (currentGame.isCheckmate()) setGameStatus("Checkmate! " + (currentGame.turn() === 'w' ? "Black" : "White") + " wins.");
          else if (currentGame.isDraw()) setGameStatus("Draw!");
          else if (currentGame.isStalemate()) setGameStatus("Stalemate!");
          else setGameStatus("Game Over");
          setIsMyTurn(false);
        } else {
          // Check Alert
          if (currentGame.inCheck()) {
            setGameStatus("Check!");
          } else {
            const isWhiteTurn = currentGame.turn() === 'w';
            if (isOfflineFriendMode) {
              setGameStatus(`${isWhiteTurn ? "White" : "Black"}'s turn`);
            } else {
              const nextIsMyTurn = playerColor === 'white' ? isWhiteTurn : !isWhiteTurn;
              setGameStatus(nextIsMyTurn ? "Your turn!" : (isBotMode ? "Stockfish is thinking..." : "Opponent is thinking..."));
            }
          }

          // Switch Turn
          const isWhiteTurn = currentGame.turn() === 'w';
          if (isOfflineFriendMode) {
            setIsMyTurn(true); // Always allow clicks in offline mode
          } else {
            const nextIsMyTurn = playerColor === 'white' ? isWhiteTurn : !isWhiteTurn;
            setIsMyTurn(nextIsMyTurn);
          }
        }
        return result;
      }
    } catch (e) {
      console.error("Move error:", e);
      return null;
    }
  }, [playerColor]);

  // Click-based move handler
  const onMove = (sourceSquare, targetSquare, promotionPiece) => {
    // In offline mode, both players click on the same board
    if (isGameOver) return false;
    if (!isOfflineFriendMode && !isMyTurn) return false;

    console.log(`${isOfflineFriendMode ? '👥 Offline' : '👤 Player'} Move: ${sourceSquare} to ${targetSquare}`);
    const move = safeMakeMove({
      from: sourceSquare,
      to: targetSquare,
      promotion: promotionPiece || "q"
    });

    if (move && !isBotMode && !isOfflineFriendMode) {
      // Online logic
      if (stompClient && isConnected) {
        const moveData = {
          fromRow: 8 - parseInt(sourceSquare[1]),
          fromCol: sourceSquare.charCodeAt(0) - 'a'.charCodeAt(0),
          toRow: 8 - parseInt(targetSquare[1]),
          toCol: targetSquare.charCodeAt(0) - 'a'.charCodeAt(0),
          piece: move.piece,
          fenAfter: gameRef.current.fen(),
          moveNotation: move.san
        };
        stompClient.publish({
          destination: `/app/game/${matchId}/move`,
          body: JSON.stringify({
            ...moveData,
            playerColor: playerColor,
            matchId: matchId
          })
        });
      }
    }
    return move !== null;
  };

  // Resign & Draw Handlers
  const handleResign = () => {
    // Force loss
    setIsGameOver(true);
    setGameStatus("Game Over - You Resigned");
    setActiveModal(null);
  };

  const handleDrawResponse = () => {
    if (isOfflineFriendMode) {
      // For offline, just accept the draw if offered
      setIsGameOver(true);
      setGameStatus("Game Over - Draw Accepted");
    } else {
      // Bot Logic: Declined
      alert("Stockfish declined the draw.");
    }
    setActiveModal(null);
  };

  // Handle Game Over persistence
  useEffect(() => {
    if ((isBotMode || isOfflineFriendMode) && isGameOver && !hasSaved.current) {
      hasSaved.current = true;

      const currentGame = gameRef.current;
      let winnerName = null;

      if (currentGame.isCheckmate()) {
        const checkmatedColor = currentGame.turn(); // 'w' or 'b'
        const winningColor = checkmatedColor === 'w' ? 'black' : 'white';

        if (isOfflineFriendMode) {
          // For offline, player1 is whoever started as the color in URL, player2 is opponent name
          const p1Name = (initialGameData.player1.username !== "Computer (Stockfish)" &&
            initialGameData.player1.username !== (initialGameData.opponent || "Friend"))
            ? initialGameData.player1.username
            : initialGameData.player2.username;

          const p2Name = initialGameData.opponent || (initialGameData.player2.username === p1Name ? initialGameData.player1.username : initialGameData.player2.username);

          // Simpler logic: if winning color matches playerColor (URL starting color), it's P1
          winnerName = (winningColor === playerColor) ? p1Name : p2Name;
        } else {
          // Bot Mode
          if (winningColor === playerColor) {
            winnerName = (initialGameData.player1 && initialGameData.player1.username !== "Computer (Stockfish)")
              ? initialGameData.player1.username
              : initialGameData.player2.username;
          } else {
            winnerName = "Computer";
          }
        }
      } else if (gameStatus.toLowerCase().includes("resign")) {
        // Resignation logic
        if (isOfflineFriendMode) {
          // In offline, we need to know WHO resigned. For now assuming Player 1
          winnerName = "Room for improvement";
        } else {
          winnerName = "Computer";
        }
      }

      const resultData = {
        status: gameStatus,
        playerColor: playerColor,
        fen: currentGame.fen(),
        winner: winnerName,
        opponentName: isOfflineFriendMode ? (initialGameData.player1.username === user?.username ? initialGameData.player2.username : initialGameData.player1.username) : "Computer",
        gameType: isOfflineFriendMode ? "OFFLINE FRIEND" : "BOT"
      };

      console.log(`Saving match result (Type: ${resultData.gameType}, Opponent: ${resultData.opponentName}):`, resultData);

      fetch("http://localhost:8081/game/bot/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resultData),
        credentials: "include"
      })
        .then(res => res.json())
        .then(data => console.log("Game result saved successfully. Match ID:", data.matchId))
        .catch(err => {
          console.error("Error saving game result:", err);
          hasSaved.current = false;
        });
    }
  }, [isGameOver, isBotMode, isOfflineFriendMode, gameStatus, playerColor, initialGameData, user]);

  const getBoard = () => {
    const rawBoard = game.board();
    return rawBoard.map(row => row.map(sq => {
      if (!sq) return "";
      return sq.color === 'w' ? sq.type.toUpperCase() : sq.type;
    }));
  };

  return (
    <div className="game-page-layout">
      <div className="game-main-area">
        <BoardLayout
          board={getBoard()}
          onPieceDrop={onMove}
          isMyTurn={isMyTurn}
          playerColor={playerColor}
          lastMove={moveHistory[moveHistory.length - 1]}
          game={game}
          // Legacy
          addMove={() => { }}
          sendMove={() => { }}
          opponentMove={opponentMove}
          isConnected={isConnected}
          gameData={initialGameData}
          isBotMode={isBotMode}
          isOfflineFriendMode={isOfflineFriendMode}
          whiteTime={whiteTime}
          blackTime={blackTime}
        />

        <div className="game-controls-bar">
          <button className="btn-game-control" onClick={() => setActiveModal('draw')}>Offer Draw</button>
          <button className="btn-game-control danger" onClick={() => setActiveModal('resign')}>Resign</button>
        </div>
      </div>

      <div className="game-side-panel">
        <div className="game-status-card">
          <div className="game-status-header">
            <h3>Game Details</h3>
            <div className={`status-badge ${isMyTurn ? 'active' : (gameStatus === 'Check!' ? 'danger' : '')}`}>
              {gameStatus}
            </div>
          </div>
          <div className="game-info-row">
            <span>Opponent</span>
            <span className="game-info-value">{isBotMode ? "Stockfish 17 (Lite)" : "Human"}</span>
          </div>
          <div className="game-info-row">
            <span>Playing as</span>
            <span className="game-info-value">{playerColor}</span>
          </div>
        </div>

        <div className="moves-container-card">
          <div className="moves-header">
            <h4>Move History</h4>
          </div>
          <div className="moves-list">
            {(() => {
              const moves = [];
              for (let i = 0; i < moveHistory.length; i += 2) {
                moves.push(
                  <div key={i} className="move-pair">
                    <span className="move-number">{(i / 2) + 1}.</span>
                    <div className="move-white">{moveHistory[i].san}</div>
                    {moveHistory[i + 1] && <div className="move-black">{moveHistory[i + 1].san}</div>}
                  </div>
                );
              }
              if (moves.length === 0) return <div className="no-moves">Game has not started</div>;
              return moves;
            })()}
          </div>
        </div>
      </div>

      {/* Modals */}
      {isGameOver && (
        <GameOverModal
          status={gameStatus}
          onRestart={() => window.location.reload()}
          onHome={() => navigate('/home')}
        />
      )}

      {activeModal === 'resign' && (
        <ConfirmationModal
          title="Resign Game?"
          message="Are you sure you want to resign? You will lose this game."
          confirmText="Yes, Resign"
          onConfirm={handleResign}
          onCancel={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'draw' && (
        <ConfirmationModal
          title="Offer Draw?"
          message="Do you want to offer a draw to your opponent?"
          confirmText="Offer Draw"
          cancelText="Back"
          onConfirm={handleDrawResponse}
          onCancel={() => setActiveModal(null)}
        />
      )}
    </div>
  );
};

export default GameContainer;