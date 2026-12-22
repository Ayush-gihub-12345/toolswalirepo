import React, { useRef } from 'react';
import { Copy, Download, Trash2 } from "../icons.jsx";
import { usePersistentState } from '../hooks/usePersistentState.js';
import { useToast } from '../ui/use-toast.jsx';
import { Card, Note, SAVED_NOTE, btnGhost } from './ui.jsx';

const stats = (text) => {
  const trimmed = text.trim();
  return { words: trimmed ? trimmed.split(/\s+/).length : 0, chars: text.length };
};

export default function Notepad() {
  const [text, setText] = usePersistentState('qt_prod_notepad', '');
  const { toast } = useToast();
  const area = useRef(null);
  const { words, chars } = stats(text);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: 'Copied', description: 'Your note is on the clipboard.' });
    } catch {
      area.current?.select();
      toast({ title: 'Select and copy', description: 'Your browser blocked automatic copying, so the text is selected for you.' });
    }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'QubitTools-note.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <label htmlFor="np-text" className="sr-only">Your note</label>
      <textarea
        id="np-text"
        ref={area}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Start typing. Everything is saved as you type."
        className="input min-h-[22rem] resize-y leading-relaxed"
      />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted tabular-nums">{words} {words === 1 ? 'word' : 'words'} · {chars} characters</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={btnGhost} onClick={copy} disabled={!text}><Copy className="h-4 w-4" aria-hidden="true" /> Copy</button>
          <button type="button" className={btnGhost} onClick={download} disabled={!text}><Download className="h-4 w-4" aria-hidden="true" /> Download .txt</button>
          <button type="button" className={btnGhost} onClick={() => { if (!text || window.confirm('Delete this note? This cannot be undone.')) setText(''); }} disabled={!text}><Trash2 className="h-4 w-4" aria-hidden="true" /> Clear</button>
        </div>
      </div>
      <Note>{SAVED_NOTE}</Note>
    </Card>
  );
}
