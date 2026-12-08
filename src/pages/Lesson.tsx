import { useParams } from 'react-router-dom';
import { firstLesson } from '../content/registry';
import Lesson01 from './Lesson01';
import LessonWeek01 from './LessonWeek01';

export default function Lesson() {
  const { id } = useParams();
  return id === firstLesson.id ? <Lesson01/> : <LessonWeek01/>;
}
