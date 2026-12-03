import { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { Canvas, type ThreeEvent } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Box3, Vector3 } from 'three';
import { Box, ZoomIn } from 'lucide-react';

const SEAT_MODEL = `${import.meta.env.BASE_URL}models/seat-demo.glb`;
type Position = { x: number; z: number };

function SeatModel({ position, rotation, scale, onReady }: {
  position: Position;
  rotation: number;
  scale: number;
  onReady: () => void;
}) {
  const { scene } = useGLTF(SEAT_MODEL);
  const { model, fitScale } = useMemo(() => {
    const model = scene.clone(true);
    model.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(model);
    const size = bounds.getSize(new Vector3());
    const center = bounds.getCenter(new Vector3());
    const longest = Math.max(size.x, size.y, size.z, 1);
    model.position.x -= center.x;
    model.position.y -= bounds.min.y;
    model.position.z -= center.z;
    return { model, fitScale: 2.4 / longest };
  }, [scene]);
  useEffect(() => onReady(), [onReady]);

  return <group position={[position.x, 0, position.z]} rotation={[0, rotation * Math.PI / 180, 0]} scale={fitScale * scale}>
    <primitive object={model} />
  </group>;
}

function PlacementScene({ position, rotation, scale, onPlace, onReady }: {
  position: Position;
  rotation: number;
  scale: number;
  onPlace: (position: Position) => void;
  onReady: () => void;
}) {
  const place = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onPlace({ x: Math.max(-2.5, Math.min(2.5, event.point.x)), z: Math.max(-2.5, Math.min(2.5, event.point.z)) });
  };
  return <>
    <color attach="background" args={['#a4b6b7']} />
    <ambientLight intensity={1.8} />
    <directionalLight position={[4, 7, 5]} intensity={2.2} />
    <directionalLight position={[-3, 4, -4]} intensity={.7} />
    <mesh rotation={[-Math.PI / 2, 0, 0]} onClick={place}>
      <planeGeometry args={[7, 7]} />
      <meshStandardMaterial color="#5d7d7e" roughness={1} />
    </mesh>
    <gridHelper args={[7, 14, '#b7d9d8', '#84aaab']} position={[0, .005, 0]} />
    <mesh position={[0, 1.6, -3.5]}>
      <planeGeometry args={[7, 3.2]} />
      <meshStandardMaterial color="#9fb3b5" roughness={1} />
    </mesh>
    <Suspense fallback={null}><SeatModel position={position} rotation={rotation} scale={scale} onReady={onReady} /></Suspense>
    <OrbitControls enablePan={false} minDistance={3} maxDistance={12} maxPolarAngle={Math.PI / 2.05} target={[0, .8, 0]} />
  </>;
}

export default function PlacementDemo() {
  const supported = useMemo(() => {
    try {
      const canvas = document.createElement('canvas');
      return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
    } catch { return false; }
  }, []);
  const [position, setPosition] = useState<Position>({ x: 0, z: 0 });
  const [rotation, setRotation] = useState(0);
  const [scale, setScale] = useState(1);
  const [placed, setPlaced] = useState(false);
  const [load, setLoad] = useState(false);
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  const onPlace = useCallback((next: Position) => { setPosition(next); setPlaced(true); }, []);
  const move = (dx: number, dz: number) => {
    setPosition(current => ({ x: Math.max(-2.5, Math.min(2.5, current.x + dx)), z: Math.max(-2.5, Math.min(2.5, current.z + dz)) }));
    setPlaced(true);
  };

  return <div className="demo-shell placement-demo" data-model-ready={ready}>
    <div className="placement-stage">
      {!supported
        ? <div className="placement-start"><Box size={48} /><strong>3D preview unavailable</strong><p>This browser cannot display the seat model. The lesson explanation and videos are still available.</p></div>
        : load
        ? <><Canvas frameloop="demand" dpr={[1, 1.5]} camera={{ position: [4.5, 3.3, 6], fov: 48 }}>
            <PlacementScene position={position} rotation={rotation} scale={scale} onPlace={onPlace} onReady={onReady} />
          </Canvas>
          {!ready && <div className="placement-loading" role="status">Loading seat model…</div>}
          {ready && <div className="placement-hint">{placed ? 'Seat placed in simulation' : 'Click the floor to place the seat'}</div>}</>
        : <div className="placement-start"><Box size={48} /><strong>Place your Seat model</strong><p>Load the seat, then click the floor to place it. Drag to look around the room.</p><button type="button" onClick={() => setLoad(true)}>Load Seat model</button></div>}
    </div>
    {supported && <div className="placement-controls">
      <label>Rotation <strong>{rotation}°</strong><input aria-label="Seat rotation" type="range" min="-180" max="180" value={rotation} onChange={event => setRotation(+event.target.value)} /></label>
      <label>Scale <strong>{scale.toFixed(1)}×</strong><input aria-label="Seat scale" type="range" min="0.5" max="1.8" step="0.1" value={scale} onChange={event => setScale(+event.target.value)} /></label>
      <div className="move-controls"><span>Move seat</span><button aria-label="Move left" onClick={() => move(-.25, 0)}>←</button><button aria-label="Move right" onClick={() => move(.25, 0)}>→</button><button aria-label="Move forward" onClick={() => move(0, -.25)}>↑</button><button aria-label="Move backward" onClick={() => move(0, .25)}>↓</button><button aria-label="Place seat at center" onClick={() => onPlace({ x: 0, z: 0 })}>Center</button></div>
    </div>}
    <p className="demo-note"><ZoomIn size={15} /> Browser-based simulation; no camera tracking or real surface detection.</p>
  </div>;
}
