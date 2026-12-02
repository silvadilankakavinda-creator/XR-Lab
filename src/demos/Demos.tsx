import { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber';
import { OrbitControls, useGLTF } from '@react-three/drei';
import { Box, Move3D, Rotate3D, Sun, ZoomIn } from 'lucide-react';
import { Box3, Vector3 } from 'three';

function webglAvailable(){try {const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch{return false}}
const INTERIOR_MODEL = `${import.meta.env.BASE_URL}models/interior-demo.glb`;
function RoomScene({wire,lit,onInspect,onReady}:{wire:boolean;lit:boolean;onInspect:(name:string)=>void;onReady:()=>void}){
 const {scene}=useGLTF(INTERIOR_MODEL);
 const interior=useMemo(()=>{
  const copy=scene.clone(true);
  return copy;
 },[scene]);
 const bounds=useMemo(()=>{
  interior.updateMatrixWorld(true);
  return interior.children.map(child=>{
   const box=new Box3().setFromObject(child);
   return {position:box.getCenter(new Vector3()).toArray(),size:box.getSize(new Vector3()).toArray()};
  }).filter(({size})=>size.every(value=>Number.isFinite(value)&&value>0));
 },[interior]);
 useEffect(()=>onReady(),[onReady]);
 const inspect=(event:ThreeEvent<MouseEvent>)=>{
  event.stopPropagation();
  const name=event.object.name.replace(/\.\d{3}$/, '').replace(/_/g,' ').trim();
  onInspect(name||'Interior object');
 };
 return <><color attach="background" args={['#10283c']}/><ambientLight intensity={lit?2.3:.15}/>{lit&&<><directionalLight position={[6,12,8]} intensity={3}/><directionalLight position={[-7,6,-8]} intensity={1.4}/></>}<mesh position={[.5,-.06,0]} rotation={[-Math.PI/2,0,0]} onClick={()=>onInspect('Floor')}><planeGeometry args={[8,10]}/><meshStandardMaterial color="#344a57" roughness={1}/></mesh><primitive object={interior} position={[-90,0,4]} onClick={inspect}/>{wire&&<group position={[-90,0,4]}>{bounds.map(({position,size},index)=><mesh key={index} position={position} raycast={()=>null}><boxGeometry args={size}/><meshBasicMaterial color="#7ce9ec" wireframe transparent opacity={0.8} depthTest={false}/></mesh>)}</group>}</>;
}
function FirstPersonLook(){
 const {camera,gl,invalidate}=useThree();
 useEffect(()=>{
  const canvas=gl.domElement;
  const previousCursor=canvas.style.cursor;
  const previousTouchAction=canvas.style.touchAction;
  const previousTabIndex=canvas.tabIndex;
  let dragging=false,lastX=0,lastY=0,yaw=0,pitch=0;
  const turn=(dx:number,dy:number)=>{
   yaw-=dx*.004;
   pitch=Math.max(-1.3,Math.min(1.3,pitch-dy*.004));
   camera.rotation.set(pitch,yaw,0,'YXZ');
   invalidate();
  };
  const down=(event:PointerEvent)=>{
   if(event.button!==0)return;
   dragging=true;lastX=event.clientX;lastY=event.clientY;
   canvas.setPointerCapture(event.pointerId);
   canvas.focus();canvas.style.cursor='grabbing';
  };
  const move=(event:PointerEvent)=>{
   if(!dragging)return;
   turn(event.clientX-lastX,event.clientY-lastY);
   lastX=event.clientX;lastY=event.clientY;
  };
  const up=(event:PointerEvent)=>{
   dragging=false;canvas.style.cursor='grab';
   if(canvas.hasPointerCapture(event.pointerId))canvas.releasePointerCapture(event.pointerId);
  };
  const keydown=(event:KeyboardEvent)=>{
   const step=20;
   if(event.key==='ArrowLeft')turn(step,0);
   else if(event.key==='ArrowRight')turn(-step,0);
   else if(event.key==='ArrowUp')turn(0,step);
   else if(event.key==='ArrowDown')turn(0,-step);
   else return;
   event.preventDefault();
  };
  canvas.style.cursor='grab';canvas.style.touchAction='none';canvas.tabIndex=0;
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up);
  canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('keydown',keydown);
  return()=>{
   canvas.removeEventListener('pointerdown',down);
   canvas.removeEventListener('pointermove',move);
   canvas.removeEventListener('pointerup',up);
   canvas.removeEventListener('pointercancel',up);
   canvas.removeEventListener('keydown',keydown);
   canvas.style.cursor=previousCursor;canvas.style.touchAction=previousTouchAction;canvas.tabIndex=previousTabIndex;
  };
 },[camera,gl,invalidate]);
 return null;
}
export function RoomDemo(){const [wire,setWire]=useState(false),[lit,setLit]=useState(true),[first,setFirst]=useState(false),[selected,setSelected]=useState('Interior');const [load,setLoad]=useState(false),[ready,setReady]=useState(false);const supported=useMemo(webglAvailable,[]);
 return <div className="demo-shell room-demo" data-model-ready={ready}><div className="demo-toolbar"><span className="live-label"><span/> LIVE 3D SCENE · INTERIOR</span><div className="toolbar-buttons"><button aria-pressed={first} onClick={()=>setFirst(!first)} disabled={!ready}>{first?'Orbit view':'First-person view'}</button><button aria-pressed={wire} onClick={()=>setWire(!wire)} disabled={!ready}>Wireframe</button><button aria-pressed={!lit} onClick={()=>setLit(!lit)} disabled={!ready}><Sun size={14}/> Light</button></div></div><div className="room-canvas">{supported?(load?<><Canvas frameloop="demand" dpr={[1,1.5]} camera={{position:first?[0,1.65,1.7]:[8,6,10],fov:55}} key={first?'first':'orbit'}><Suspense fallback={null}><RoomScene wire={wire} lit={lit} onInspect={setSelected} onReady={()=>setReady(true)}/></Suspense>{first?<FirstPersonLook/>:<OrbitControls enablePan enableZoom minDistance={2} maxDistance={32} target={[0,1,0]} maxPolarAngle={Math.PI/2.02}/>}</Canvas>{!ready&&<div className="model-loading" role="status">Loading interior model…</div>}</>:<div className="static-demo"><Box size={54}/><strong>Explore the interior</strong><p>Load your 3D model to rotate the furnished rooms and inspect individual objects. The room loads on demand and may take a moment.</p><button className="model-load-button" onClick={()=>setLoad(true)}>Load 3D interior</button></div>):<div className="static-demo"><Box size={54}/><strong>3D preview unavailable</strong><p>Try this demo in a browser with WebGL enabled.</p></div>}</div><div className="demo-footer"><span><Rotate3D size={15}/> {first?'Drag to look around · Select Orbit view to return':'Drag to rotate · Scroll to zoom · Click an object'}</span><span>Inspecting: <strong>{selected}</strong></span></div></div>
}
export function SpectrumDemo(){const [value,setValue]=useState(20);const label=value<20?'Physical world':value<45?'Augmented reality':value<72?'Mixed reality':'Virtual reality';return <div className="demo-shell spectrum-demo"><div className="spectrum-visual" style={{'--mix':value/100,'--mix-pct':`${value}%`} as React.CSSProperties}><div className="scene-window"><div className="scene-sun"/><div className="scene-building b1"/><div className="scene-building b2"/><div className="scene-ground"/><div className="virtual-orb">◇</div><div className="virtual-grid"/></div><div className="spectrum-label">{label}</div></div><div className="spectrum-control"><span>PHYSICAL</span><input aria-label="Reality to virtuality" type="range" min="0" max="100" value={value} onChange={e=>setValue(+e.target.value)}/><span>VIRTUAL</span></div><p>{value<20?'The environment is seen directly.':value<45?'Digital content appears over a view of the physical world.':value<72?'Digital content can respond to mapped physical space.':'The view is primarily a simulated environment.'}</p></div>}
export function ModeDemo(){const [mode,setMode]=useState<'AR'|'VR'>('AR');return <div className={`demo-shell mode-demo ${mode.toLowerCase()}`}><div className="mode-switch" role="group" aria-label="Experience mode"><button aria-pressed={mode==='AR'} onClick={()=>setMode('AR')}>AR view</button><button aria-pressed={mode==='VR'} onClick={()=>setMode('VR')}>VR view</button></div><div className="mode-scene"><div className="mode-backdrop"><div className="mode-window"/><div className="mode-table"/><div className="mode-vase"/></div><div className="mode-hologram"><span>01</span><div className="holo-cube">◇</div><small>SPATIAL MODEL</small></div></div><div className="demo-footer"><span>{mode==='AR'?'A digital model is placed in the physical scene.':'The surrounding scene is replaced by a simulated world.'}</span><strong>{mode} MODE</strong></div></div>}
export function StereoDemo(){
 const [separation,setSeparation]=useState(32);
 return <div className="demo-shell stereo-demo">
  <div className="demo-guidance"><strong>Try it</strong><span>Move the slider to 0, then toward 70. Compare where the diamond appears in each eye.</span></div>
  <div className="stereo-views">{['LEFT EYE','RIGHT EYE'].map((eye,i)=><div className="eye-view" key={eye}><span>{eye}</span><div className="eye-scene"><div className="eye-back"/><div className="eye-object" style={{transform:`translateX(${(i?1:-1)*separation/1.7}px) rotate(-12deg)`}}>◇</div><div className="eye-floor"/></div></div>)}</div>
  <div className="slider-row"><label htmlFor="eye-separation">Camera separation <strong>{separation} mm</strong></label><input id="eye-separation" type="range" min="0" max="70" value={separation} onChange={e=>setSeparation(+e.target.value)}/><div className="slider-endpoints"><span>0 mm · same view</span><span>70 mm · larger offset</span></div></div>
  <p className="demo-result" role="status">{separation===0?'Both views align. There is no left–right image offset.':`At ${separation} mm, the diamond appears in a different position for each eye.`}</p>
  <p className="demo-note">Your brain uses this difference as one depth cue. This illustration is not equivalent to viewing through a VR headset.</p>
 </div>
}

export function DofDemo(){
 const [six,setSix]=useState(false),[axis,setAxis]=useState('Yaw');
 const axes=['Pitch','Yaw','Roll','X translation','Y translation','Z translation'];
 const movement:Record<string,string>={Pitch:'Tilt your head up or down.',Yaw:'Turn your head left or right.',Roll:'Tilt your head toward either shoulder.','X translation':'Step left or right.','Y translation':'Move higher or lower.','Z translation':'Step forward or backward.'};
 return <div className="demo-shell dof-demo">
  <div className="demo-guidance"><strong>Try it</strong><span>Start with 3DoF. Switch to 6DoF to unlock movement through space.</span></div>
  <div className="dof-stage"><div className="axis-lines"><span>X</span><span>Y</span><span>Z</span></div><div className={`dof-headset axis-${axis.toLowerCase().replace(' ','-')}`}><div className="visor"><span>XR</span></div></div><div className="dof-caption">{movement[axis]}</div></div>
  <div className="dof-controls"><div className="mode-switch" role="group" aria-label="Tracking mode"><button aria-pressed={!six} onClick={()=>{setSix(false);setAxis('Yaw')}}>3DoF</button><button aria-pressed={six} onClick={()=>setSix(true)}>6DoF</button></div><div className="axis-buttons" role="group" aria-label="Head movement">{axes.map((a,i)=><button key={a} disabled={!six&&i>2} aria-pressed={axis===a} onClick={()=>setAxis(a)}>{a}</button>)}</div></div>
  <p className="demo-result" role="status"><Move3D size={18}/>{six?'6DoF tracks turning and changing position. Try a translation button.':'3DoF tracks turning only. Choose 6DoF to try changing position.'}</p>
 </div>
}
export function PlacementDemo(){const [position,setPosition]=useState({x:52,y:54}),[rotation,setRotation]=useState(0),[scale,setScale]=useState(1),[placed,setPlaced]=useState(false);return <div className="demo-shell placement-demo"><div className="placement-stage" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setPosition({x:Math.min(85,Math.max(15,(e.clientX-r.left)/r.width*100)),y:Math.min(72,Math.max(28,(e.clientY-r.top)/r.height*100))});setPlaced(true)}} role="button" tabIndex={0} aria-label="Place object on simulated surface" onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){setPlaced(true);e.preventDefault()}}}><div className="placement-wall"><div className="placement-frame"/></div><div className="placement-floor"/><div className="placement-grid"/><div className="placement-object" style={{left:`${position.x}%`,top:`${position.y}%`,transform:`translate(-50%,-50%) rotate(${rotation}deg) scale(${scale})`}}>◇</div><div className="placement-hint">{placed?'Object anchored in simulation':'Click the surface to place'}</div></div><div className="placement-controls"><label>Rotation <strong>{rotation}°</strong><input type="range" min="-180" max="180" value={rotation} onChange={e=>setRotation(+e.target.value)}/></label><label>Scale <strong>{scale.toFixed(1)}×</strong><input type="range" min="0.5" max="1.8" step="0.1" value={scale} onChange={e=>setScale(+e.target.value)}/></label><div className="move-controls"><span>Move</span><button aria-label="Move left" onClick={()=>setPosition(p=>({...p,x:Math.max(15,p.x-5)}))}>←</button><button aria-label="Move right" onClick={()=>setPosition(p=>({...p,x:Math.min(85,p.x+5)}))}>→</button><button aria-label="Move up" onClick={()=>setPosition(p=>({...p,y:Math.max(28,p.y-5)}))}>↑</button><button aria-label="Move down" onClick={()=>setPosition(p=>({...p,y:Math.min(72,p.y+5)}))}>↓</button></div></div><p className="demo-note"><ZoomIn size={15}/> Browser-based simulation; no camera tracking or real surface detection.</p></div>}
export default function Demo({kind}:{kind:'mode'|'room'|'stereo'|'dof'|'placement'|'spectrum'}){switch(kind){case'room':return <RoomDemo/>;case'stereo':return <StereoDemo/>;case'placement':return <PlacementDemo/>;case'spectrum':return <SpectrumDemo/>;case'mode':return <ModeDemo/>;case'dof':return <DofDemo/>}}
