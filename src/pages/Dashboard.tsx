import { Link } from 'react-router-dom';
import { ArrowRight, Check, Circle, Clock3, Target, Trophy } from 'lucide-react';
import { firstLesson, lessons, weeks } from '../content/registry';
import { questions as introductionQuestions } from '../content/questions';
import { week01Questions } from '../content/week01Questions';
import { useProgress } from '../lib/storage';
import Reveal from '../components/Reveal';

const checklist = ['Understand the differences between AR, VR, MR, and XR','Explore at least two interactive demonstrations','Complete Lesson 01 assessment','Write one testable research question'];
export default function Dashboard() {
  const [progress,setProgress] = useProgress();
  const pct = Math.round(progress.completed.length / lessons.length * 100);
  const scoredLesson = lessons.find(lesson => lesson.id === progress.lastAssessedLesson && progress.scores[lesson.id] !== undefined)
    ?? lessons.filter(lesson => progress.scores[lesson.id] !== undefined).at(-1);
  const score = scoredLesson ? progress.scores[scoredLesson.id] : undefined;
  const totalQuestions = scoredLesson?.id === firstLesson.id ? introductionQuestions.length : scoredLesson ? week01Questions[scoredLesson.id]?.length : 0;
  const next = lessons.find(lesson => lesson.available && !progress.completed.includes(lesson.id));
  const featured = next ?? lessons.filter(lesson => lesson.available).at(-1) ?? firstLesson;
  const upcoming = lessons.find(lesson => !lesson.available);
  return <>
    <div className="page-hero dashboard-hero"><div className="section-container"><p className="section-kicker">YOUR LEARNING SPACE</p><h1>Keep moving<br/><em>forward.</em></h1><p>One idea, experiment, and question at a time. Progress on this device is saved automatically.</p></div></div>
    <div className="section-container dashboard-grid"><Reveal className="dashboard-main">
      <section className="dashboard-progress"><div className="dashboard-progress-top"><span>OVERALL PROGRESS</span><span>{progress.completed.length} / {lessons.length} LESSONS</span></div><strong>{pct}<small>%</small></strong><div className="progress-track"><span style={{width:`${pct}%`}}/></div><p>Every completed lesson brings the research team closer to a shared foundation.</p></section>
      <section className="dashboard-panel"><span className="section-kicker">{next ? 'PICK UP WHERE YOU LEFT OFF' : 'REVIEW YOUR LEARNING'}</span><div className="continue-row"><div className="continue-icon">{String(featured.order).padStart(2,'0')}</div><div><small>WEEK {String(featured.week).padStart(2,'0')} · {featured.duration} MIN</small><h2>{featured.title}</h2><p>{featured.description}</p></div></div><Link className="button primary" to={`/lesson/${featured.id}`}>{progress.completed.includes(featured.id) ? 'Review lesson' : 'Continue learning'} <ArrowRight size={17}/></Link></section>
      <section className="dashboard-panel"><span className="section-kicker">YOUR WEEK 01 CHECKLIST</span><h2>Make it yours.</h2><div className="checklist">{checklist.map(item => <button key={item} aria-pressed={progress.checklist.includes(item)} onClick={() => setProgress(current => ({...current,checklist:current.checklist.includes(item) ? current.checklist.filter(value => value !== item) : [...current.checklist,item]}))}>{progress.checklist.includes(item) ? <Check/> : <Circle/>}<span>{item}</span></button>)}</div></section>
    </Reveal><Reveal as="aside" className="dashboard-side" delay={0.12}>
      <div className="dashboard-side-panel"><Clock3/><span>CURRENT WEEK</span><h3>01 / Foundations</h3><p>{weeks[0].objective}</p></div>
      <div className="dashboard-side-panel"><Trophy/><span>KNOWLEDGE CHECK</span><h3>{score === undefined ? 'Not attempted' : `${score} / ${totalQuestions}`}</h3><p>{scoredLesson ? `${scoredLesson.title} · saved on this device.` : 'Complete a lesson assessment to see your score here.'}</p></div>
      <div className="dashboard-side-panel"><Target/><span>UP NEXT</span><h3>{next?.title ?? upcoming?.title ?? 'All lessons complete'}</h3><p>{next ? `Available now · Week ${String(next.week).padStart(2,'0')}, Lesson ${String(next.order).padStart(2,'0')}` : upcoming ? 'Coming soon' : 'You have completed the curriculum.'}</p></div>
    </Reveal></div>
  </>;
}
