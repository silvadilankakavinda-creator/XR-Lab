import { lazy, Suspense, useEffect, useState, type CSSProperties } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Check, ChevronDown, Clock3, FlaskConical, Play } from 'lucide-react';
import { lessons } from '../content/registry';
import { type LessonBlock } from '../content/lesson01';
import { questions as introductionQuestions } from '../content/questions';
import { week01Questions } from '../content/week01Questions';
import { useProgress, useStoredState } from '../lib/storage';
import Assessment from '../components/Assessment';
import Reveal from '../components/Reveal';
import StudyTools from '../components/StudyTools';
import YouTubeBlock from '../components/YouTubeBlock';

const Demo = lazy(() => import('../demos/Demos'));
const cases = [
  ['Education','Make invisible or distant concepts explorable.','A virtual field trip can offer access, but learning transfer and device access need evaluation.'],
  ['Healthcare','Practice procedures and discuss 3D anatomy safely.','Clinical accuracy, oversight, and patient safety are essential.'],
  ['Architecture','Experience scale and layout before construction.','A convincing visualization can still misrepresent light, materials, or cost.'],
  ['Gaming','Create embodied play and new forms of interaction.','Comfort, inclusive controls, and play-space safety matter.'],
  ['Industrial maintenance','Place guidance beside the equipment being serviced.','Tracking reliability and information overload can affect work quality.'],
  ['Training simulations','Rehearse rare or hazardous events repeatedly.','Performance in a simulation must be checked against real-world performance.'],
  ['Tourism','Explore remote sites and interpret places in context.','A digital visit may miss social, sensory, and cultural dimensions.'],
];
const comparison = [
  ['Physical world','Visible through camera or optics','Mostly replaced','Visible and spatially mapped'],
  ['Typical hardware','Phone, tablet, or headset','Head-mounted display and controllers','Spatial headset with sensing'],
  ['Interaction','Touch, gestures, or gaze','Head, hand, and controller input','Gestures, gaze, voice, and physical space'],
  ['Immersion','Low to medium','High','Medium to high'],
  ['Spatial awareness','Tracking and anchors','Virtual scene tracking','Mapping, occlusion, and anchors'],
  ['Compute needs','Tracking plus rendering','High-rate stereo rendering','Tracking, mapping, and rendering'],
  ['Strength / limit','Contextual guidance / tracking drift','Controlled simulation / isolation and comfort','World-aware interaction / complexity and cost'],
];

