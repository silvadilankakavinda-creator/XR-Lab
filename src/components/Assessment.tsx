import { useState } from 'react';
import { ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';
import { questions } from '../content/questions';
import { useProgress } from '../lib/storage';
export default function Assessment(){
 const [index,setIndex]=useState(0), [selected,setSelected]=useState<number[]>([]), [checked,setChecked]=useState(false), [score,setScore]=useState(0), [finished,setFinished]=useState(false);
 const [,setProgress]=useProgress(); const q=questions[index];
 const correct=selected.length===q.correct.length && selected.every(v=>q.correct.includes(v));
 function submit(){if(!selected.length)return;setChecked(true);if(correct)setScore(s=>s+1)}
 function next(){if(index===questions.length-1){const result=score;setProgress(current=>({...current,scores:{...current.scores,'introduction-to-immersive-technologies':result}}));setFinished(true)}else{setIndex(index+1);setSelected([]);setChecked(false)}}
 function retry(){setIndex(0);setSelected([]);setChecked(false);setScore(0);setFinished(false)}
 return <section id="assessment" className="assessment-section"><div className="section-container"><div className="section-kicker">08 / Check your understanding</div><h2>Test the ideas.</h2><p className="section-lead">Fifteen questions connect concepts to real situations. Your best recent result is saved on this device.</p>
 {finished?<div className="assessment-panel result-panel"><CheckCircle2 size={38}/><p className="eyebrow">Assessment complete</p><h3>{score} / {questions.length}</h3><p>{score>=12?'Strong work. Try applying these ideas to a research question.':'Review the explanations and try again when you are ready.'}</p><button className="button light" onClick={retry}><RotateCcw size={17}/> Try again</button></div>:
 <div className="assessment-panel"><div className="assessment-top"><span>Question {index+1} of {questions.length}</span><span>{q.type==='multiple'?'Select all that apply':q.type==='scenario'?'Apply the concept':q.type==='boolean'?'True or false':'Choose one'}</span></div><div className="question-track"><span style={{width:`${(index+1)/questions.length*100}%`}}/></div><h3>{q.prompt}</h3><div className="options">{q.options.map((o,i)=><button key={o} disabled={checked} aria-pressed={selected.includes(i)} className={`option ${selected.includes(i)?'selected':''} ${checked&&q.correct.includes(i)?'right':''} ${checked&&selected.includes(i)&&!q.correct.includes(i)?'wrong':''}`} onClick={()=>setSelected(q.type==='multiple'?(selected.includes(i)?selected.filter(x=>x!==i):[...selected,i]):[i])}><span className="option-mark">{String.fromCharCode(65+i)}</span>{o}</button>)}</div>{checked&&<div className={`feedback ${correct?'yes':'no'}`} role="status"><strong>{correct?'Correct.':'Not quite.'}</strong> {q.explanation}</div>}<div className="assessment-actions">{!checked?<button className="button light" disabled={!selected.length} onClick={submit}>Check answer <ArrowRight size={16}/></button>:<button className="button light" onClick={next}>{index===questions.length-1?'See results':'Next question'} <ArrowRight size={16}/></button>}</div></div>}
 </div></section>
}
