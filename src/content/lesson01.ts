import summary from './lesson01-summary.md?raw';
export type LessonBlock =
  | { type:'text'; heading?:string; body:string[] }
  | { type:'markdown'; source:string }
  | { type:'image'; src:string; alt:string; caption:string }
  | { type:'video'; src:string; title:string; caption:string; poster?:string }
  | { type:'youtube'; id:string; title:string; caption:string }
  | { type:'video-placeholder'; title:string; prompt:string }
  | { type:'expander'; heading:string; summary:string; body:string }
  | { type:'checkpoint'; heading:string; question:string; options:string[]; correct:number; explanation:string }
  | { type:'diagram'; heading:string; kind:'pipeline'|'tracking'|'mr'; caption:string }
  | { type:'demo'; heading:string; kind:'mode'|'room'|'stereo'|'dof'|'placement'|'spectrum'; intro:string }
  | { type:'comparison'; heading:string }
  | { type:'cases'; heading:string }
  | { type:'activity'; heading:string; steps:string[] }
  | { type:'callout'; heading:string; body:string }
  | { type:'references'; heading:string; items:{label:string;url:string; note:string}[] };
export type LessonSection = { id:string; eyebrow:string; title:string; lead:string; blocks:LessonBlock[] };
export const lesson01: LessonSection[] = [
  { id:'evolution', eyebrow:'01 / The shift', title:'From windows to worlds', lead:'For decades, computing lived inside a rectangle. Immersive computing asks what happens when digital information shares the space around us.', blocks:[
    {type:'text', heading:'What changed?', body:['Desktop computing puts information in windows and asks us to point with a cursor. Mobile computing moves those windows into our hands and adds cameras, location, and touch. Immersive computing treats position, direction, depth, and the surrounding environment as part of the interface.','The goal is not to replace every screen. A spreadsheet is often better on a laptop. Spatial interfaces become useful when understanding scale, movement, physical context, or embodied practice matters.']},
    {type:'youtube', id:'Xe1WbZINhkk', title:'What is Spatial Computing? How it Differs From AR and VR', caption:'Watch the video, then consider what changes when information moves beyond a flat screen.'},
    {type:'diagram', heading:'A changing relationship with information', kind:'pipeline', caption:'Each step adds new ways for computers to sense and respond to human context.'},
    {type:'callout', heading:'A useful mental model', body:'Ask three questions of any experience: What can the system sense? What does it render? How can a person act on it?'},
  ]},
  { id:'vr', eyebrow:'02 / Virtual reality', title:'Enter a simulated place', lead:'VR replaces the view of the physical world with a computer-generated environment that responds as you move.', blocks:[
    {type:'text', heading:'What is VR, and why use it?', body:['A head-mounted display presents an image to each eye. Head tracking updates the virtual camera when you rotate or move. Real-time rendering creates new images quickly enough to keep the scene responsive. Together, these cues can produce presence: the subjective feeling of being in a place.','Stereoscopic views provide binocular disparity, one cue our visual system uses to estimate depth. Controllers, hand tracking, gaze, and body movement let users act inside the scene. Good VR combines these signals consistently; a convincing picture alone is not enough.']},
    {type:'youtube', id:'Gdja6lxM610', title:'Virtual reality — video', caption:'Watch the video, then identify how a headset responds when its wearer moves.'},
    {type:'image', src:`${import.meta.env.BASE_URL}images/vr-training.png`, alt:'Conceptual illustration of a student practicing a machine task with a VR headset', caption:'Conceptual image: VR training can make hazardous scenarios repeatable. Its effectiveness still needs to be measured.'},
    {type:'demo', heading:'See how head movement changes the view', kind:'room', intro:'Explore a small 3D room. Orbit, zoom, inspect objects, and switch rendering settings to see what the computer has to update.'},
    {type:'youtube', id:'QGYQgoyJzbU', title:'How we see depth with two eyes', caption:'Watch for the difference between depth cues from one eye and cues that depend on both eyes.'},
    {type:'expander', heading:'Technical layer: the rendering loop', summary:'What must happen between head movement and the next image?', body:'Sensors estimate the headset pose. The application updates the virtual camera, simulates the scene, and renders a new view for each eye. The display presents those views. Delay anywhere in this loop can make the world seem to lag behind movement, which is one reason latency and stable frame rates matter for comfort.'},
    {type:'checkpoint', heading:'Pause and reason', question:'If you turn your head but the virtual camera does not update, which part of the VR experience breaks first?', options:['The view no longer follows your motion','The room becomes a physical space','The display gains more resolution'], correct:0, explanation:'Head tracking keeps the view aligned with movement. Without it, the visual scene feels disconnected from the user.'},
    {type:'text', heading:'Where is it used—and what gets in the way?', body:['VR can support hazardous-task training, architecture walkthroughs, motor-skill practice, remote collaboration, and games. Its advantage is control: the environment and events can be repeated, varied, and measured.','Limitations include display resolution, headset weight, cost, accessibility, motion discomfort, and the need to maintain low latency and stable frame rates. A training simulation also needs evidence that performance transfers to the real world.']},
    {type:'youtube', id:'jZr5KK7Z3bM', title:'Degrees of freedom in VR', caption:'Watch how rotation and movement through space differ, then explain what 6DoF adds to 3DoF.'},
  ]},
  { id:'ar', eyebrow:'03 / Augmented reality', title:'Add information to place', lead:'AR combines a view of the physical world with digital content registered to that world.', blocks:[
    {type:'text', heading:'How does an overlay stay put?', body:['A phone or headset estimates its motion from camera images and sensors. The system may detect a printed marker, or it may track visual features in the surroundings without a marker. Surface detection estimates planes such as a table or floor. A spatial anchor records where a virtual object belongs so it can appear stable as the camera moves.','On phones, the physical world is usually seen through a camera feed. Optical see-through devices let light from the world pass through a display. Neither makes an object truly physical; the system must continually estimate geometry, lighting, and motion to make the overlay believable.']},
    {type:'demo', heading:'Place a seat in a room', kind:'placement', intro:'Load the seat model, click the floor to place it, then move, rotate, and scale it. This browser simulation does not use your camera or perform real AR tracking.'},
    {type:'diagram', heading:'The AR placement loop', kind:'tracking', caption:'Sense the scene → estimate pose and surface → anchor the object → render the updated view.'},
    {type:'expander', heading:'Technical layer: markerless tracking', summary:'How can AR work without a printed marker?', body:'The camera observes stable visual features across frames while inertial sensors estimate motion. The system combines these signals to estimate camera pose and build a sparse model of the environment. It can then detect a plane, create an anchor, and render the object from the updated viewpoint. Uniform or reflective surfaces provide fewer reliable features, so the estimate may drift.'},
    {type:'checkpoint', heading:'Pause and reason', question:'Why might a virtual object drift on a plain white table?', options:['The system has too few reliable visual features to track','The object is too colorful','XR only works outdoors'], correct:0, explanation:'A low-texture surface can make it difficult to estimate camera movement and maintain a stable anchor.'},
    {type:'text', heading:'Where does AR help?', body:['AR can put assembly instructions beside a machine, visualize a proposed building at its site, or make anatomical structures easier to discuss. It helps when information is more useful near the thing it describes.','Tracking can drift; glossy, blank, or poorly lit surfaces are difficult to understand. Small displays, occlusion errors, battery limits, and social acceptability also shape what works outside a laboratory.']},
  ]},
  { id:'mr', eyebrow:'04 / Mixed reality', title:'When worlds interact', lead:'Mixed reality describes experiences in which virtual content responds to the structure and behavior of a physical environment.', blocks:[
    {type:'text', heading:'More than an overlay', body:['Spatial mapping gives a system a model of walls, floors, and objects. Occlusion can make a virtual object disappear correctly behind a real one. Environmental awareness can adjust lighting or collision behavior. Physical interaction can let a virtual ball bounce from a real table.','The boundary between advanced AR and MR is not universally defined. Instead of arguing about labels, describe what the system senses and what the digital content can do with that information.']},
    {type:'diagram', heading:'A room the system can reason about', kind:'mr', caption:'Spatial understanding allows digital content to respond to real geometry.'},
  ]},
  { id:'xr', eyebrow:'05 / Extended reality', title:'One spectrum, many experiences', lead:'XR is an umbrella term for technologies that blend or replace our view of reality.', blocks:[
    {type:'youtube', id:'W5QUBDGk7J8', title:'The reality–virtuality continuum', caption:'Watch how physical, augmented, mixed, and virtual experiences relate along a continuum.'},
    {type:'demo', heading:'Switch between AR and VR', kind:'mode', intro:'Compare digital content placed in a physical scene with a scene that replaces the physical view.'},
    {type:'comparison', heading:'Compare the technologies'},
  ]},
  { id:'applications', eyebrow:'06 / In practice', title:'Where XR earns its place', lead:'A good application starts with a real problem, then asks whether a spatial experience helps solve it.', blocks:[
    {type:'youtube', id:'LBlMs4G-LR8', title:'XR in practice — video', caption:'Watch the video, then compare its examples with the applications below.'},
    {type:'cases', heading:'Seven contexts, seven tradeoffs'},
    {type:'activity', heading:'Try a technology fit check', steps:['Choose one task from your field that is difficult to explain, practice, or visualize.','Identify what the learner needs to see or do in physical space.','Choose AR, VR, MR, or a conventional screen and justify the choice.','Name one measurable benefit and one limitation you would test.']},
  ]},
  { id:'research', eyebrow:'07 / Research lens', title:'Ask questions that can be tested', lead:'Building an XR experience and studying its effects are related, but they answer different questions.', blocks:[
    {type:'text', heading:'From idea to experiment', body:['A development question asks how to make something: “How can we add object placement?” A research question asks what happens under defined conditions: “How accurately can users place an object when tracking quality changes?”','Start with a problem, define a variable you change, and choose an outcome you can measure. A hypothesis is a prediction you can test, not a fact. Plan how to compare conditions, reduce confounding factors, and report uncertainty and limitations.']},
    {type:'callout', heading:'Four questions worth investigating', body:'Does VR improve knowledge retention? How does polygon reduction affect perceived realism? How accurate is AR object placement? How does rendering latency affect user comfort? These are proposed research questions, not established findings. Each needs a defined task, participants, measurements, and comparison.'},
    {type:'activity', heading:'Design a small study', steps:['Write one focused research question about an XR experience.','State your independent variable, such as headset latency or the level of visual detail.','Choose a measurable dependent variable, such as task time, placement error, or a comfort rating.','Write a hypothesis and one alternative explanation.','Describe a feasible comparison and a limitation.']},
    {type:'markdown', source:summary},
    {type:'references', heading:'Continue exploring', items:[
      {label:'The Virtual Reality Book', url:'https://www.morganclaypool.com/doi/abs/10.2200/S00683ED1V01Y201509HCI031', note:'Jason Jerald, 2015. Human-centered VR design and engineering.'},
      {label:'A Survey of Augmented Reality', url:'https://www.cs.unc.edu/~azuma/ARpresence.pdf', note:'Ronald Azuma, 1997. A foundational technical survey.'},
      {label:'Reality–Virtuality Continuum', url:'https://doi.org/10.1117/12.197321', note:'Milgram and Kishino, 1994. A framework for mixed reality displays.'},
      {label:'XR Accessibility', url:'https://www.w3.org/TR/xaur/', note:'W3C guidance on accessible immersive experiences.'},
    ]},
  ]},
];
