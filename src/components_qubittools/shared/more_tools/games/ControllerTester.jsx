import React, { useEffect, useRef, useState } from 'react';
import GameToolFrame, { EmptyResult } from './GameToolFrame.jsx';

// Plain text labels for the standard gamepad layout (no platform-branded symbols).
const BUTTONS = [
  'Bottom face', 'Right face', 'Left face', 'Top face', 'Left bumper', 'Right bumper', 'Left trigger', 'Right trigger',
  'Back', 'Start', 'Left stick press', 'Right stick press', 'D-pad up', 'D-pad down', 'D-pad left', 'D-pad right', 'Home',
];
const DRIFT_LIMIT = 0.1;
const SAMPLE_MS = 3000;

function StickView({ label, x, y }) {
  return (
    <div className="text-center">
      <div className="relative mx-auto h-24 w-24 rounded-full border border-[var(--line-strong)] bg-[var(--surface)]">
        <span className="absolute left-1/2 top-1/2 h-px w-full -translate-x-1/2 bg-[var(--line)]" aria-hidden="true" />
        <span className="absolute left-1/2 top-1/2 h-full w-px -translate-y-1/2 bg-[var(--line)]" aria-hidden="true" />
        <span
          className="absolute h-4 w-4 rounded-full bg-[var(--tool)]"
          style={{ left: `calc(50% + ${x * 40}px - 8px)`, top: `calc(50% + ${y * 40}px - 8px)` }}
          aria-hidden="true"
        />
      </div>
      <p className="mt-2 text-sm font-semibold text-[var(--fg)]">{label}</p>
      <p className="tabular-nums text-xs text-muted">x {x.toFixed(2)} · y {y.toFixed(2)}</p>
    </div>
  );
}

export default function ControllerTester() {
  const supported = typeof navigator !== 'undefined' && typeof navigator.getGamepads === 'function';
  const [pad, setPad] = useState(null);
  const [drift, setDrift] = useState({ running: false, left: 0, right: 0, done: false });
  const driftRef = useRef({ running: false, until: 0, left: 0, right: 0 });
  const everPressed = useRef(new Set());

  useEffect(() => {
    if (!supported) return undefined;
    let raf;
    const tick = () => {
      const p = [...navigator.getGamepads()].find(Boolean);
      if (p) {
        const buttons = p.buttons.map((b) => ({ pressed: b.pressed, value: b.value }));
        buttons.forEach((b, i) => b.pressed && everPressed.current.add(i));
        const axes = [...p.axes];
        setPad({ id: p.id, buttons, axes, ever: new Set(everPressed.current) });
        const d = driftRef.current;
        if (d.running) {
          d.left = Math.max(d.left, Math.hypot(axes[0] || 0, axes[1] || 0));
          d.right = Math.max(d.right, Math.hypot(axes[2] || 0, axes[3] || 0));
          if (performance.now() >= d.until) {
            d.running = false;
            setDrift({ running: false, left: d.left, right: d.right, done: true });
          }
        }
      } else {
        setPad(null);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [supported]);

  const startDrift = () => {
    driftRef.current = { running: true, until: performance.now() + SAMPLE_MS, left: 0, right: 0 };
    setDrift({ running: true, left: 0, right: 0, done: false });
  };
  const resetPressed = () => everPressed.current.clear();

  const verdict = (v) => (v > DRIFT_LIMIT ? 'Possible drift' : 'Looks fine');

  return (
    <GameToolFrame
      left={
        <div className="space-y-4 text-sm text-muted">
          <h3 className="text-lg font-bold text-[var(--fg)]">How to test</h3>
          <ol className="list-decimal space-y-2 pl-5">
            <li>Connect your controller by cable or Bluetooth.</li>
            <li>Press any button once. Browsers hide controllers until you do.</li>
            <li>Press every button and move both sticks. Each one lights up and stays marked once it works.</li>
            <li>For drift, let go of both sticks and press “Check stick drift”. It reads for 3 seconds.</li>
          </ol>
          <p>Some controllers report a different button order, so labels follow the standard layout.</p>
          {!supported && <p className="font-semibold text-[var(--fg)]">This browser does not support the Gamepad API. Try a recent Chrome, Edge or Firefox.</p>}
        </div>
      }
      right={
        !pad ? (
          <EmptyResult>
            No controller detected yet. Connect one and press a button.
          </EmptyResult>
        ) : (
          <div className="space-y-5">
            <p className="break-words font-mono text-xs text-muted">{pad.id}</p>
            <div className="flex justify-around">
              <StickView label="Left stick" x={pad.axes[0] || 0} y={pad.axes[1] || 0} />
              <StickView label="Right stick" x={pad.axes[2] || 0} y={pad.axes[3] || 0} />
            </div>
            <div>
              <div className="mb-2 flex items-center justify-between">
                <p className="text-sm font-semibold text-[var(--fg)]">Buttons</p>
                <button type="button" onClick={resetPressed} className="qt-link text-sm">Clear marks</button>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {pad.buttons.map((b, i) => (
                  <div
                    key={i}
                    className={`rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors ${
                      b.pressed ? 'border-[var(--line-strong)] bg-[var(--tool)] text-white' : pad.ever.has(i) ? 'border-[var(--line)] bg-[var(--surface-2)] text-[var(--fg)]' : 'border-[var(--line)] text-muted'
                    }`}
                  >
                    {BUTTONS[i] || `Button ${i}`}
                    {b.value > 0 && b.value < 1 && <span className="ml-1 tabular-nums">{b.value.toFixed(2)}</span>}
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-xl border border-[var(--line)] bg-[var(--surface)] p-4">
              <button type="button" onClick={startDrift} disabled={drift.running} className="btn btn-primary">
                {drift.running ? 'Reading… keep sticks still' : 'Check stick drift'}
              </button>
              {drift.done && (
                <ul className="mt-3 space-y-1 text-sm">
                  <li className="flex justify-between"><span className="text-muted">Left stick</span><span className="tabular-nums text-[var(--fg)]">{drift.left.toFixed(2)} · {verdict(drift.left)}</span></li>
                  <li className="flex justify-between"><span className="text-muted">Right stick</span><span className="tabular-nums text-[var(--fg)]">{drift.right.toFixed(2)} · {verdict(drift.right)}</span></li>
                </ul>
              )}
            </div>
          </div>
        )
      }
    />
  );
}
