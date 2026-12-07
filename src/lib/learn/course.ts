import { useApp } from '@/context/AppContext';
import { courseForLearner, LearnCourse } from '@/data/learnCourses';

/** The Learn course for the exam the learner is preparing for. */
export function useLearnCourse(): LearnCourse {
  const { activeExam, user } = useApp();
  return courseForLearner(activeExam, user);
}
