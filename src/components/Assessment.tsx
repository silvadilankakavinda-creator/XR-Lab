import { useState } from 'react';
import { ArrowRight, RotateCcw, CheckCircle2 } from 'lucide-react';
import type { Question } from '../content/questions';
import { useProgress } from '../lib/storage';

export default function Assessment({ lessonId, questions }: { lessonId: string; questions: Question[] }) {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [, setProgress] = useProgress();
  const question = questions[index];
  const correct = selected.length === question.correct.length && selected.every(value => question.correct.includes(value));

  function submit() {
    if (!selected.length || checked) return;
    setChecked(true);
    if (correct) setScore(current => current + 1);
  }
  function next() {
    if (index === questions.length - 1) {
      setProgress(current => ({ ...current, scores: { ...current.scores, [lessonId]: score }, lastAssessedLesson: lessonId }));
      setFinished(true);
    } else {
      setIndex(index + 1);
      setSelected([]);
      setChecked(false);
    }
  }
  function retry() {
    setIndex(0);
    setSelected([]);
    setChecked(false);
    setScore(0);
    setFinished(false);
  }

  return <section id="assessment" className="assessment-section"><div className="section-container">
    <div className="section-kicker">CHECK YOUR UNDERSTANDING</div>
    <h2>Test the ideas.</h2>
    <p className="section-lead">{questions.length} questions connect this lesson to real situations. Your latest result is saved on this device.</p>
    {finished ? <div className="assessment-panel result-panel"><CheckCircle2 size={38}/><p className="eyebrow">Assessment complete</p><h3>{score} / {questions.length}</h3><p>{score / questions.length >= .8 ? 'Strong work. Try applying these ideas to a research question.' : 'Review the explanations and try again when you are ready.'}</p><button className="button light" onClick={retry}><RotateCcw size={17}/> Try again</button></div>
      : <div className="assessment-panel">
        <div className="assessment-top"><span>Question {index + 1} of {questions.length}</span><span>{question.type === 'multiple' ? 'Select all that apply' : question.type === 'scenario' ? 'Apply the concept' : question.type === 'boolean' ? 'True or false' : 'Choose one'}</span></div>
        <div className="question-track"><span style={{ width: `${(index + 1) / questions.length * 100}%` }}/></div>
        <h3>{question.prompt}</h3>
        <div className="options">{question.options.map((option, optionIndex) => <button key={option} disabled={checked} aria-pressed={selected.includes(optionIndex)} className={`option ${selected.includes(optionIndex) ? 'selected' : ''} ${checked && question.correct.includes(optionIndex) ? 'right' : ''} ${checked && selected.includes(optionIndex) && !question.correct.includes(optionIndex) ? 'wrong' : ''}`} onClick={() => setSelected(question.type === 'multiple' ? selected.includes(optionIndex) ? selected.filter(value => value !== optionIndex) : [...selected, optionIndex] : [optionIndex])}><span className="option-mark">{String.fromCharCode(65 + optionIndex)}</span>{option}</button>)}</div>
        {checked && <div className={`feedback ${correct ? 'yes' : 'no'}`} role="status"><strong>{correct ? 'Correct.' : 'Not quite.'}</strong> {question.explanation}</div>}
        <div className="assessment-actions">{!checked ? <button className="button light" disabled={!selected.length} onClick={submit}>Check answer <ArrowRight size={16}/></button> : <button className="button light" onClick={next}>{index === questions.length - 1 ? 'See results' : 'Next question'} <ArrowRight size={16}/></button>}</div>
      </div>}
  </div></section>;
}
