import React, { useEffect, useRef, useState } from "react";
import { createGame, step, jump, nextLevel, restartLevel } from "./game.js";
import { draw, hero } from "./scenery.js";
import { LEVELS } from "./levels.js";
const worlds = LEVELS.map((level) => [level.name, level.hint]);
function Character() {
  const ref = useRef();
  useEffect(() => {
    hero(ref.current.getContext("2d"), 0, 0, 1.5);
  }, []);
  return <canvas ref={ref} width="60" height="60" aria-hidden="true" />;
}
export default function App() {
  const canvas = useRef(),
    game = useRef(createGame()),
    keys = useRef({}),
    audio = useRef(),
    soundRef = useRef(true);
  const [hud, setHud] = useState({ ...game.current }),
    [world, setWorld] = useState(1),
    [sound, setSound] = useState(true),
    [help, setHelp] = useState(false);
  function beep(freq = 550) {
    if (!soundRef.current) return;
    try {
      audio.current ??= new (window.AudioContext ||
        window.webkitAudioContext)();
      audio.current.resume();
      const o = audio.current.createOscillator(),
        v = audio.current.createGain();
      o.type = "square";
      o.frequency.value = freq;
      v.gain.setValueAtTime(0.035, audio.current.currentTime);
      v.gain.exponentialRampToValueAtTime(
        0.001,
        audio.current.currentTime + 0.13,
      );
      o.connect(v);
      v.connect(audio.current.destination);
      o.start();
      o.stop(audio.current.currentTime + 0.14);
    } catch {}
  }
  function doJump() {
    if (jump(game.current)) beep(660);
  }
  function start() {
    game.current = restartLevel(game.current);
    keys.current = {};
    setHud({ ...game.current });
    canvas.current.focus();
    beep();
  }
  function advance() {
    const next = nextLevel(game.current);
    if (!next) return;
    game.current = next;
    setWorld(next.world);
    keys.current = {};
    setHud({ ...next });
    canvas.current.focus();
    beep(780);
  }
  function playAgain() {
    game.current = createGame(1);
    setWorld(1);
    start();
  }
  function pause() {
    const g = game.current;
    if (g.status === "playing") g.status = "paused";
    else if (g.status === "paused") g.status = "playing";
    keys.current = {};
    setHud({ ...g });
    if (g.status === "playing") canvas.current.focus();
  }
  useEffect(() => {
    let frame,
      last = 0,
      tick = 0;
    const loop = (t) => {
      const g = game.current,
        coins = g.coins;
      g.viewport =
        (canvas.current.parentElement.clientWidth /
          canvas.current.clientWidth) *
        1000;
      step(g, keys.current, (t - last) / 1000 || 0);
      last = t;
      if (g.coins > coins) beep(900);
      draw(canvas.current.getContext("2d"), g, t / 1000);
      if (t - tick > 90) {
        setHud({ ...g });
        tick = t;
      }
      frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);
    const down = (e) => {
      if (e.target.closest("button,dialog")) return;
      if (
        [
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          " ",
          "a",
          "d",
          "w",
          "A",
          "D",
          "W",
        ].includes(e.key)
      ) {
        e.preventDefault();
        if (["ArrowLeft", "a", "A"].includes(e.key)) keys.current.left = true;
        if (["ArrowRight", "d", "D"].includes(e.key)) keys.current.right = true;
        if (["ArrowUp", " ", "w", "W"].includes(e.key) && !e.repeat) doJump();
      }
      if ((e.key === "p" || e.key === "Escape") && !e.repeat) pause();
    };
    const up = (e) => {
      if (["ArrowLeft", "a", "A"].includes(e.key)) keys.current.left = false;
      if (["ArrowRight", "d", "D"].includes(e.key)) keys.current.right = false;
    };
    const blur = () => {
      keys.current = {};
      if (game.current.status === "playing") {
        game.current.status = "paused";
        setHud({ ...game.current });
      }
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", blur);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", blur);
    };
  }, []);
  function selectWorld(n) {
    setWorld(n);
    game.current = createGame(n);
    setHud({ ...game.current });
    keys.current = {};
  }
  return (
    <div className="site">
      <header>
        <a className="brand" href="#" aria-label="Mario World home">
          <span className="brand-mark">M</span>
          <span>
            MARIO<span className="brand-light">WORLD</span>
            <sup>™</sup>
          </span>
        </a>
        <nav>
          <span className="nav-active">Let’s play</span>
          <button
            onClick={() => {
              if (game.current.status === "playing") pause();
              setHelp(true);
            }}
          >
            How to play <span>↗</span>
          </button>
        </nav>
        <button
          className="sound-button"
          onClick={() => {
            soundRef.current = !sound;
            setSound(!sound);
          }}
          aria-label={sound ? "Mute sound" : "Enable sound"}
        >
          <span>{sound ? "◖))" : "◖×"}</span> Sound {sound ? "on" : "off"}
        </button>
      </header>
      <main>
        <section className="intro">
          <div>
            <div className="eyebrow">
              <span /> THE GOOD OLD DAYS, ONE JUMP AWAY
            </div>
            <h1>
              Small hero.
              <br className="mobile-break" /> <em>Big adventure.</em>
            </h1>
            <p>
              A few coins. A brave little plumber. A whole world to explore.
            </p>
          </div>
          <div className="hero-stamp">
            <Character />
            <span>
              IT’S-A ME,
              <br />
              <b>YOUR NEXT ADVENTURE!</b>
            </span>
            <i>✦</i>
          </div>
        </section>
        <section className="game-card" aria-label="Platform game">
          <div className="game-top">
            <div className="world-label">
              <span className="tiny-flower">✿</span>
              <div>
                <span className="micro">MUSHROOM KINGDOM</span>
                <strong>
                  World 1-{world} <span>·</span> {worlds[world - 1][0]}
                </strong>
              </div>
            </div>
            <div className="stats">
              <div>
                <span className="micro">SCORE</span>
                <strong>{String(hud.score).padStart(6, "0")}</strong>
              </div>
              <div>
                <span className="micro">COINS</span>
                <strong>
                  <i className="coin-icon" />{" "}
                  {String(hud.coins).padStart(2, "0")}
                </strong>
              </div>
              <div>
                <span className="micro">LIVES</span>
                <strong className="hearts" aria-label={`${hud.lives} lives`}>
                  {"♥".repeat(hud.lives)}
                  <span>{"♥".repeat(3 - hud.lives)}</span>
                </strong>
              </div>
              <div>
                <span className="micro">TIME</span>
                <strong>{hud.time}</strong>
              </div>
            </div>
            <button
              className="pause"
              onClick={pause}
              disabled={!["playing", "paused"].includes(hud.status)}
              aria-label={
                hud.status === "paused" ? "Resume game" : "Pause game"
              }
            >
              {hud.status === "paused" ? "▶" : "Ⅱ"}
            </button>
          </div>
          <div className="game-stage">
            <canvas
              ref={canvas}
              width="1000"
              height="450"
              tabIndex="0"
              aria-label="Mario platform game. Arrow keys to move, space to jump. Reach the red flag."
            />
            {hud.status !== "playing" && (
              <div
                className={
                  "game-overlay " + (hud.status === "ready" ? "ready" : "")
                }
              >
                <div className="overlay-content">
                  <span className="overlay-kicker">
                    {hud.status === "ready"
                      ? "A LITTLE ADVENTURE AWAITS"
                      : hud.status === "paused"
                        ? "TAKE A BREATHER"
                        : hud.status === "won"
                          ? "YOU DID IT!"
                          : "EVERY HERO TRIES AGAIN"}
                  </span>
                  <h2>
                    {hud.status === "ready"
                      ? "Let’s-a go!"
                      : hud.status === "paused"
                        ? "On a little break."
                        : hud.status === "won"
                          ? world === LEVELS.length
                            ? "Adventure complete!"
                            : "Level complete!"
                          : "One more adventure?"}
                  </h2>
                  <p>
                    {hud.status === "ready"
                      ? LEVELS[world - 1].hint
                      : hud.status === "paused"
                        ? "Your adventure will be right here."
                        : `You collected ${hud.coins} coins and scored ${hud.score.toLocaleString()} points.`}
                  </p>
                  <button
                    className="primary"
                    onClick={
                      hud.status === "paused"
                        ? pause
                        : hud.status === "won"
                          ? world < LEVELS.length
                            ? advance
                            : playAgain
                          : start
                    }
                  >
                    <span>▶</span>{" "}
                    {hud.status === "ready"
                      ? "Start adventure"
                      : hud.status === "paused"
                        ? "Keep going"
                        : hud.status === "won"
                          ? world < LEVELS.length
                            ? `Next level · ${LEVELS[world].name}`
                            : "Play from the beginning"
                          : "Try this level again"}{" "}
                    <span>→</span>
                  </button>
                  {hud.status === "won" && world < LEVELS.length && (
                    <small>Score & coins carry over · +1 heart (up to 3)</small>
                  )}
                  {hud.status === "ready" && (
                    <small>No downloads. Just a little joy.</small>
                  )}
                </div>
              </div>
            )}
            <span className="level-tag">
              WORLD 1-{world} · {LEVELS[world - 1].name.toUpperCase()}
            </span>
          </div>
          <div className="game-bottom">
            <span>
              <span className="green-dot" />{" "}
              {hud.status === "playing"
                ? "Adventure in progress"
                : hud.status === "paused"
                  ? "Adventure paused"
                  : "Made for your inner kid"}
            </span>
            <span>
              Grab coins. Dodge trouble. Find the flag.{" "}
              <span className="flag">⚑</span>
            </span>
            <button onClick={start} aria-label="Restart level">
              ↻ <span>Restart</span>
            </button>
          </div>
          <div className="touch-controls">
            <div>
              {["left", "right"].map((dir, i) => (
                <button
                  key={dir}
                  aria-label={`Move ${dir}`}
                  onPointerDown={(e) => {
                    e.preventDefault();
                    e.currentTarget.setPointerCapture(e.pointerId);
                    keys.current[dir] = true;
                  }}
                  onPointerUp={() => (keys.current[dir] = false)}
                  onPointerCancel={() => (keys.current[dir] = false)}
                >
                  {i ? "→" : "←"}
                </button>
              ))}
            </div>
            <button
              onPointerDown={(e) => {
                e.preventDefault();
                doJump();
              }}
            >
              Jump ↑
            </button>
          </div>
        </section>
        <section className="journey" aria-label="Adventure progress">
          <div className="journey-heading">
            <span>YOUR ADVENTURE</span>
            <strong>
              {hud.completed.length} / {LEVELS.length} worlds cleared
            </strong>
          </div>
          <div className="journey-steps">
            {LEVELS.map((level, i) => (
              <div
                key={level.name}
                className={`journey-step ${world === i + 1 ? "current" : ""} ${hud.completed.includes(i + 1) ? "complete" : ""}`}
                aria-current={world === i + 1 ? "step" : undefined}
              >
                <span>{hud.completed.includes(i + 1) ? "✓" : `0${i + 1}`}</span>
                <div>
                  <b>{level.name}</b>
                  <small>
                    {hud.completed.includes(i + 1)
                      ? "Flag reached"
                      : i === 0
                        ? "The first leap"
                        : i === 1
                          ? "Into the canopy"
                          : "The final climb"}
                  </small>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="below">
          <div className="world-select">
            <div className="section-heading">
              <h3>Pick your adventure</h3>
              <span>Different routes. Bigger challenges.</span>
            </div>
            <div className="worlds">
              {worlds.map((w, i) => (
                <button
                  className={`world ${world === i + 1 ? "selected" : ""}`}
                  key={w[0]}
                  onClick={() => selectWorld(i + 1)}
                  aria-pressed={world === i + 1}
                >
                  <span className={`world-art art-${i}`}>
                    <span className="sun" />
                    <span className="mountain" />
                    <span className="mini-pipe" />
                  </span>
                  <span>
                    <small>WORLD 1-{i + 1}</small>
                    <b>{w[0]}</b>
                  </span>
                  <span className="world-check">
                    {world === i + 1 ? "✓" : "→"}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="quick-controls">
            <div className="section-heading">
              <h3>Easy to play. Hard to leave.</h3>
            </div>
            <div className="control-row">
              <span>
                <kbd>←</kbd>
                <kbd>→</kbd>
                <small>Move</small>
              </span>
              <span>
                <kbd className="space">space</kbd>
                <small>Jump</small>
              </span>
              <span>
                <kbd>P</kbd>
                <small>Pause</small>
              </span>
            </div>
          </div>
        </section>
        <div className="tip">
          <span>✦</span>
          <p>
            A little tip: jump on the little brown guys. They’re not as friendly
            as they look.
          </p>
        </div>
      </main>
      <footer>
        <span className="footer-brand">
          M<span> A classic kind of happy.</span>
        </span>
        <span>
          A fan-made tribute. Built for the fun of it.{" "}
          <span className="red">♥</span>
        </span>
        <span>GO ON, TAKE A PLAY BREAK.</span>
      </footer>
      {help && (
        <div className="modal-backdrop" onClick={() => setHelp(false)}>
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="help-title"
            className="help"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="close"
              onClick={() => setHelp(false)}
              aria-label="Close instructions"
              autoFocus
            >
              ×
            </button>
            <span className="eyebrow">YOUR POCKET FIELD GUIDE</span>
            <h2 id="help-title">
              A few small steps.
              <br />
              One big adventure.
            </h2>
            <p>
              Use <b>← →</b> or <b>A / D</b> to move. Press{" "}
              <b>Space, ↑, or W</b> to jump. On a phone, use the buttons below
              the game.
            </p>
            <p>
              Collect golden coins for 100 points. Land on enemies for 200
              points, but avoid touching their sides! Start with 3 lives. Beat
              each world’s timer to reach the red flag. Clear all 3 worlds to
              finish the adventure.
            </p>
            <p>
              Press <b>P</b> or <b>Escape</b> to pause. Finish a world to
              continue with your score, coins, and one restored heart. Restart
              retries the current level from its starting score and lives.
              Selecting a world starts a fresh adventure.
            </p>
            <button
              className="primary"
              onClick={() => {
                setHelp(false);
                canvas.current.focus();
              }}
            >
              Got it. Let’s play! →
            </button>
          </section>
        </div>
      )}
    </div>
  );
}
