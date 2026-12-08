import { lesson01, type LessonSection } from './lesson01';
import { hardwareLesson, trackingLesson, vrPipelineLesson, arPipelineLesson, perceptionLesson, reviewLesson, type WeekLessonSection } from './week01';
export type LessonMeta = { id: string; week: number; order: number; title: string; duration: number; description: string; available: boolean; content?:LessonSection[]|WeekLessonSection[]; objectives?:string[] };
export const weeks = [
  { number: 1, title: 'AR/VR Fundamentals', theme: 'Foundations', objective: 'Explain the technologies, the hardware, and the human factors behind immersive experiences.' },
  { number: 2, title: '3D Geometry & Spatial Computing', theme: 'Space', objective: 'Work with coordinate systems, transforms, 3D assets, and spatial data.' },
  { number: 3, title: 'AR/VR Application Development', theme: 'Build', objective: 'Prototype interaction, rendering, and application workflows.' },
  { number: 4, title: 'Research & Experimentation', theme: 'Investigate', objective: 'Frame a question, design an experiment, and communicate findings.' },
];
export const lessons: LessonMeta[] = [
  { id:'introduction-to-immersive-technologies', week:1, order:1, title:'Introduction to Immersive Technologies', duration:28, description:'A field guide to AR, VR, MR, and XR—and the questions researchers ask about them.', available:true, content:lesson01 },
  { id:'hardware-and-headsets', week:1, order:2, title:'Hardware and VR Headsets', duration:22, description:'Displays, optics, sensors, and the devices that bring virtual worlds to life.', available:true, content:hardwareLesson, objectives:['Identify the major parts of a VR headset.','Explain how displays, optics, and tracking affect the view.','Compare device choices using task and user needs.'] },
  { id:'tracking-and-degrees-of-freedom', week:1, order:3, title:'Tracking and Degrees of Freedom', duration:20, description:'How systems estimate orientation and position in space.', available:true, content:trackingLesson, objectives:['Distinguish 3DoF from 6DoF motion.','Explain why pose is relative to a reference space.','Describe common sources of tracking error.'] },
  { id:'how-virtual-reality-works', week:1, order:4, title:'How Virtual Reality Works', duration:24, description:'A closer look at the real-time VR pipeline.', available:true, content:vrPipelineLesson, objectives:['Trace a VR frame from motion to display.','Explain stereo views and motion-to-photon latency.','Plan a performance check on target hardware.'] },
  { id:'how-augmented-reality-works', week:1, order:5, title:'How Augmented Reality Works', duration:24, description:'Tracking, mapping, anchors, and believable overlays.', available:true, content:arPipelineLesson, objectives:['Describe the AR sensing and rendering loop.','Explain planes, anchors, and registration.','Design a recovery flow for tracking loss.'] },
  { id:'human-perception-and-immersion', week:1, order:6, title:'Human Perception and Immersion', duration:25, description:'Perception, presence, comfort, and human-centered design.', available:true, content:perceptionLesson, objectives:['Name several depth and spatial cues.','Distinguish system features from reported presence.','Include comfort and accessibility in an evaluation.'] },
  { id:'weekly-review', week:1, order:7, title:'Weekly Review and Discussion', duration:18, description:'Connect the concepts and discuss open questions.', available:true, content:reviewLesson, objectives:['Connect hardware, tracking, rendering, and perception.','Choose an appropriate medium for a task.','Frame a testable Week 01 research question.'] },
  { id:'coordinates-and-transforms', week:2, order:1, title:'Coordinates and Transforms', duration:26, description:'Make sense of position, rotation, and scale in 3D.', available:false },
  { id:'meshes-materials-and-light', week:2, order:2, title:'Meshes, Materials and Light', duration:25, description:'The building blocks of a rendered scene.', available:false },
  { id:'spatial-mapping', week:2, order:3, title:'Spatial Mapping', duration:24, description:'Represent and reason about physical space.', available:false },
  { id:'interactive-scene-design', week:3, order:1, title:'Interactive Scene Design', duration:27, description:'Create a useful spatial interaction prototype.', available:false },
  { id:'performance-and-comfort', week:3, order:2, title:'Performance and Comfort', duration:25, description:'Build for responsiveness and human comfort.', available:false },
  { id:'research-methods', week:4, order:1, title:'Research Methods for XR', duration:29, description:'Turn an idea into a testable study.', available:false },
  { id:'experiments-and-evidence', week:4, order:2, title:'Experiments and Evidence', duration:30, description:'Measure outcomes and interpret results carefully.', available:false },
];
export const firstLesson = lessons[0];
