"use client";

import { useEffect, useRef, useState } from "react";
import { CODE_LANGUAGES, codeLanguageById } from "@/lib/qubit/code-langs.js";
import { CopyButton, ErrorNote, Field, Panel, Segmented, textareaCls } from "../kit.jsx";

const WORKER_URL = "/vendor/qubit/code-worker.js";
const TIMEOUT_MS = 15000;

// One worker per page. It is replaced if a run takes too long, so a runaway program cannot keep the tab busy.
function useRunner() {
  const worker = useRef(null);
  const seq = useRef(0);
  const waiting = useRef(new Map());

  const make = () => {
    worker.current?.terminate();
    const w = new Worker(WORKER_URL);
    w.onmessage = (e) => {
      const done = waiting.current.get(e.data.id);
      if (done) { waiting.current.delete(e.data.id); done(e.data); }
    };
    worker.current = w;
    return w;
  };

  useEffect(() => () => { worker.current?.terminate(); waiting.current.clear(); }, []);

  const run = (lang, code) =>
    new Promise((resolve) => {
      const id = ++seq.current;
      const w = worker.current || make();
      const timer = setTimeout(() => {
        waiting.current.delete(id);
        worker.current?.terminate();
        worker.current = null;
        resolve({ error: "Stopped after 15 seconds. Check for an endless loop, then run again." });
      }, TIMEOUT_MS);
      waiting.current.set(id, (msg) => { clearTimeout(timer); resolve(msg); });
      w.postMessage({ id, lang, code });
    });

  const stop = () => {
    worker.current?.terminate();
    worker.current = null;
    waiting.current.clear();
  };

  return { run, stop };
}

export function CodeRunner() {
  const [langId, setLangId] = useState(CODE_LANGUAGES[0].id);
  const lang = codeLanguageById(langId);
  const [code, setCode] = useState(lang.example);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const { run, stop } = useRunner();

  const pick = (id) => {
    setLangId(id);
    setCode(codeLanguageById(id).example);
    setResult(null);
  };

  const go = async () => {
    setBusy(true);
    setResult(null);
    const r = await run(langId, code);
    setResult(r);
    setBusy(false);
  };

  const halt = () => {
    stop();
    setBusy(false);
    setResult({ error: "Stopped." });
  };

  const output = [result?.stdout, result?.stderr].filter(Boolean).join("\n").replace(/\n+$/, "");

  return (
    <div className="grid gap-5">
      <Segmented label="Language" value={langId} onChange={pick} options={CODE_LANGUAGES.map((l) => ({ value: l.id, label: l.label }))} />
      <p className="text-muted text-sm">{lang.engine}. {lang.note} The first run of each language downloads its engine (a few MB), and later runs are fast.</p>
      <div className="grid gap-4 lg:grid-cols-2">
        <Field label="Code">
          <textarea className={textareaCls} value={code} onChange={(e) => setCode(e.target.value)} spellCheck={false} aria-label={`${lang.label} code`} />
        </Field>
        <Panel title="Output">
          <pre className="min-h-[220px] whitespace-pre-wrap break-words font-mono text-sm leading-relaxed" data-testid="code-output" aria-live="polite">
            {busy ? "Running…" : output || (result ? "(no output)" : "Press Run to see the output here.")}
          </pre>
          {result?.ms != null && !busy && <p className="text-muted mt-2 text-xs">Finished in {result.ms} ms</p>}
        </Panel>
      </div>
      <ErrorNote>{result?.error}</ErrorNote>
      <div className="flex flex-wrap items-center gap-3">
        {busy ? (
          <button type="button" className="btn btn-ghost btn-lg" onClick={halt}>Stop</button>
        ) : (
          <button type="button" className="btn btn-primary btn-lg min-w-[12rem]" onClick={go}>Run {lang.label}</button>
        )}
        <CopyButton text={code} label="Copy code" />
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCode(lang.example)}>Reset example</button>
      </div>
    </div>
  );
}
