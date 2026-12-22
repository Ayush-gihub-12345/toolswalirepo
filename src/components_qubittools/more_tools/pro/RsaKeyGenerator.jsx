import React, { useEffect, useState } from 'react';
import { Blank, Check, CheckCircle2, Copy, XCircle } from "../icons.jsx";
import OptionDropdown from '../calculators/OptionDropdown.jsx';
import CalculateButton from '../calculators/CalculateButton.jsx';
import CalculatorResultSkeleton from '../calculators/CalculatorResultSkeleton.jsx';
import CalculatorInputHeader from '../calculators/CalculatorInputHeader.jsx';
import CalculatorResultPanel from '../calculators/CalculatorResultPanel.jsx';
import { useManualCalculate } from '../hooks/useManualCalculate.js';
import { useEnterToAdvance } from '../hooks/useEnterToAdvance.js';
import { PRO_ACCENT, inputClass, labelClass, StatCard, EmptyPanel } from './shared.jsx';

const BIT_OPTIONS = [
  { key: '16', label: '16 bits per prime (instant)' },
  { key: '24', label: '24 bits per prime' },
  { key: '32', label: '32 bits per prime' },
  { key: '48', label: '48 bits per prime (slower)' },
];

const SAMPLE = { bitsPerPrime: '24', message: '424242' };

/* ---------- BigInt number theory ---------- */

function modPow(base, exp, mod) {
  if (mod === 1n) return 0n;
  let result = 1n;
  let b = ((base % mod) + mod) % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % mod;
    e >>= 1n;
    b = (b * b) % mod;
  }
  return result;
}

function gcdBig(a, b) {
  let x = a, y = b;
  while (y) { [x, y] = [y, x % y]; }
  return x < 0n ? -x : x;
}

function extendedGcd(a, b) {
  if (b === 0n) return [a, 1n, 0n];
  const [g, x1, y1] = extendedGcd(b, a % b);
  return [g, y1, x1 - (a / b) * y1];
}

function modInverse(e, phi) {
  const [g, x] = extendedGcd(e, phi);
  if (g !== 1n) return null;
  return ((x % phi) + phi) % phi;
}

function randomBits(bits) {
  let bin = '1';
  for (let i = 1; i < bits - 1; i++) bin += Math.random() < 0.5 ? '0' : '1';
  bin += '1';
  return BigInt('0b' + bin);
}

function randomBigIntInRange(min, max) {
  const range = max - min + 1n;
  if (range <= 0n) return min;
  const bitsLen = range.toString(2).length;
  let result;
  do {
    let bin = '';
    for (let i = 0; i < bitsLen; i++) bin += Math.random() < 0.5 ? '0' : '1';
    result = bin ? BigInt('0b' + bin) : 0n;
  } while (result >= range);
  return min + result;
}

/** Miller-Rabin probabilistic primality test. */
function isProbablePrime(n, rounds = 14) {
  if (n < 2n) return false;
  const smallPrimes = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n];
  for (const p of smallPrimes) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let r = 0n;
  while (d % 2n === 0n) { d /= 2n; r += 1n; }

  for (let i = 0; i < rounds; i++) {
    const a = randomBigIntInRange(2n, n - 2n);
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    let composite = true;
    for (let j = 0n; j < r - 1n; j++) {
      x = (x * x) % n;
      if (x === n - 1n) { composite = false; break; }
    }
    if (composite) return false;
  }
  return true;
}

function generatePrime(bits) {
  let candidate = randomBits(bits);
  let attempts = 0;
  while (!isProbablePrime(candidate) && attempts < 200000) {
    candidate += 2n;
    attempts++;
  }
  return candidate;
}

/* ---------- Tool logic ---------- */

function generateRsaKeys({ bitsPerPrime, message }) {
  const bits = Number(bitsPerPrime);
  if (!bits || bits < 8) return { error: 'Choose a key size.' };

  let p = generatePrime(bits);
  let q = generatePrime(bits);
  let guard = 0;
  while (p === q && guard < 25) { q = generatePrime(bits); guard++; }

  const n = p * q;
  const phi = (p - 1n) * (q - 1n);

  let e = 65537n;
  if (e >= phi || gcdBig(e, phi) !== 1n) {
    e = 3n;
    while (gcdBig(e, phi) !== 1n) e += 2n;
  }
  const d = modInverse(e, phi);
  if (d === null) return { error: 'Could not compute a modular inverse for this prime pair — click Calculate to try new primes.' };

  const raw = String(message || '').trim();
  let m;
  if (raw) {
    if (!/^\d+$/.test(raw)) return { error: 'Message must be a whole number (RSA encrypts numbers, not text, in this demo).' };
    m = BigInt(raw);
    if (m >= n) return { error: `Message must be smaller than n (${n.toString()}). Use a smaller number or a larger key size.` };
  } else {
    m = n > 1000n ? 1234n : (n > 1n ? n - 1n : 1n);
  }

  const cipher = modPow(m, e, n);
  const decrypted = modPow(cipher, d, n);

  return {
    p: p.toString(), q: q.toString(), n: n.toString(), phi: phi.toString(),
    e: e.toString(), d: d.toString(), nBits: n.toString(2).length,
    message: m.toString(), cipher: cipher.toString(), decrypted: decrypted.toString(),
    verified: decrypted === m,
  };
}