function Diagram({kind,caption}:{kind:'pipeline'|'tracking'|'mr';caption:string}) {
  const steps = kind === 'pipeline' ? ['DESKTOP','MOBILE','SPATIAL'] : kind === 'tracking' ? ['SENSE','ESTIMATE','ANCHOR','RENDER'] : ['MAP ROOM','UNDERSTAND DEPTH','RESPOND'];
  return <figure className={`lesson-diagram diagram-${kind}`}><div className="diagram-flow">{steps.map((step,index) => <div className="diagram-node" key={step}><span>0{index+1}</span><div className="diagram-glyph">{kind === 'pipeline' ? ['▣','▤','◇'][index] : kind === 'tracking' ? ['◉','⌖','◇','▱'][index] : ['▦','◈','◇'][index]}</div><strong>{step}</strong></div>)}</div><figcaption>{caption}</figcaption></figure>;
}
function renderInline(source:string) { return source.split(/(\*\*[^*]+\*\*)/g).map((part,index) => part.startsWith('**') ? <strong key={index}>{part.slice(2,-2)}</strong> : part); }
function MarkdownBlock({source}:{source:string}) { return <div className="lesson-text-block markdown-block">{source.trim().split(/\n\s*\n/).map((paragraph,index) => paragraph.startsWith('### ') ? <h3 key={index}>{renderInline(paragraph.slice(4))}</h3> : <p key={index}>{renderInline(paragraph)}</p>)}</div>; }
function Checkpoint({question,options,correct,explanation}:{question:string;options:string[];correct:number;explanation:string}) {
  const [answer,setAnswer] = useState<number|null>(null);
  return <div className="checkpoint-block"><span>KNOWLEDGE CHECKPOINT</span><h4>{question}</h4><div className="checkpoint-options">{options.map((option,index) => <button key={option} aria-pressed={answer===index} onClick={() => setAnswer(index)}>{option}</button>)}</div>{answer !== null && <p role="status"><strong>{answer === correct ? 'Exactly.' : 'Think again.'}</strong> {explanation}</p>}</div>;
}
function VideoPlaceholder({title,prompt}:{title:string;prompt:string}) {
  return <aside className="lesson-video-placeholder" aria-label={`Video placeholder: ${title}`}><div className="lesson-video-placeholder-frame"><Play size={40} aria-hidden="true"/><span>VIDEO TO BE ADDED</span></div><div className="lesson-video-placeholder-copy"><span>WATCH & REFLECT / COMING LATER</span><h3>{title}</h3><p>{prompt}</p></div></aside>;
}
function Block({block}:{block:LessonBlock}) {
  switch (block.type) {
    case 'markdown': return <MarkdownBlock source={block.source}/>;
    case 'image': return <figure className="lesson-image"><img src={block.src} alt={block.alt} loading="lazy"/><figcaption>{block.caption}</figcaption></figure>;
    case 'video': return <figure className="lesson-video"><video controls preload="none" poster={block.poster} aria-label={block.title}><source src={block.src}/></video><figcaption>{block.caption}</figcaption></figure>;
    case 'youtube': return <YouTubeBlock id={block.id} title={block.title} caption={block.caption}/>;
    case 'video-placeholder': return <VideoPlaceholder title={block.title} prompt={block.prompt}/>;
    case 'expander': return <details className="expander-block"><summary><span>GO DEEPER</span><strong>{block.heading}</strong><small>{block.summary}</small></summary><p>{block.body}</p></details>;
    case 'checkpoint': return <Checkpoint question={block.question} options={block.options} correct={block.correct} explanation={block.explanation}/>;
    case 'text': return <div className="lesson-text-block">{block.heading && <h3>{block.heading}</h3>}{block.body.map(paragraph => <p key={paragraph}>{paragraph}</p>)}</div>;
    case 'diagram': return <div className="lesson-wide-block"><div className="block-heading"><span>VISUAL EXPLAINER</span><h3>{block.heading}</h3></div><Diagram kind={block.kind} caption={block.caption}/></div>;
    case 'demo': return <div className="lesson-wide-block"><div className="block-heading"><span>INTERACTIVE / TRY IT</span><h3>{block.heading}</h3><p>{block.intro}</p></div><Suspense fallback={<div className="demo-loading">Loading interactive demonstration…</div>}><Demo kind={block.kind}/></Suspense></div>;
    case 'comparison': return <div className="lesson-wide-block comparison-block"><div className="block-heading"><span>FIELD GUIDE</span><h3>{block.heading}</h3></div><div className="comparison-scroll"><table><thead><tr><th>DIMENSION</th><th>AR</th><th>VR</th><th>MR</th></tr></thead><tbody>{comparison.map(row => <tr key={row[0]}>{row.map((value,index) => index === 0 ? <th key={value}>{value}</th> : <td key={value}>{value}</td>)}</tr>)}</tbody></table></div></div>;
    case 'cases': return <div className="lesson-wide-block"><div className="block-heading"><span>CASE STUDIES</span><h3>{block.heading}</h3></div><div className="case-grid">{cases.map((item,index) => <article className="case-item" key={item[0]}><span>0{index+1} / APPLICATION</span><h4>{item[0]}</h4><p>{item[1]}</p><small>{item[2]}</small></article>)}</div></div>;
    case 'activity': return <div className="activity-block"><span><FlaskConical size={17}/> PRACTICAL ACTIVITY</span><h3>{block.heading}</h3><ol>{block.steps.map(step => <li key={step}>{step}</li>)}</ol><Link to="/notebook">Record your thinking <ArrowUpRight size={16}/></Link></div>;
    case 'callout': return <aside className="lesson-callout"><span>KEEP IN MIND</span><h3>{block.heading}</h3><p>{block.body}</p></aside>;
    case 'references': return <div className="references-block"><h3>{block.heading}</h3><ul>{block.items.map(item => <li key={item.url}><a href={item.url} target="_blank" rel="noreferrer">{item.label} <ArrowUpRight size={14}/></a><span>{item.note}</span></li>)}</ul></div>;
  }
}

