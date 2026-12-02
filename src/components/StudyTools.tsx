import { createPortal } from 'react-dom';
import { useEffect, useRef, useState, type PointerEvent } from 'react';
import { Circle, Eraser, GripVertical, Highlighter, Maximize2, MessageSquareText, Minus, MousePointer2, Move, RectangleHorizontal, Trash2, Undo2, X } from 'lucide-react';
import { useStoredState } from '../lib/storage';

type Anchor = { section: string; start: number[]; end: number[]; startOffset: number; endOffset: number; quote: string };
type Shape = { id: string; kind: 'rectangle' | 'circle' | 'arrow'; x1: number; y1: number; x2: number; y2: number };
type Note = { id: string; text: string; quote: string; created: string };
type StudyData = { highlights: (Anchor & { id: string })[]; notes: Note[]; shapes: Shape[] };
type Tool = Shape['kind'] | 'move' | 'erase';
type Position = { x: number; y: number };
type MovingShape = { original: Shape; start: Position; current: Position };
const empty: StudyData = { highlights: [], notes: [], shapes: [] };

function pathFrom(root: Node, node: Node): number[] {
  const path: number[] = [];
  for (let current: Node | null = node; current && current !== root; current = current.parentNode) {
    if (!current.parentNode) return [];
    path.unshift(Array.prototype.indexOf.call(current.parentNode.childNodes, current));
  }
  return path;
}
function nodeAt(root: Node, path: number[]): Node | null {
  return path.reduce<Node | null>((node, index) => node?.childNodes[index] ?? null, root);
}
function selectedAnchor(article: HTMLElement): Anchor | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0);
  const parent = range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
    ? range.commonAncestorContainer as Element : range.commonAncestorContainer.parentElement;
  const section = parent?.closest<HTMLElement>('.lesson-section');
  const quote = selection.toString().trim();
  if (!section || !article.contains(section) || !quote || quote.length > 800) return null;
  return { section: section.id, start: pathFrom(section, range.startContainer), end: pathFrom(section, range.endContainer), startOffset: range.startOffset, endOffset: range.endOffset, quote };
}
function rangeForAnchor(article: HTMLElement, anchor: Anchor): Range | null {
  const section = [...article.querySelectorAll<HTMLElement>('.lesson-section')].find(item => item.id === anchor.section);
  if (!section) return null;
  const start = nodeAt(section, anchor.start), end = nodeAt(section, anchor.end);
  if (!start || !end) return null;
  try {
    const range = document.createRange();
    range.setStart(start, anchor.startOffset);
    range.setEnd(end, anchor.endOffset);
    return range.toString().trim() === anchor.quote ? range : null;
  } catch { return null; }
}

