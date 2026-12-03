import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';

const limit = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export default function ModeDemo() {
  const [mode, setMode] = useState<'AR' | 'VR'>('AR');
  const [arX, setArX] = useState(55);
  const [placed, setPlaced] = useState(false);
  const [yaw, setYaw] = useState(0);
  const dragX = useRef<number | null>(null);

  const place = (event: MouseEvent<HTMLDivElement>) => {
    if (mode !== 'AR') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setArX(limit(((event.clientX - bounds.left) / bounds.width) * 100, 16, 84));
    setPlaced(true);
  };
  const startLook = (event: PointerEvent<HTMLDivElement>) => {
    if (mode !== 'VR') return;
    dragX.current = event.clientX;
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const moveLook = (event: PointerEvent<HTMLDivElement>) => {
    if (dragX.current === null) return;
    const delta = event.clientX - dragX.current;
    dragX.current = event.clientX;
    setYaw(current => limit(Math.round(current + delta * .35), -90, 90));
  };
  const stopLook = () => { dragX.current = null; };

  return <div className={`demo-shell mode-demo mode-${mode.toLowerCase()}`}>
    <div className="mode-switch" role="group" aria-label="Experience mode">
      <button type="button" aria-pressed={mode === 'AR'} onClick={() => setMode('AR')}>AR view</button>
      <button type="button" aria-pressed={mode === 'VR'} onClick={() => setMode('VR')}>VR view</button>
      <span className="mode-prompt">{mode === 'AR' ? 'Click the room to move the digital model.' : 'Drag to look around the simulated world.'}</span>
    </div>
    <div className="mode-scene" onClick={place} onPointerDown={startLook} onPointerMove={moveLook} onPointerUp={stopLook} onPointerCancel={stopLook}>
      {mode === 'AR'
        ? <div className="mode-backdrop"><div className="mode-window"/><div className="mode-table"/><div className="mode-vase"/></div>
        : <div className="mode-backdrop mode-simulated" style={{ transform: `translateX(${yaw * 1.2}px)` }}><div className="mode-virtual-grid"/><div className="mode-virtual-orb"/><div className="mode-virtual-portal"/></div>}
      <div className="mode-hologram" style={{ left: mode === 'AR' ? `${arX}%` : `calc(50% - ${yaw * .6}px)` }}><span>{mode === 'AR' ? 'DIGITAL OVERLAY' : 'VIRTUAL OBJECT'}</span><div className="holo-cube">◇</div><small>{mode === 'AR' ? 'IN YOUR ROOM' : 'IN A SIMULATED WORLD'}</small></div>
      {mode === 'VR' && <div className="mode-view-angle">View direction: {yaw === 0 ? 'center' : `${Math.abs(yaw)}° ${yaw < 0 ? 'left' : 'right'}`}</div>}
    </div>
    <div className="mode-actions">
      {mode === 'AR'
        ? <button type="button" onClick={() => { setArX(55); setPlaced(false); }}>Reset placement</button>
        : <><button type="button" onClick={() => setYaw(current => limit(current - 30, -90, 90))}>Turn left</button><button type="button" onClick={() => setYaw(current => limit(current + 30, -90, 90))}>Turn right</button><button type="button" onClick={() => setYaw(0)}>Center view</button></>}
    </div>
    <div className="demo-footer" role="status"><span>{mode === 'AR' ? (placed ? 'The digital model moved within the physical scene.' : 'Your physical room remains visible behind the digital model.') : 'The physical room has been replaced by a simulated world.'}</span><strong>{mode} MODE</strong></div>
  </div>;
}