export default function Lesson() {
  const {id} = useParams();
  const [progress,setProgress] = useProgress();
  const [textScale,setTextScale] = useStoredState<number>('xr-lab-reading-size-v1',1);
  const [reading,setReading] = useState(0);
  const [tocOpen,setTocOpen] = useState(false);
  useEffect(() => {
    const update = () => { const height = document.documentElement.scrollHeight - innerHeight; setReading(height > 0 ? Math.min(100,Math.round(scrollY / height * 100)) : 0); };
    update();
    window.addEventListener('scroll',update,{passive:true});
    return () => window.removeEventListener('scroll',update);
  },[id]);
  const active = lessons.find(lesson => lesson.id === id);
  const sections = active?.content;
  if (!active || !active.available || !sections) return <div className="not-found"><h1>Lesson coming soon.</h1><Link to="/curriculum">Return to curriculum</Link></div>;
  const done = progress.completed.includes(active.id);
  const currentIndex = lessons.findIndex(lesson => lesson.id === active.id);
  const nextLesson = lessons.slice(currentIndex + 1).find(lesson => lesson.available);
  const assessmentQuestions = active.id === lessons[0].id ? introductionQuestions : week01Questions[active.id];
  const objectives = active.objectives ?? ['Explain AR, VR, MR, and XR in your own words.','Describe how tracking, rendering, and perception shape an experience.','Compare appropriate uses and limitations.','Frame a testable XR research question.'];
  const lessonHref = import.meta.env.BASE_URL === '/' ? `/lesson/${active.id}` : `${import.meta.env.BASE_URL}#/lesson/${active.id}`;

  return <>
    <div className="reading-progress" style={{width:`${reading}%`}}/>
    <div className="lesson-hero"><div className="lesson-hero-art"/><div className="lesson-hero-shade"/><div className="section-container lesson-hero-content"><Link to="/curriculum" className="back-link"><ArrowLeft size={15}/> BACK TO CURRICULUM</Link><div className="lesson-hero-copy"><p className="section-kicker">WEEK 0{active.week} / LESSON 0{active.order}</p><h1>{active.title}</h1><p>{active.id === lessons[0].id ? 'Before we build new worlds, we need a language for understanding them.' : active.description}</p><div className="lesson-meta"><span><Clock3 size={16}/> {active.duration} MIN READ</span><span><BookOpen size={16}/> {sections.length} CHAPTERS</span><span>BEGINNER → RESEARCH</span></div></div></div></div>
    <div className="lesson-objectives"><div className="section-container objectives-grid"><span>BY THE END, YOU CAN</span><ul>{objectives.map(objective => <li key={objective}>{objective}</li>)}</ul></div></div>
    <div className="section-container lesson-layout"><aside className="lesson-sidebar"><button className="toc-toggle" onClick={() => setTocOpen(!tocOpen)} aria-expanded={tocOpen}>IN THIS LESSON <ChevronDown size={16}/></button><nav className={tocOpen ? 'toc open' : 'toc'} aria-label="Lesson contents"><span>IN THIS LESSON</span>{sections.map((section,index) => <a key={section.id} href={lessonHref} onClick={event => {event.preventDefault();document.getElementById(section.id)?.scrollIntoView({behavior:'smooth'});setTocOpen(false);}}><small>{String(index+1).padStart(2,'0')}</small>{section.title}</a>)}<a href={lessonHref} onClick={event => {event.preventDefault();document.getElementById('assessment')?.scrollIntoView({behavior:'smooth'});setTocOpen(false);}}><small>{String(sections.length+1).padStart(2,'0')}</small>Knowledge check</a></nav><div className="text-size-control" role="group" aria-label="Lesson text size"><span>READING TEXT SIZE</span><div><button type="button" aria-label="Decrease lesson text size" disabled={textScale <= 1} onClick={() => setTextScale(current => Math.max(1,Math.round((current-.1)*10)/10))}>A-</button><strong>{Math.round(textScale*100)}%</strong><button type="button" aria-label="Increase lesson text size" disabled={textScale >= 1.3} onClick={() => setTextScale(current => Math.min(1.3,Math.round((current+.1)*10)/10))}>A+</button></div></div><div className="reading-indicator"><span>READING PROGRESS</span><strong>{reading}%</strong><div className="progress-track"><span style={{width:`${reading}%`}}/></div></div></aside>
      <article className="lesson-article" style={{'--reader-scale':textScale} as CSSProperties}>{sections.map(section => <Reveal as="section" id={section.id} className="lesson-section" key={section.id}><div className="lesson-section-intro"><span className="section-kicker">{section.eyebrow}</span><h2>{section.title}</h2><p>{section.lead}</p></div><div className="lesson-blocks">{section.blocks.map((block,index) => <Block block={block} key={`${section.id}-${index}`}/>)}</div></Reveal>)}<div className="lesson-end"><span>YOU HAVE REACHED THE END OF THE READING</span><h2>What will you question next?</h2><p>Use the assessment to check your understanding, then save a research idea in your notebook.</p><button className="button primary" onClick={() => setProgress(current => ({...current,completed:current.completed.includes(active.id) ? current.completed : [...current.completed,active.id]}))}>{done ? <><Check size={17}/> Lesson completed</> : <>Mark as complete <Check size={17}/></>}</button></div></article>
    </div>
    <StudyTools key={active.id} lessonId={active.id}/>
    <Assessment key={active.id} lessonId={active.id} questions={assessmentQuestions}/>
    <div className="section-container lesson-next"><span>{nextLesson ? `UP NEXT / WEEK 0${nextLesson.week} · LESSON 0${nextLesson.order}` : 'WEEK 01 COMPLETE'}</span><h2>{nextLesson?.title ?? 'Keep exploring.'}</h2><p>{nextLesson ? nextLesson.description : 'The next lessons are being prepared. Your progress is saved on this device.'}</p><Link to={nextLesson ? `/lesson/${nextLesson.id}` : '/curriculum'}>{nextLesson ? 'Continue to next lesson' : 'Explore the curriculum'} <ArrowRight size={18}/></Link></div>
  </>;
}
