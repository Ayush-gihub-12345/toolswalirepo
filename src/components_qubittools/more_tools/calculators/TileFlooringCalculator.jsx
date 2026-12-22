import React, { useEffect, useState } from 'react';
import CalculateButton from './CalculateButton.jsx';
import CalculatorResultSkeleton from './CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from './CalculatorInputHeader.jsx';
import CalculatorResultPanel from './CalculatorResultPanel.jsx';
import CurrencyInput from './CurrencyInput.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { fieldClass as inputClass, labelClass } from '../ui/field-styles.js';

const SAMPLE = { roomWidth: '4', roomLength: '5', tileWidth: '30', tileLength: '30', waste: '10', pricePerTile: '2.5' };

function computeTiles({ roomWidth, roomLength, tileWidth, tileLength, waste, pricePerTile }) {
  const rw = Number(roomWidth), rl = Number(roomLength);
  const tw = Number(tileWidth), tl = Number(tileLength);
  if (!roomWidth || !roomLength || isNaN(rw) || isNaN(rl) || rw <= 0 || rl <= 0) return { error: 'Enter the room dimensions.' };
  if (!tileWidth || !tileLength || isNaN(tw) || isNaN(tl) || tw <= 0 || tl <= 0) return { error: 'Enter the tile dimensions.' };

  const roomArea = rw * rl;
  const tileArea = (tw / 100) * (tl / 100);
  const wastePct = Math.max(Number(waste) || 0, 0);
  const rawTiles = roomArea / tileArea;
  const tilesNeeded = Math.ceil(rawTiles * (1 + wastePct / 100));
  const price = Number(pricePerTile) || 0;
  const cost = tilesNeeded * price;

  return { roomArea, tilesNeeded, cost };
}

export default function TileFlooringCalculator({ onResult, initialInputs, resultActions, curSymbol = '$' }) {
  const [roomWidth, setRoomWidth] = useState(initialInputs?.roomWidth ?? '');
  const [roomLength, setRoomLength] = useState(initialInputs?.roomLength ?? '');
  const [tileWidth, setTileWidth] = useState(initialInputs?.tileWidth ?? '');
  const [tileLength, setTileLength] = useState(initialInputs?.tileLength ?? '');
  const [waste, setWaste] = useState(initialInputs?.waste ?? '');
  const [pricePerTile, setPricePerTile] = useState(initialInputs?.pricePerTile ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ roomWidth, roomLength, tileWidth, tileLength, waste, pricePerTile });
  const handleCalculate = () => calculate(() => computeTiles(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setRoomWidth(SAMPLE.roomWidth); setRoomLength(SAMPLE.roomLength); setTileWidth(SAMPLE.tileWidth);
    setTileLength(SAMPLE.tileLength); setWaste(SAMPLE.waste); setPricePerTile(SAMPLE.pricePerTile);
    calculate(() => computeTiles(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => computeTiles({ roomWidth: initialInputs.roomWidth ?? '', roomLength: initialInputs.roomLength ?? '', tileWidth: initialInputs.tileWidth ?? '', tileLength: initialInputs.tileLength ?? '', waste: initialInputs.waste ?? '', pricePerTile: initialInputs.pricePerTile ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'Tiles Needed': String(result.tilesNeeded),
      'Room Area': `${result.roomArea.toFixed(1)} m²`,
      'Estimated Cost': `${curSymbol}${result.cost.toFixed(2)}`,
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <p className="text-sm text-muted">Room size (m)</p>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" value={roomWidth} onChange={e => setRoomWidth(e.target.value)} placeholder="Width 4" className={inputClass} />
            <input type="number" value={roomLength} onChange={e => setRoomLength(e.target.value)} placeholder="Length 5" className={inputClass} />
          </div>
          <p className="text-sm text-muted pt-2">Tile size (cm)</p>
          <div className="grid grid-cols-2 gap-3">
            <input type="number" value={tileWidth} onChange={e => setTileWidth(e.target.value)} placeholder="Width 30" className={inputClass} />
            <input type="number" value={tileLength} onChange={e => setTileLength(e.target.value)} placeholder="Length 30" className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Waste allowance (%)</label>
              <input type="number" min="0" value={waste} onChange={e => setWaste(e.target.value)} placeholder="10" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Price / tile</label>
              <CurrencyInput curSymbol={curSymbol} value={pricePerTile} onChange={e => setPricePerTile(e.target.value)} placeholder="2.50" />
            </div>
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-[var(--surface-2)] p-5">
              <p className="mb-1 text-sm text-muted">Tiles needed</p>
              <p className="text-4xl font-extrabold text-[var(--tool)] tabular-nums">{result.tilesNeeded}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Room area</p>
                <p className="text-lg font-bold text-[var(--fg)]">{result.roomArea.toFixed(1)} m²</p>
              </div>
              <div className="rounded-xl bg-[var(--surface-2)] p-4">
                <p className="text-xs text-muted mb-1">Estimated cost</p>
                <p className="text-lg font-bold text-[var(--fg)]">{curSymbol}{result.cost.toFixed(2)}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="text-muted text-sm">
            {result?.error || 'Enter room and tile sizes, then click Calculate.'}
          </div>
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
