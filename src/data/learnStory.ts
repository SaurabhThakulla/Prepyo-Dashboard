import type { Unit } from './learnKorean/types';
import type { SceneId } from '@/lib/learn/world';

/**
 * The story of the Learn map: every course is one walk from the café street
 * to the sky castle, each unit a chapter of it. A stage is a run of units in
 * a row; 'Bonus' is what follows the exam (the SSW units of the Japanese course).
 */
export type Stage = 'Beginner' | 'Intermediate' | 'Expert' | 'Bonus';

export interface Chapter {
  stage: Stage;
  scene: SceneId;
  title: string;
  /** Shown on the unit's gate. */
  opening: string;
  /** Shown once the unit is finished. */
  ending: string;
}

const ch = (stage: Stage, scene: SceneId, title: string, opening: string, ending: string): Chapter => ({ stage, scene, title, opening, ending });

export const UNIT_STORY: Record<string, Chapter> = {
  // Korean
  hangul: ch('Beginner', 'cafe-street', 'The First Signs', 'You step into a town where every sign is in Hangul. Learn its letters, and the walls begin to speak.', 'The signs make sense now. Someone waves at you from across the street.'),
  basic: ch('Beginner', 'library-village', 'First Hello', 'The neighbours are curious about you. Greet them and tell them who you are.', 'You have made your first friends. Now they want to hear whole sentences.'),
  grammar: ch('Beginner', 'bakery-street', 'Joining the Words', 'You know the words, but they stand apart. Find the small pieces that hold them together.', 'Your words hold together now. A foreman hears you talk and offers you work.'),
  'eps-vocab': ch('Intermediate', 'tulip-garden', 'The Work Gate', 'Your first day at work. Numbers, tools and warning signs are everywhere.', 'You know every tool by name. Time to see the town after work.'),
  'daily-life': ch('Intermediate', 'canal-town', 'A Day Off', 'No work today. There is shopping to do, a bus to catch and a bank to find.', 'You can look after yourself in town. The road starts to climb.'),
  construction: ch('Expert', 'snowy-mountains', 'Building High', 'A new site is rising in the mountains. Listen well, because up here safety comes first.', 'The building stands and everyone is safe. Down the road, a farm needs help.'),
  farming: ch('Expert', 'autumn-park', 'Harvest Time', 'The fields are ripe and the animals are hungry. The farmer has a long list for you.', 'The harvest is in. You can smell the sea from here.'),
  fishery: ch('Expert', 'seaside', 'Out to Sea', 'The boat leaves before sunrise. Learn the nets, the catch and the weather.', 'You are back in the harbour with a full boat. Above the clouds, a castle shines.'),
  'eps-topik': ch('Expert', 'sky-castle', 'The Sky Castle', 'Every road led here. Behind each door is one task of the EPS-TOPIK test.', 'You have opened every door in the castle. You are ready to practise the real thing.'),

  // Japanese
  hiragana: ch('Beginner', 'cafe-street', 'The First Script', 'You arrive in a town written in soft, round letters. Learn them one by one.', 'You can read your first words. But some signs use sharper letters.'),
  katakana: ch('Beginner', 'library-village', 'The Second Script', 'Menus and shop names use another script. The sounds are the same, the shapes are new.', 'Both scripts are yours. The shopkeeper looks up and smiles.'),
  'jp-basic': ch('Beginner', 'bakery-street', 'Nice to Meet You', 'People stop to talk to you. Greet them, say your name and ask theirs.', 'You have friends in town now. They would love to hear longer stories.'),
  'jp-grammar': ch('Intermediate', 'tulip-garden', 'The Small Words', 'Tiny words like は and を show the way through every sentence. Follow them.', 'Your sentences bloom. Next, the market, where everything has a number.'),
  'jp-numbers': ch('Intermediate', 'garden-maze', 'The Maze of Hours', 'Prices, days and train times turn at every corner. Count your way out.', 'You are out of the maze, and right on time for the train.'),
  'jp-daily': ch('Intermediate', 'canal-town', 'A Town of Your Own', 'You live here now. Shop, ride the train, talk about the weather and see a doctor.', 'The town feels like home. Far off, you see old signs in the snow.'),
  'jp-kanji': ch('Expert', 'snowy-mountains', 'Signs in the Snow', 'The mountain signs are written in kanji. Each one is a picture with a meaning.', 'The mountain has no more secrets. Above the clouds, a castle shines.'),
  'jlpt-n5': ch('Expert', 'sky-castle', 'The Sky Castle', 'Every road led here. Behind each door is one task of the JLPT N5.', 'You have opened every door in the castle. You are ready to practise the real thing.'),
  'ssw-life': ch('Bonus', 'clocktower-square', 'Working in Japan', 'A new road begins below the castle. Learn the words of the workplace and of living in Japan.', 'You know how a working day sounds. One more skill check is ahead.'),
  'ssw-jft': ch('Bonus', 'lavender-village', 'Four Small Tasks', 'Read a sign, choose what to say, listen, and understand a notice. JFT-Basic asks for all four.', 'All four tasks are done. Your own job is waiting.'),
  'ssw-care': ch('Bonus', 'autumn-park', 'Kind Hands', 'The care home opens its door. Learn how to help someone and ask how they feel.', 'The residents ask for you by name. You are ready for caregiving words.'),
  'ssw-food': ch('Bonus', 'autumn-park', 'The Busy Kitchen', 'Welcome the guests! Orders are coming in and the pans are hot.', 'The last guest leaves happy. You are ready for food service words.'),
  'ssw-farm': ch('Bonus', 'castle-valley', 'Morning in the Fields', 'The valley wakes early. Learn the crops, the animals and the weather.', 'The fields are green because of you. You are ready for farm words.'),
  'ssw-clean': ch('Bonus', 'autumn-park', 'Shining Floors', 'A whole building is waiting. Learn its rooms, the machines and which detergent to use.', 'Every window shines. You are ready for building cleaning words.'),
  'ssw-foodmfg': ch('Bonus', 'autumn-park', 'On the Line', 'Clean hands, clean coat. The factory line is about to start.', 'The line ran all day without a stop. You are ready for food factory words.'),
  'ssw-build': ch('Bonus', 'autumn-park', 'The New Site', 'Helmet on. Learn the tools, the materials and the calls that keep everyone safe.', 'The work is done and everyone is safe. You are ready for construction words.'),
  'ssw-hotel': ch('Bonus', 'seaside', 'The Front Desk', 'Guests are arriving at the hotel by the sea. Welcome them politely.', 'The guests promise to come back. You are ready for hotel words.'),

  // French
  'fr-sounds': ch('Beginner', 'cafe-street', 'Bonjour!', 'The café street is waking up. Listen to its sounds and say your first bonjour.', 'The waiter says bonjour back. Next door, a library is full of names.'),
  'fr-articles': ch('Beginner', 'library-village', 'Le or La?', 'In the library, everything is either le or la. Learn which is which.', 'Every book is on the right shelf. The bakery bell rings.'),
  'fr-numbers': ch('Beginner', 'bakery-street', 'Counting Croissants', 'How many, how much, and at what time? The baker needs an answer.', 'You paid the right price. The clock on the square strikes.'),
  'fr-everyday': ch('Beginner', 'clocktower-square', 'Life on the Square', 'Families, food, colours and rain: all of life crosses this square.', 'You can name all you see. Now make it move.'),
  'fr-present': ch('Beginner', 'lavender-village', 'Right Now', 'The village is busy. Say who is doing what, right now.', 'Your sentences are alive. People start asking you questions.'),
  'fr-sentences': ch('Beginner', 'cafe-street', 'Questions at the Café', 'Back at the café, everyone wants to talk. Ask, answer and say no politely.', 'You kept a whole conversation going. They ask what you did yesterday.'),
  'fr-past-future': ch('Beginner', 'library-village', 'Yesterday and Tomorrow', 'The librarian wants your story: what you did, and what you will do next.', 'You have a past and a plan in French. One more day in town.'),
  'fr-daily': ch('Beginner', 'bakery-street', 'A Full Day', 'Shops, directions, a doctor and a phone call. Get through the day in French.', 'You managed the whole day alone. The road leaves the town for the gardens.'),
  'fr-int-imperfect-future': ch('Intermediate', 'tulip-garden', 'How It Used to Be', 'The old gardener remembers how things were and dreams of what will be. Tell it with them.', 'The garden is full of stories. A maze opens behind it.'),
  'fr-int-cond-subj': ch('Intermediate', 'garden-maze', 'What If?', 'Every turn in the maze is an “if”. Imagine, wish and give advice to find the way.', 'You would find the exit anywhere now. A valley opens below.'),
  'fr-int-preps-verbs': ch('Intermediate', 'castle-valley', 'The Bridges', 'À, de, depuis, pendant: small bridges that join the valley. Choose the right one.', 'You crossed every bridge. The river leads to a town.'),
  'fr-int-pronouns': ch('Intermediate', 'canal-town', 'Say It Shorter', 'On the canal, nobody repeats a name twice. Learn to say it with le, lui, y and en.', 'You talk like the boat people now. You can hear the sea.'),
  'fr-int-adj-adv': ch('Intermediate', 'seaside', 'Painting the Sea', 'A painter asks what you see. Describe it, compare it and say it beautifully.', 'The picture is finished. The newspaper wants to hear about it.'),
  'fr-int-convo-news': ch('Intermediate', 'tulip-garden', 'Today’s News', 'Everyone in the garden is discussing the news. Give your opinion and listen to theirs.', 'People ask what you think. A letter from Canada arrives.'),
  'fr-int-canada': ch('Intermediate', 'garden-maze', 'A Letter from Canada', 'A home, a job, a bank and a school: find your way through the maze of a new life.', 'Your papers are in order. The road climbs from here.'),
  'fr-adv-tenses-voice': ch('Expert', 'autumn-park', 'Old Pages', 'Among the falling leaves you find an old novel. Read its tenses and retell what was said.', 'The old book is an open book. Time to write a page of your own.'),
  'fr-adv-connectors-letters': ch('Expert', 'castle-valley', 'Letters to the Castle', 'The castle answers only well-written letters. Link your ideas and close with style.', 'Your letter is answered. But some words are not what they seem.'),
  'fr-adv-verbs-idioms': ch('Expert', 'canal-town', 'False Friends', 'Some words in town look familiar and mislead you. Learn to tell them apart.', 'No word can fool you now. Bigger ideas are coming in with the tide.'),
  'fr-adv-ideas-society': ch('Expert', 'seaside', 'Big Ideas', 'By the sea, people talk about science, politics and art. Find the words to join them.', 'You can talk about anything. The last mountain is ahead.'),
  'fr-adv-arguing': ch('Expert', 'snowy-mountains', 'The Mountain Debate', 'At the top of the mountain, a debate is waiting. State your case and answer the other side.', 'You won them over. Above the clouds, a castle shines.'),
  'fr-exam-tcf': ch('Expert', 'sky-castle', 'The Sky Castle', 'Every road led here. Behind each door is one task of the TCF Canada.', 'You have opened every door in the castle. You are ready to practise the real thing.'),
  'fr-exam-tef': ch('Expert', 'sky-castle', 'The Sky Castle', 'Every road led here. Behind each door is one task of the TEF Canada.', 'You have opened every door in the castle. You are ready to practise the real thing.'),
};

/** A unit's place in its stage: chapter `number` of `of`, in the course the learner walks. */
export function chapterPlace(units: Unit[], unitId: string): { number: number; of: number } {
  const stage = UNIT_STORY[unitId].stage;
  const inStage = units.filter(u => UNIT_STORY[u.id].stage === stage);
  return { number: inStage.findIndex(u => u.id === unitId) + 1, of: inStage.length };
}