export default function StudyTools({ lessonId }: { lessonId: string }) {
  const [data, setData] = useStoredState<StudyData>(`xr-lab-study-${lessonId}`, empty);
  const [article, setArticle] = useState<HTMLElement | null>(null);
  const [open, setOpen] = useState(false);
  const [tool, setTool] = useState<Tool | null>(null);
  const [draft, setDraft] = useState<Shape | null>(null);
  const [moving, setMoving] = useState<MovingShape | null>(null);
  const [savedPosition, setSavedPosition] = useStoredState<Position | null>('xr-lab-study-toolbar-position-v1', null);
  const [minimized, setMinimized] = useStoredState<boolean>('xr-lab-study-toolbar-minimized-v1', false);
  const [dragPosition, setDragPosition] = useState<Position | null>(null);
  const toolbarRef = useRef<HTMLDivElement>(null);
  const toolbarDrag = useRef<{ start: Position; base: Position } | null>(null);
  const [noteText, setNoteText] = useState('');
  const [quote, setQuote] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { setArticle(document.querySelector<HTMLElement>('.lesson-article')); }, [lessonId]);
  useEffect(() => {
    if (!article) return;
    const registry = (CSS as typeof CSS & { highlights?: Map<string, unknown> }).highlights;
    const HighlightClass = (window as Window & { Highlight?: new (...ranges: Range[]) => unknown }).Highlight;
    if (!registry || !HighlightClass) return;
    const ranges = data.highlights.flatMap(anchor => rangeForAnchor(article, anchor) ?? []);
    registry.set('xr-study', new HighlightClass(...ranges));
    return () => { registry.delete('xr-study'); };
  }, [article, data.highlights]);
  useEffect(() => {
    if (!article || tool !== 'erase') return;
    article.classList.add('study-erasing');
    const eraseHighlight = (event: globalThis.PointerEvent) => {
      if (event.button !== 0 || (event.target as Element).closest('[data-shape-id]')) return;
      const hit = [...data.highlights].reverse().find(anchor => {
        const range = rangeForAnchor(article, anchor);
        return range && [...range.getClientRects()].some(rect =>
          event.clientX >= rect.left - 2 && event.clientX <= rect.right + 2 &&
          event.clientY >= rect.top - 2 && event.clientY <= rect.bottom + 2);
      });
      if (!hit) return;
      event.preventDefault();
      event.stopPropagation();
      setData(current => ({ ...current, highlights: current.highlights.filter(item => item.id !== hit.id) }));
      setMessage('Highlight erased.');
    };
    article.addEventListener('pointerdown', eraseHighlight, true);
    return () => { article.classList.remove('study-erasing'); article.removeEventListener('pointerdown', eraseHighlight, true); };
  }, [article, tool, data.highlights]);

  const highlight = () => {
    if (!article) return;
    const anchor = selectedAnchor(article);
    if (!anchor) { setMessage('Select text in the lesson first.'); return; }
    setData(current => ({ ...current, highlights: [...current.highlights, { ...anchor, id: crypto.randomUUID() }] }));
    window.getSelection()?.removeAllRanges();
    setMessage('Highlight saved.');
  };
  const startNote = () => {
    const anchor = article && selectedAnchor(article);
    setQuote(anchor?.quote ?? '');
    setOpen(true);
    setTool(null);
  };
  const saveNote = () => {
    if (!noteText.trim()) return;
    setData(current => ({ ...current, notes: [{ id: crypto.randomUUID(), text: noteText.trim(), quote, created: new Date().toISOString() }, ...current.notes] }));
    setNoteText(''); setQuote(''); setMessage('Note saved.');
  };
  const point = (event: PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: Math.max(0, Math.min(100, (event.clientX - rect.left) / rect.width * 100)), y: Math.max(0, Math.min(rect.height, event.clientY - rect.top)) };
  };
  const translated = (item: Shape, dx: number, dy: number): Shape => {
    const x = Math.max(-Math.min(item.x1, item.x2), Math.min(100 - Math.max(item.x1, item.x2), dx));
    const y = Math.max(-Math.min(item.y1, item.y2), Math.min((article?.clientHeight ?? 0) - Math.max(item.y1, item.y2), dy));
    return { ...item, x1: item.x1 + x, x2: item.x2 + x, y1: item.y1 + y, y2: item.y2 + y };
  };
  const pointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (!tool || event.button !== 0) return;
    const p = point(event);
    if (tool === 'move' || tool === 'erase') {
      const id = (event.target as Element).closest('[data-shape-id]')?.getAttribute('data-shape-id');
      const target = data.shapes.find(item => item.id === id);
      if (!target) return;
      if (tool === 'erase') { setData(current => ({ ...current, shapes: current.shapes.filter(item => item.id !== id) })); return; }
      event.currentTarget.setPointerCapture(event.pointerId);
      setMoving({ original: target, start: p, current: p });
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    setDraft({ id: crypto.randomUUID(), kind: tool, x1: p.x, y1: p.y, x2: p.x, y2: p.y });
  };
  const pointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (moving) { setMoving({ ...moving, current: point(event) }); return; }
    if (!draft) return;
    const p = point(event);
    setDraft({ ...draft, x2: p.x, y2: p.y });
  };
  const pointerUp = (event: PointerEvent<SVGSVGElement>) => {
    if (moving) {
      const p = point(event), dx = p.x - moving.start.x, dy = p.y - moving.start.y;
      setData(current => ({ ...current, shapes: current.shapes.map(item => item.id === moving.original.id ? translated(item, dx, dy) : item) }));
      setMoving(null);
      return;
    }
    if (!draft) return;
    const p = point(event);
    if (Math.abs(p.x - draft.x1) > 1 || Math.abs(p.y - draft.y1) > 8)
      setData(current => ({ ...current, shapes: [...current.shapes, { ...draft, x2: p.x, y2: p.y }] }));
    setDraft(null);
  };
  const shape = (item: Shape) => item.kind === 'rectangle'
    ? <rect key={item.id} data-shape-id={item.id} x={`${Math.min(item.x1, item.x2)}%`} y={Math.min(item.y1, item.y2)} width={`${Math.abs(item.x2 - item.x1)}%`} height={Math.abs(item.y2 - item.y1)} />
    : item.kind === 'circle'
      ? <ellipse key={item.id} data-shape-id={item.id} cx={`${(item.x1 + item.x2) / 2}%`} cy={(item.y1 + item.y2) / 2} rx={`${Math.abs(item.x2 - item.x1) / 2}%`} ry={Math.abs(item.y2 - item.y1) / 2} />
      : <g key={item.id} data-shape-id={item.id}>
          <line x1={`${item.x1}%`} y1={item.y1} x2={`${item.x2}%`} y2={item.y2} markerEnd="url(#study-arrow)" />
          <line className="study-arrow-hit" x1={`${item.x1}%`} y1={item.y1} x2={`${item.x2}%`} y2={item.y2} />
        </g>;
  const preview = (item: Shape) => moving?.original.id === item.id
    ? translated(item, moving.current.x - moving.start.x, moving.current.y - moving.start.y)
    : item;
  const clampToolbar = (position: Position): Position => {
    const rect = toolbarRef.current?.getBoundingClientRect();
    return { x: Math.max(8, Math.min(position.x, innerWidth - (rect?.width ?? 350) - 8)), y: Math.max(8, Math.min(position.y, innerHeight - (rect?.height ?? 60) - 8)) };
  };
  const beginToolbarDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const rect = toolbarRef.current?.getBoundingClientRect();
    if (!rect) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    toolbarDrag.current = { start: { x: event.clientX, y: event.clientY }, base: { x: rect.left, y: rect.top } };
    event.preventDefault();
  };
  const moveToolbar = (event: PointerEvent<HTMLButtonElement>) => {
    if (!toolbarDrag.current) return;
    const { start, base } = toolbarDrag.current;
    setDragPosition(clampToolbar({ x: base.x + event.clientX - start.x, y: base.y + event.clientY - start.y }));
  };
  const endToolbarDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!toolbarDrag.current) return;
    const { start, base } = toolbarDrag.current;
    setSavedPosition(clampToolbar({ x: base.x + event.clientX - start.x, y: base.y + event.clientY - start.y }));
    setDragPosition(null);
    toolbarDrag.current = null;
  };
  const position = dragPosition ?? savedPosition;

  return <>
    {article && createPortal(<svg className={`study-draw-layer${tool && tool !== 'move' && tool !== 'erase' ? ' drawing' : tool ? ' editing' : ''}`} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} aria-hidden="true">
      <defs><marker id="study-arrow" markerUnits="userSpaceOnUse" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8" /></marker></defs>
      <g>{data.shapes.map(item => shape(preview(item)))}{draft && shape(draft)}</g>
    </svg>, article)}
    <div ref={toolbarRef} className={`study-tools${position && position.y < innerHeight / 2 ? ' panel-below' : ''}`} style={position ? { left: clampToolbar(position).x, top: clampToolbar(position).y, right: 'auto', bottom: 'auto' } : undefined} aria-label="Study tools">
      <div className="study-toolbar">
        <button type="button" className="study-drag-handle" aria-label="Move study tools" title="Drag to move study tools" onPointerDown={beginToolbarDrag} onPointerMove={moveToolbar} onPointerUp={endToolbarDrag} onPointerCancel={endToolbarDrag}><GripVertical size={19}/></button>
        {minimized ? <button type="button" aria-label="Expand study tools" title="Expand study tools" onClick={() => setMinimized(false)}><Maximize2 size={18}/> Study tools</button> : <>
        <span>STUDY TOOLS</span>
        <button type="button" onMouseDown={event => event.preventDefault()} onClick={highlight} title="Highlight selected text"><Highlighter size={18}/> Highlight</button>
        <button type="button" onMouseDown={event => event.preventDefault()} onClick={startNote} title="Write a note"><MessageSquareText size={18}/> Note</button>
        {(['rectangle', 'circle', 'arrow'] as const).map(kind => <button key={kind} type="button" aria-label={`Draw ${kind}`} aria-pressed={tool === kind} onClick={() => { setTool(tool === kind ? null : kind); setOpen(false); setMessage(tool === kind ? '' : `Drag over the lesson to draw a ${kind}.`); }} title={`Draw ${kind}`}>{kind === 'rectangle' ? <RectangleHorizontal size={18}/> : kind === 'circle' ? <Circle size={18}/> : <MousePointer2 size={18}/>}</button>)}
        <button type="button" aria-label="Move shapes" aria-pressed={tool === 'move'} title="Drag a shape to move it" onClick={() => { setTool(tool === 'move' ? null : 'move'); setMessage('Drag a shape to move it.'); }}><Move size={18}/></button>
        <button type="button" aria-label="Erase annotations" aria-pressed={tool === 'erase'} title="Click a highlight, shape, or note to erase it" onClick={() => { setTool(tool === 'erase' ? null : 'erase'); setMessage('Click a highlight, shape, or note to erase it.'); }}><Eraser size={18}/></button>
        {tool && <button type="button" onClick={() => { setTool(null); setMessage(''); }} title="Finish editing"><X size={18}/> Done</button>}
        <button type="button" onClick={() => setOpen(!open)} aria-label="Show saved study notes">{data.notes.length + data.highlights.length + data.shapes.length}</button>
        <button type="button" aria-label="Minimize study tools" title="Minimize study tools" onClick={() => { setMinimized(true); setOpen(false); setTool(null); setMessage(''); }}><Minus size={18}/></button>
        </>}
      </div>
      {!minimized && message && <div className="study-message" role="status">{message}</div>}
      {!minimized && open && <div className="study-panel"><div className="study-panel-head"><strong>My study notes</strong><button type="button" onClick={() => setOpen(false)} aria-label="Close study notes"><X size={18}/></button></div><p className="study-local-note">Saved in this browser on this device.</p>
        {quote && <blockquote>{quote}</blockquote>}
        <textarea aria-label="Write a study note" placeholder="Write a question or something to remember…" value={noteText} onChange={event => setNoteText(event.target.value)} rows={3}/>
        <button type="button" className="study-save" onClick={saveNote} disabled={!noteText.trim()}>Save note</button>
        <div className="study-saved"><strong>{data.notes.length} notes · {data.highlights.length} highlights · {data.shapes.length} shapes</strong>
          {data.notes.map(note => <div className={`study-note${tool === 'erase' ? ' erasable' : ''}`} key={note.id} onClick={tool === 'erase' ? () => setData(current => ({ ...current, notes: current.notes.filter(item => item.id !== note.id) })) : undefined}>{note.quote && <small>“{note.quote}”</small>}<p>{note.text}</p><button type="button" aria-label="Delete note" onClick={() => setData(current => ({ ...current, notes: current.notes.filter(item => item.id !== note.id) }))}><Trash2 size={16}/></button></div>)}
          {data.highlights.length > 0 && <button type="button" className="study-clear" onClick={() => setData(current => ({ ...current, highlights: current.highlights.slice(0, -1) }))}><Undo2 size={16}/> Undo last highlight</button>}
          {data.shapes.length > 0 && <button type="button" className="study-clear" onClick={() => setData(current => ({ ...current, shapes: current.shapes.slice(0, -1) }))}><Undo2 size={16}/> Undo last shape</button>}
        </div>
      </div>}
    </div>
  </>;
}
