import { useEffect, useId, useState, type ReactNode } from "react";
import "../capture-effects.css";
import { captured, legal, type Game } from "../lib/kropki";
import { zoneKey, type Feedback } from "../lib/game-feedback";
export const playerColors = ["", "#255bfa", "#f26367"];
export function GameBoard({
  game,
  locked = false,
  onMove,
  feedback = null,
  target,
  selection,
  previewGame,
  ambience,
  ariaLabel = "Plateau Kropki : sélectionne une intersection pour poser un point",
}: {
  game: Game;
  locked?: boolean;
  onMove: (x: number, y: number) => void;
  feedback?: Feedback | null;
  target?: [number, number];
  selection?: [number, number];
  previewGame?: Game;
  ambience?: ReactNode;
  ariaLabel?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const pointId = useId().replace(/:/g, "");
  const impactCount = (feedback?.captured.length ?? 0) + (feedback?.liberated.length ?? 0);
  const majorCapture = impactCount >= 5;
  const spacing = 32,
    pad = 26,
    vw = (game.w - 1) * spacing + pad * 2,
    vh = (game.h - 1) * spacing + pad * 2,
    last = game.moves.at(-1);
  const firstAvailable = locked ? -1 : game.board.findIndex((_, i) => legal(game, i % game.w, Math.floor(i / game.w)));
  useEffect(() => {
    if (activeCell !== null && (locked || !legal(game, activeCell % game.w, Math.floor(activeCell / game.w)))) {
      setActiveCell(firstAvailable >= 0 ? firstAvailable : null);
    }
  }, [activeCell, firstAvailable, game, locked]);
  return (
    <div className={"board-paper " + (locked ? "board-locked" : "") + (majorCapture ? " capture-impact-board" : "")}>
      {ambience}
      <svg
        className="game-board"
        viewBox={`0 0 ${vw} ${vh}`}
        aria-label={ariaLabel}
        onMouseLeave={() => setHover(null)}
      >
        {Array.from({ length: game.w }, (_, x) => (
          <text
            key={"cx" + x}
            x={pad + x * spacing}
            y={12}
            className="coordinate"
            textAnchor="middle"
          >
            {String.fromCharCode(65 + x)}
          </text>
        ))}
        {Array.from({ length: game.h }, (_, y) => (
          <text
            key={"cy" + y}
            x={9}
            y={pad + y * spacing + 3}
            className="coordinate"
            textAnchor="middle"
          >
            {y + 1}
          </text>
        ))}
        {Array.from({ length: game.w }, (_, x) => (
          <line
            key={"v" + x}
            x1={pad + x * spacing}
            x2={pad + x * spacing}
            y1={pad}
            y2={vh - pad}
            className="grid-line"
          />
        ))}
        {Array.from({ length: game.h }, (_, y) => (
          <line
            key={"h" + y}
            y1={pad + y * spacing}
            y2={pad + y * spacing}
            x1={pad}
            x2={vw - pad}
            className="grid-line"
          />
        ))}
        {game.zones.map((z) => {
          const key = zoneKey(z),
            fresh = feedback?.zones.includes(key);
          return (
            <g key={key} pointerEvents="none" className={fresh ? "new-capture-zone" : ""}>
              {z.cells.map((c, cellIndex) => {
                const rw = game.w * 2 + 3;
                return (
                  <rect
                    key={c}
                    x={pad + (((c % rw) - 2) * spacing) / 2 - spacing / 4}
                    y={pad + ((Math.floor(c / rw) - 2) * spacing) / 2 - spacing / 4}
                    width={spacing / 2 + 0.1}
                    height={spacing / 2 + 0.1}
                    fill={playerColors[z.player]}
                    fillOpacity={fresh ? ".19" : ".10"}
                    className={fresh ? "territory-fill capture-cell" : "territory-fill"}
                    style={fresh ? { animationDelay: `${Math.min(cellIndex, 24) * 18}ms` } : undefined}
                  />
                );
              })}
              {z.edges.map(([x, y, nx, ny], j) => (
                <line
                  key={j}
                  x1={pad + x * spacing}
                  y1={pad + y * spacing}
                  x2={pad + nx * spacing}
                  y2={pad + ny * spacing}
                  stroke={playerColors[z.player]}
                  strokeWidth={fresh ? "2.8" : "2"}
                  pathLength="1"
                  className="territory-border"
                  style={fresh ? { animationDelay: `${Math.min(j, 12) * 35}ms` } : undefined}
                />
              ))}
            </g>
          );
        })}
        {previewGame?.zones.filter(z => !game.zones.some(old => zoneKey(old) === zoneKey(z))).map(z => (
          <g key={"preview-" + zoneKey(z)} className="preview-boundary" pointerEvents="none">
            {z.edges.map(([x,y,nx,ny],i) => <line key={i} x1={pad+x*spacing} y1={pad+y*spacing} x2={pad+nx*spacing} y2={pad+ny*spacing} stroke={playerColors[z.player]} strokeWidth="3" strokeDasharray="5 4" />)}
          </g>
        ))}
        <defs>
          <radialGradient id={`kropki-point-blue-${pointId}`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#f1fdff" />
            <stop offset="18%" stopColor="#9ceeff" />
            <stop offset="48%" stopColor="#35bfff" />
            <stop offset="78%" stopColor="#1767e8" />
            <stop offset="100%" stopColor="#082d83" />
          </radialGradient>
          <radialGradient id={`kropki-point-red-${pointId}`} cx="32%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#fff5f2" />
            <stop offset="18%" stopColor="#ffc0b9" />
            <stop offset="48%" stopColor="#ff746f" />
            <stop offset="78%" stopColor="#e63855" />
            <stop offset="100%" stopColor="#76152f" />
          </radialGradient>
          <filter id={`kropki-glow-blue-${pointId}`} x="-180%" y="-180%" width="460%" height="460%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id={`kropki-glow-red-${pointId}`} x="-180%" y="-180%" width="460%" height="460%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        <g className="point-connections" pointerEvents="none">
          {game.board.flatMap((p, i) => {
            if (!p) return [];
            const x = i % game.w, y = Math.floor(i / game.w);
            return [[1, 0], [0, 1], [1, 1], [-1, 1]].flatMap(([dx, dy], j) => {
              const nx = x + dx, ny = y + dy;
              if (nx < 0 || nx >= game.w || ny < 0 || ny >= game.h || game.board[ny * game.w + nx] !== p) return [];
              return [<line key={`${i}-${j}`} x1={pad + x * spacing} y1={pad + y * spacing} x2={pad + nx * spacing} y2={pad + ny * spacing} className={p === 1 ? "point-link point-link-blue" : "point-link point-link-red"} />];
            });
          })}
        </g>
        {game.board.map((p, i) => {
          const x = i % game.w,
            y = Math.floor(i / game.w),
            cx = pad + x * spacing,
            cy = pad + y * spacing,
            available = legal(game, x, y) && !locked;
          const focused = target?.[0] === x && target?.[1] === y;
          const changed = feedback?.captured.includes(i) || feedback?.liberated.includes(i);
          const capturedIndex = feedback?.captured.indexOf(i) ?? -1;
          const liberatedIndex = feedback?.liberated.indexOf(i) ?? -1;
          const changeIndex = capturedIndex >= 0 ? capturedIndex : liberatedIndex;
          return (
            <g key={i}>
              {p ? (
                <>
                  <circle
                    cx={cx}
                    cy={cy}
                    r={captured(game, i) ? 4.8 : 7}
                    fill={p === 1 ? `url(#kropki-point-blue-${pointId})` : `url(#kropki-point-red-${pointId})`}
                    filter={p === 1 ? `url(#kropki-glow-blue-${pointId})` : `url(#kropki-glow-red-${pointId})`}
                    opacity={captured(game, i) ? 0.48 : 1}
                    stroke={p === 1 ? "#b9f4ff" : "#ffd0ca"}
                    strokeWidth=".55"
                    className={changed ? `changed-point${capturedIndex >= 0 ? " capture-point-dissolve" : liberatedIndex >= 0 ? " capture-point-reclaim" : ""}` : "spherical-point"}
                  />
                  {!captured(game, i) && <circle cx={cx - 2.1} cy={cy - 2.4} r="1.65" fill="#fff" opacity=".78" pointerEvents="none" />}
                  {captured(game, i) && (
                    <path
                      d={`M${cx - 2} ${cy - 2}l4 4m-4 0l4-4`}
                      stroke="#fffdf5"
                      strokeWidth="1"
                    />
                  )}
                  {last?.x === x && last?.y === y && (
                    <>
                      <circle
                        cx={cx}
                        cy={cy}
                        r="11"
                        fill="none"
                        stroke={playerColors[p]}
                        strokeWidth="1"
                        opacity=".55"
                      />
                      <circle
                        className="move-placement-ripple"
                        cx={cx}
                        cy={cy}
                        r="8"
                        stroke={playerColors[p]}
                      />
                      <circle
                        className="last-move-point"
                        cx={cx}
                        cy={cy}
                        r="7"
                        fill={p === 1 ? `url(#kropki-point-blue-${pointId})` : `url(#kropki-point-red-${pointId})`}
                        filter={p === 1 ? `url(#kropki-glow-blue-${pointId})` : `url(#kropki-glow-red-${pointId})`}
                      />
                    </>
                  )}
                </>
              ) : (
                <circle
                  cx={cx}
                  cy={cy}
                  r="1.3"
                  fill={game.territory[i] ? playerColors[game.territory[i]] : "#a7b9d4"}
                  opacity=".7"
                />
              )}
              {changed && (
                <circle
                  key={feedback?.id}
                  cx={cx}
                  cy={cy}
                  r="13"
                  fill="none"
                  stroke={playerColors[feedback?.liberated.includes(i) ? p : game.territory[i]]}
                  strokeWidth="2"
                  className={`capture-ring ${feedback?.liberated.includes(i) ? "capture-ring-liberated" : "capture-ring-captured"}`}
                  style={{ animationDelay: `${Math.min(Math.max(0, changeIndex), 32) * 22}ms` }}
                />
              )}
              {focused && available && (
                <g pointerEvents="none">
                  <circle
                    cx={cx}
                    cy={cy}
                    r="12"
                    fill="#fff1a8"
                    fillOpacity=".8"
                    stroke="#255bfa"
                    strokeWidth="2"
                    className="tutorial-target"
                  />
                  <circle cx={cx} cy={cy} r="3" fill="#255bfa" />
                </g>
              )}
              {selection?.[0] === x && selection?.[1] === y && available && (
                <g pointerEvents="none" className="selected-point">
                  <circle cx={cx} cy={cy} r="13" fill="none" stroke={playerColors[game.turn]} strokeWidth="2" />
                  <circle cx={cx} cy={cy} r="6.2" fill={playerColors[game.turn]} opacity=".7" />
                </g>
              )}
              {hover === i && available && (
                <circle cx={cx} cy={cy} r="6.2" fill={playerColors[game.turn]} opacity=".4" />
              )}
              <foreignObject
                x={cx - spacing / 2}
                y={cy - spacing / 2}
                width={spacing}
                height={spacing}
              >
                <button
                  data-cell={`${x}-${y}`}
                  tabIndex={available && (activeCell === i || (activeCell === null && i === firstAvailable)) ? 0 : -1}
                  disabled={locked}
                  aria-label={`${String.fromCharCode(65 + x)}${y + 1}${focused ? ", intersection conseillée" : ""}${p ? ", occupée" : game.territory[i] ? ", capturée" : ""}`}
                  aria-disabled={!available}
                  className={"cell-button " + (available ? "intersection" : "unavailable")}
                  onFocus={() => setActiveCell(i)}
                  onMouseEnter={() => setHover(i)}
                  onKeyDown={(event) => {
                    const directions: Record<string, [number, number]> = {
                      ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
                    };
                    const direction = directions[event.key];
                    if (!direction) return;
                    event.preventDefault();
                    let nextX = x + direction[0], nextY = y + direction[1];
                    while (nextX >= 0 && nextX < game.w && nextY >= 0 && nextY < game.h) {
                      if (legal(game, nextX, nextY) && !locked) {
                        const next = event.currentTarget.closest("svg")?.querySelector<HTMLButtonElement>(`[data-cell="${nextX}-${nextY}"]`);
                        next?.focus();
                        return;
                      }
                      nextX += direction[0];
                      nextY += direction[1];
                    }
                  }}
                  onClick={() => onMove(x, y)}
                />
              </foreignObject>
            </g>
          );
        })}
      </svg>
      {majorCapture && feedback && (
        <span key={feedback.id} className="capture-impact-flash" aria-hidden="true" />
      )}
      {feedback && (
        <output className={`capture-toast ${feedback.liberated.length ? "capture-toast-reconquest" : "capture-toast-capture"}${majorCapture ? " capture-toast-major" : ""}`} key={feedback.id} aria-live="polite">
          <span className="capture-toast-title">
            {feedback.liberated.length ? "Territoire reconquis !" : "Capture !"}
          </span>
          <div>
            {([1, 2] as const)
              .filter((p) => feedback.deltas[p] !== 0)
              .map((p) => (
                <span key={p} className={"capture-delta player-" + p}>
                  <i style={{ background: playerColors[p] }} />
                  {feedback.deltas[p] > 0 ? "+" : ""}
                  {feedback.deltas[p]} {Math.abs(feedback.deltas[p]) === 1 ? "point" : "points"}
                  <small>{p === 1 ? "Bleus" : "Rouges"}</small>
                </span>
              ))}
          </div>
          {feedback.liberated.length > 0 && (
            <small>
              {feedback.liberated.length}{" "}
              {feedback.liberated.length === 1 ? "point libéré" : "points libérés"}
            </small>
          )}
        </output>
      )}
    </div>
  );
}