function CopyField({ label, value }) {
  const [copied, setCopied] = useState(false);
  const doCopy = () => {
    navigator.clipboard?.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div className="rounded-xl bg-[var(--surface-2)] p-3">
      <div className="flex items-center justify-between mb-1">
        <p className="text-sm text-muted">{label}</p>
        <button type="button" onClick={doCopy} className="btn btn-soft btn-sm">
          {copied ? <Check className="w-3.5 h-3.5 text-[#16a34a]" /> : <Copy className="w-3.5 h-3.5" />}
        </button>
      </div>
      <p className="text-xs text-[var(--fg)] font-mono break-all">{value}</p>
    </div>
  );
}

export default function RsaKeyGenerator({ onResult, initialInputs, resultActions }) {
  const [bitsPerPrime, setBitsPerPrime] = useState(initialInputs?.bitsPerPrime || '24');
  const [message, setMessage] = useState(initialInputs?.message ?? '');
  const { output: result, calculating, calculate } = useManualCalculate();

  const buildArgs = () => ({ bitsPerPrime, message });
  const handleCalculate = () => calculate(() => generateRsaKeys(buildArgs()));
  const handleContainerEnter = useEnterToAdvance(handleCalculate);
  const handleSample = () => {
    setBitsPerPrime(SAMPLE.bitsPerPrime); setMessage(SAMPLE.message);
    calculate(() => generateRsaKeys(SAMPLE));
  };

  useEffect(() => {
    if (!initialInputs) return;
    calculate(() => generateRsaKeys({ bitsPerPrime: initialInputs.bitsPerPrime || '24', message: initialInputs.message ?? '' }));
  }, []);

  useEffect(() => {
    if (!result || result.error) return;
    onResult?.(buildArgs(), {
      'n (modulus)': result.n,
      'Public Exponent (e)': result.e,
      'Private Exponent (d)': result.d,
      'Round-trip Verified': result.verified ? 'Yes' : 'No',
    });
  }, [result]);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-2">
      <div className="card p-5" onKeyDown={handleContainerEnter}>
        <CalculatorInputHeader onSample={handleSample} />
        <div className="space-y-4 mt-4">
          <OptionDropdown label="Key size" options={BIT_OPTIONS} value={bitsPerPrime} onChange={setBitsPerPrime} />
          <div>
            <label className={labelClass}>Demo Message (as a whole number, optional)</label>
            <input type="text" inputMode="numeric" value={message} onChange={e => setMessage(e.target.value)} placeholder="424242" className={inputClass} />
            <p className="mt-1.5 text-xs text-muted">RSA encrypts numbers, not text directly — leave blank to use a sample number.</p>
          </div>
          <div className="flex items-start gap-2 rounded-xl bg-amber-500/10 border border-amber-500/20 p-3 text-xs text-amber-700 dark:text-amber-400">
            Educational demo only — these key sizes (16-48 bits per prime) are far too small to be secure. Real RSA uses 2048+ bit primes.
          </div>
        </div>
        <CalculateButton onClick={handleCalculate} calculating={calculating} />
      </div>

      <CalculatorResultPanel>
        {calculating ? (
          <CalculatorResultSkeleton />
        ) : result && !result.error ? (
          <div className="space-y-4">
            <div className={`rounded-xl p-4 flex items-center gap-3 ${result.verified ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-red-500/10 border border-red-500/30'}`}>
              {result.verified ? <CheckCircle2 className="w-6 h-6 text-[#16a34a] shrink-0" /> : <XCircle className="w-6 h-6 text-red-500 shrink-0" />}
              <div>
                <p className="text-sm font-bold text-[var(--fg)]">{result.verified ? 'Encrypt → Decrypt round-trip verified' : 'Round-trip failed'}</p>
                <p className="text-xs text-muted">M → C = M^e mod n → M' = C^d mod n {result.verified ? '— M\' equals M' : ''}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <StatCard icon={Blank} label="Modulus size" value={`${result.nBits} bits`} tone={PRO_ACCENT} />
              <StatCard icon={Blank} label="Public exponent (e)" value={result.e} tone={PRO_ACCENT} />
            </div>

            <div className="grid grid-cols-1 gap-2">
              <CopyField label="Prime p" value={result.p} />
              <CopyField label="Prime q" value={result.q} />
              <CopyField label="Modulus n = p × q" value={result.n} />
              <CopyField label="Euler's totient φ(n) = (p-1)(q-1)" value={result.phi} />
              <CopyField label="Private exponent d = e⁻¹ mod φ(n)" value={result.d} />
            </div>

            <div className="rounded-xl bg-[var(--surface-2)] p-4 space-y-2">
              <p className="text-sm text-muted mb-1">Encryption demo</p>
              <div className="flex justify-between text-xs"><span className="text-muted">Message (M)</span><span className="tabular-nums text-[var(--fg)]">{result.message}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted">Ciphertext (C = M^e mod n)</span><span className="font-mono text-[var(--fg)] break-all text-right ml-3">{result.cipher}</span></div>
              <div className="flex justify-between text-xs"><span className="text-muted">Decrypted (M' = C^d mod n)</span><span className="tabular-nums text-[var(--fg)]">{result.decrypted}</span></div>
            </div>

            <p className="text-xs text-muted px-1">
              Primes are found by testing random odd candidates with the Miller-Rabin primality test (14 rounds). The private
              exponent is the modular inverse of e computed via the Extended Euclidean Algorithm. Randomness here is not
              cryptographically secure — for real RSA, key material must come from a CSPRNG.
            </p>
          </div>
        ) : (
          <EmptyPanel icon={Blank} message={result?.error || 'Choose a key size, then click Calculate to generate a real RSA key pair.'} />
        )}
        {resultActions}
      </CalculatorResultPanel>
    </div>
  );
}
