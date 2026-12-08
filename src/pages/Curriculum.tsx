import { Link } from 'react-router-dom';
import { ArrowRight, Check, LockKeyhole } from 'lucide-react';
import { lessons, weeks } from '../content/registry';
import { useProgress } from '../lib/storage';
import Reveal from '../components/Reveal';

export default function Curriculum() {
  const [progress] = useProgress();
  return <>
    <div className="page-hero"><div className="section-container"><p className="section-kicker">THE LEARNING JOURNEY / 04 WEEKS</p><h1>Build a new<br/><em>point of view.</em></h1><p>Move from the language of immersive technology to the practice of asking and testing research questions.</p></div></div>
    <div className="section-container curriculum-layout"><aside className="curriculum-aside"><span>THE PROGRAM</span>{weeks.map(week => <a key={week.number} href={import.meta.env.BASE_URL === '/' ? '/curriculum' : `${import.meta.env.BASE_URL}#/curriculum`} onClick={event => { event.preventDefault(); document.getElementById(`week-${week.number}`)?.scrollIntoView({behavior:'smooth'}); }}>0{week.number} <span>{week.theme}</span></a>)}</aside>
      <div className="curriculum-weeks">{weeks.map(week => <Reveal as="section" id={`week-${week.number}`} className="curriculum-week" key={week.number}><div className="week-heading"><span>WEEK 0{week.number}</span><div><h2>{week.title}</h2><p>{week.objective}</p></div></div><div className="lesson-list">{lessons.filter(lesson => lesson.week === week.number).map(lesson => {
        const completed = progress.completed.includes(lesson.id);
        return <div className={`lesson-row ${lesson.available ? 'available' : 'upcoming'}`} key={lesson.id}><div className="lesson-row-num">{String(lesson.order).padStart(2,'0')}</div><div><div className="lesson-row-meta">{lesson.available ? 'AVAILABLE NOW' : 'COMING SOON'} · {lesson.duration} MIN</div><h3>{lesson.available && lesson.order !== 1 ? <Link className="lesson-title-link" to={`/lesson/${lesson.id}`}>{lesson.title}</Link> : lesson.title}</h3><p>{lesson.description}</p></div>{completed ? <span className="complete-badge"><Check size={15}/> Completed</span> : lesson.available ? <Link to={`/lesson/${lesson.id}`} aria-label={`Open ${lesson.title}`}><ArrowRight/></Link> : <LockKeyhole size={17} className="muted-icon"/>}</div>;
      })}</div></Reveal>)}</div>
    </div>
  </>;
}
