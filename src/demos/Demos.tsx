import { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Box, Move3D, Rotate3D, Sun, ZoomIn } from 'lucide-react';

function webglAvailable(){try {const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'));}catch{return false}}
function RoomScene({wire,lit,onInspect}:{wire:boolean;lit:boolean;onInspect:(name:string)=>void}){
 const objects:{name:string;position:[number,number,number];size:[number,number,number];color:string}[]=[
  {name:'Table',position:[0,-.25,0],size:[1.8,.12,1.05],color:'#d6a46d'},
  {name:'Sofa',position:[-1.25,-.45,-1.15],size:[1.45,.5,.65],color:'#5289a2'},
  {name:'Display',position:[1.65,.3,-1.4],size:[.95,.65,.08],color:'#69d9df'},
  {name:'Spatial object',position:[0,.45,0],size:[.47,.47,.47],color:'#ffb17e'},
 ];
 return <><color attach="background" args={['#0b1c2c']}/><ambientLight intensity={lit?.75:.2}/>{lit&&<pointLight position={[1,3,2]} intensity={28} color="#a8f4ff"/>}<mesh position={[0,-.84,0]} onClick={()=>onInspect('Floor')}><boxGeometry args={[5,.12,5]}/><meshStandardMaterial color="#254456" wireframe={wire}/></mesh><mesh position={[0,.65,-2.5]}><boxGeometry args={[5,3,.1]}/><meshStandardMaterial color="#183246" wireframe={wire}/></mesh><mesh position={[-2.5,.65,0]}><boxGeometry args={[.1,3,5]}/><meshStandardMaterial color="#1a394a" wireframe={wire}/></mesh>{objects.map(o=><mesh key={o.name} position={o.position} onClick={(e:ThreeEvent<MouseEvent>)=>{e.stopPropagation();onInspect(o.name)}}><boxGeometry args={o.size}/><meshStandardMaterial color={o.color} wireframe={wire}/></mesh>)}<gridHelper args={[5,10,'#3a7887','#24475a']} position={[0,-.77,0]}/></>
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
export function RoomDemo(){const [wire,setWire]=useState(false),[lit,setLit]=useState(true),[first,setFirst]=useState(false),[selected,setSelected]=useState('Spatial object');const supported=useMemo(webglAvailable,[]);
 return <div className="demo-shell room-demo"><div className="demo-toolbar"><span className="live-label"><span/> LIVE 3D SCENE</span><div className="toolbar-buttons"><button aria-pressed={first} onClick={()=>setFirst(!first)}>{first?'Orbit view':'First-person view'}</button><button aria-pressed={wire} onClick={()=>setWire(!wire)}>Wireframe</button><button aria-pressed={!lit} onClick={()=>setLit(!lit)}><Sun size={14}/> Light</button></div></div><div className="room-canvas">{supported?<Suspense fallback={<div className="static-demo">Loading 3D scene…</div>}><Canvas camera={{position:first?[0,.2,1.8]:[4,2.7,4],fov:55}} key={first?'first':'orbit'}><RoomScene wire={wire} lit={lit} onInspect={setSelected}/>{first?<FirstPersonLook/>:<OrbitControls enablePan enableZoom minDistance={1} maxDistance={11} target={[0,0,0]} maxPolarAngle={Math.PI/2.1}/>}</Canvas></Suspense>:<div className="static-demo"><Box size={54}/><strong>3D preview unavailable</strong><p>A virtual room is built from geometry, materials, lighting, and a camera. Try this demo in a browser with WebGL enabled.</p></div>}</div><div className="demo-footer"><span><Rotate3D size={15}/> {first?'Drag to look around · Select Orbit view to return':'Drag to rotate · Scroll to zoom · Click an object'}</span><span>Inspecting: <strong>{selected}</strong></span></div></div>
}
export function SpectrumDemo(){const [value,setValue]=useState(20);const label=value<20?'Physical world':value<45?'Augmented reality':value<72?'Mixed reality':'Virtual reality';return <div className="demo-shell spectrum-demo"><div className="spectrum-visual" style={{'--mix':value/100,'--mix-pct':`${value}%`} as React.CSSProperties}><div className="scene-window"><div className="scene-sun"/><div className="scene-building b1"/><div className="scene-building b2"/><div className="scene-ground"/><div className="virtual-orb">◇</div><div className="virtual-grid"/></div><div className="spectrum-label">{label}</div></div><div className="spectrum-control"><span>PHYSICAL</span><input aria-label="Reality to virtuality" type="range" min="0" max="100" value={value} onChange={e=>setValue(+e.target.value)}/><span>VIRTUAL</span></div><p>{value<20?'The environment is seen directly.':value<45?'Digital content appears over a view of the physical world.':value<72?'Digital content can respond to mapped physical space.':'The view is primarily a simulated environment.'}</p></div>}
export function ModeDemo(){const [mode,setMode]=useState<'AR'|'VR'>('AR');return <div className={`demo-shell mode-demo ${mode.toLowerCase()}`}><div className="mode-switch" role="group" aria-label="Experience mode"><button aria-pressed={mode==='AR'} onClick={()=>setMode('AR')}>AR view</button><button aria-pressed={mode==='VR'} onClick={()=>setMode('VR')}>VR view</button></div><div className="mode-scene"><div className="mode-backdrop"><div className="mode-window"/><div className="mode-table"/><div className="mode-vase"/></div><div className="mode-hologram"><span>01</span><div className="holo-cube">◇</div><small>SPATIAL MODEL</small></div></div><div className="demo-footer"><span>{mode==='AR'?'A digital model is placed in the physical scene.':'The surrounding scene is replaced by a simulated world.'}</span><strong>{mode} MODE</strong></div></div>}
export function StereoDemo(){const [separation,setSeparation]=useState(32);return <div className="demo-shell stereo-demo"><div className="stereo-views">{['LEFT EYE','RIGHT EYE'].map((eye,i)=><div className="eye-view" key={eye}><span>{eye}</span><div className="eye-scene"><div className="eye-back"/><div className="eye-object" style={{transform:`translateX(${(i?1:-1)*separation/3}px) rotate(-12deg)`}}>◇</div><div className="eye-floor"/></div></div>)}</div><div className="slider-row"><label htmlFor="eye-separation">Camera separation <strong>{separation} mm</strong></label><input id="eye-separation" type="range" min="0" max="70" value={separation} onChange={e=>setSeparation(+e.target.value)}/></div><p className="demo-note">Notice the offset between views. Your brain uses this difference as one depth cue. This illustration is not equivalent to viewing through a VR headset.</p></div>}
export function DofDemo(){const [six,setSix]=useState(true),[axis,setAxis]=useState('Yaw');const axes=['Pitch','Yaw','Roll','X translation','Y translation','Z translation'];return <div className="demo-shell dof-demo"><div className="dof-stage"><div className="axis-lines"><span>X</span><span>Y</span><span>Z</span></div><div className={`dof-headset axis-${axis.toLowerCase().replace(' ','-')}`}><div className="visor"><span>XR</span></div></div><div className="dof-caption">{axis}{axis.includes('translation')?' moves the headset through space.':' rotates the headset around an axis.'}</div></div><div className="dof-controls"><div className="mode-switch"><button aria-pressed={!six} onClick={()=>{setSix(false);setAxis('Yaw')}}>3DoF</button><button aria-pressed={six} onClick={()=>setSix(true)}>6DoF</button></div><div className="axis-buttons">{axes.map((a,i)=><button key={a} disabled={!six&&i>2} aria-pressed={axis===a} onClick={()=>setAxis(a)}>{a}</button>)}</div></div><p className="demo-note"><Move3D size={16}/> 3DoF tracks rotation. 6DoF also tracks movement along X, Y, and Z.</p></div>}
export function PlacementDemo(){const [position,setPosition]=useState({x:52,y:54}),[rotation,setRotation]=useState(0),[scale,setScale]=useState(1),[placed,setPlaced]=useState(false);return <div className="demo-shell placement-demo"><div className="placement-stage" onClick={e=>{const r=e.currentTarget.getBoundingClientRect();setPosition({x:Math.min(85,Math.max(15,(e.clientX-r.left)/r.width*100)),y:Math.min(72,Math.max(28,(e.clientY-r.top)/r.height*100))});setPlaced(true)}} role="button" tabIndex={0} aria-label="Place object on simulated surface" onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){setPlaced(true);e.preventDefault()}}}><div className="placement-wall"><div className="placement-frame"/></div><div className="placement-floor"/><div className="placement-grid"/><div className="placement-object" style={{left:`${position.x}%`,top:`${position.y}%`,transform:`translate(-50%,-50%) rotate(${rotation}deg) scale(${scale})`}}>◇</div><div className="placement-hint">{placed?'Object anchored in simulation':'Click the surface to place'}</div></div><div className="placement-controls"><label>Rotation <strong>{rotation}°</strong><input type="range" min="-180" max="180" value={rotation} onChange={e=>setRotation(+e.target.value)}/></label><label>Scale <strong>{scale.toFixed(1)}×</strong><input type="range" min="0.5" max="1.8" step="0.1" value={scale} onChange={e=>setScale(+e.target.value)}/></label><div className="move-controls"><span>Move</span><button aria-label="Move left" onClick={()=>setPosition(p=>({...p,x:Math.max(15,p.x-5)}))}>←</button><button aria-label="Move right" onClick={()=>setPosition(p=>({...p,x:Math.min(85,p.x+5)}))}>→</button><button aria-label="Move up" onClick={()=>setPosition(p=>({...p,y:Math.max(28,p.y-5)}))}>↑</button><button aria-label="Move down" onClick={()=>setPosition(p=>({...p,y:Math.min(72,p.y+5)}))}>↓</button></div></div><p className="demo-note"><ZoomIn size={15}/> Browser-based simulation; no camera tracking or real surface detection.</p></div>}
export default function Demo({kind}:{kind:'mode'|'room'|'stereo'|'dof'|'placement'|'spectrum'}){switch(kind){case'room':return <RoomDemo/>;case'stereo':return <StereoDemo/>;case'placement':return <PlacementDemo/>;case'spectrum':return <SpectrumDemo/>;case'mode':return <ModeDemo/>;case'dof':return <DofDemo/>}}
