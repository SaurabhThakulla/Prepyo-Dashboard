import React, { useState } from 'react';
import { useLearnCourse } from '@/lib/learn/course';

/** The file of an emoji's Noto drawing, named by its code points. */
export const pictureFile = (emoji: string) =>
  `/learn-pictures/${Array.from(emoji)
    .filter(c => c !== '\uFE0F')
    .map(c => c.codePointAt(0)!.toString(16))
    .join('-')}.svg`;

/** A lesson picture: a drawn SVG in the French course, the device's emoji in the others or if the file fails. */
export default function Picture({ of }: { of: string }) {
  const course = useLearnCourse();
  const [failed, setFailed] = useState('');
  if (course.id !== 'french' || failed === of) return <>{of}</>;
  return <img src={pictureFile(of)} alt="" className="inline-block h-[1.1em] w-[1.1em]" onError={() => setFailed(of)} />;
}
