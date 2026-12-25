import syllabusData from '@/data/syllabus-topics.json';
import { typeKey } from '@/lib/syllabus';
import { Exercise, Lesson, TaskIntroExercise, Unit } from '../learnKorean/types';

/**
 * One lesson per JLPT N5 task. Each explains the task in plain English, then
 * gives two easy questions in its style. The task names and their order come
 * from the syllabus, which is also the order of JLPT_TASK_META: V1–V4
 * vocabulary, G1–G3 grammar, R1–R3 reading, L1–L4 listening.
 *
 * The questions are our own, pitched at a beginner. None is taken from the
 * Japan Foundation's or JEES's sample papers.
 */
type Guide = Omit<TaskIntroExercise, 'kind'> & { practice: Exercise[] };

const GUIDES: Record<string, Guide> = {
  V1: {
    instructionEn: 'How is the underlined word written in hiragana? Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['ことば', 'word'], ['ひらがな', 'hiragana'], ['どう かきますか', 'how is it written?']],
    what: 'A sentence has one kanji word underlined. The four options are ways to write it in hiragana. One is the right reading.',
    howTo: ['Read the whole sentence: it helps you guess the word.', 'Say the word in your head.', 'Check the small details: long vowels (こう / こ), small っ and the sound marks (゛).'],
    tip: 'The wrong options are almost right: がっこう against がこう or かっこう. Count the beats.',
    practice: [
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: 'まいあさ [学校]に いきます。', options: ['がっこう', 'がこう', 'かっこう', 'がっこ'], answer: 0, explain: '学校 is がっこう: a small っ and a long こう.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: 'この [店]は やすいです。', options: ['みせ', 'みず', 'まち', 'へや'], answer: 0, explain: '店 is みせ, a shop.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: '[水]を のみます。', options: ['みず', 'みせ', 'みみ', 'みち'], answer: 0, explain: '水 is みず, water.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: '[先生]は どこですか。', options: ['せんせい', 'せんせ', 'せいせん', 'せんせん'], answer: 0, explain: '先生 is せんせい, with a long せい.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: '[山]が きれいです。', options: ['やま', 'かわ', 'うみ', 'そら'], answer: 0, explain: '山 is やま, a mountain.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: '[電車]で いきます。', options: ['でんしゃ', 'でんしや', 'てんしゃ', 'でんわ'], answer: 0, explain: '電車 is でんしゃ: で with marks, and a small ゃ.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: 'りんごを [三つ] ください。', options: ['みっつ', 'みつ', 'むっつ', 'よっつ'], answer: 0, explain: '三つ is みっつ, three things, with a small っ. むっつ is six.' },
      { kind: 'choice', prompt: 'How is the underlined word read?', ko: '[今日]は あついです。', options: ['きょう', 'きよう', 'きのう', 'あした'], answer: 0, explain: '今日 is きょう, today, with a small ょ.' },
    ],
  },
  V2: {
    instructionEn: 'How is the underlined word written? Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['どう かきますか', 'how is it written?']],
    what: 'The opposite of V1: a word is underlined in hiragana, and you choose how it is written in kanji or katakana.',
    howTo: ['Read the underlined hiragana and think of its meaning.', 'Look for the kanji or katakana with that meaning.', 'Watch for kanji that look alike: 右 and 左, 人 and 入.'],
    tip: 'Katakana words often have one wrong letter in the options: テレビ against テルビ. Read each one sound by sound.',
    practice: [
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: '[みぎ]に まがって ください。', options: ['右', '左', '石', '名'], answer: 0, explain: 'みぎ is right, 右. 左 is ひだり, left.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: 'まいばん [てれび]を みます。', options: ['テレビ', 'テルビ', 'テレピ', 'デレビ'], answer: 0, explain: 'TV is テレビ: te-re-bi.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: '[みず]を ください。', options: ['水', '木', '火', '氷'], answer: 0, explain: 'みず is water, 水.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: '[こーひー]を のみます。', options: ['コーヒー', 'コーヒ', 'ユーヒー', 'コービー'], answer: 0, explain: 'Both sounds are long: コーヒー.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: '[ひと]が おおいです。', options: ['人', '入', '八', '大'], answer: 0, explain: 'ひと is person, 人. 入 leans the other way and means enter.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: '[おおきい] いえです。', options: ['大きい', '太きい', '犬きい', '小きい'], answer: 0, explain: 'おおきい is 大きい. 太 and 犬 have one extra stroke.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: '[ひだり]を みて ください。', options: ['左', '右', '石', '在'], answer: 0, explain: 'ひだり is left, 左. 右 is right.' },
      { kind: 'choice', prompt: 'How is the underlined word written?', ko: 'ほんを [よみます]。', options: ['読みます', '話します', '書きます', '聞きます'], answer: 0, explain: 'よみます is to read, 読みます.' },
    ],
  },
  V3: {
    instructionEn: 'What goes in the ( )? Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['（　）', 'the gap'], ['はいります', 'goes in']],
    what: 'A sentence has a gap. Four words are given. Only one makes sense in the sentence.',
    howTo: ['Read the sentence and work out what it is about.', 'Try each word in the gap.', 'Choose the one that fits the meaning, not just the grammar.'],
    tip: 'Look at the words around the gap: a verb at the end often tells you what kind of word fits.',
    practice: [
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'さむいですから、（　　）を きます。', options: ['コート', 'ほん', 'みず', 'でんわ'], answer: 0, explain: '"It is cold, so I put on a coat." きます here means to wear.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'てがみを（　　）。', options: ['かきます', 'たべます', 'のみます', 'ききます'], answer: 0, explain: '"I write a letter."' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'のどが かわきました。（　　）を のみます。', options: ['みず', 'パン', 'くつ', 'ほん'], answer: 0, explain: 'Thirsty, so you drink water.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'あついですから、まどを（　　）。', options: ['あけます', 'しめます', 'のみます', 'ねます'], answer: 0, explain: 'It is hot, so I open the window.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'としょかんで ほんを（　　）。', options: ['かります', 'たべます', 'のります', 'あびます'], answer: 0, explain: 'You borrow (かります) books at a library.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'バスに（　　）、がっこうへ いきます。', options: ['のって', 'きて', 'のんで', 'ぬいで'], answer: 0, explain: 'バスに のる is to get on a bus.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'この かばんは（　　）です。１０まんえんです。', options: ['たかい', 'やすい', 'おいしい', 'さむい'], answer: 0, explain: '100,000 yen: it is expensive.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'ねる まえに、はを（　　）。', options: ['みがきます', 'あらいます', 'ききます', 'かけます'], answer: 0, explain: 'はを みがきます: brush your teeth.' },
    ],
  },
  V4: {
    instructionEn: 'There is a sentence that means about the same as the underlined one. Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['おなじ いみ', 'the same meaning'], ['ぶん', 'sentence']],
    what: 'One sentence is underlined. Four other sentences say something similar. Only one means the same.',
    howTo: ['Find the key word in the underlined sentence.', 'Think of another way to say it: opposites, or the same idea in other words.', 'Check that the whole sentence still means the same.'],
    tip: 'Many of these swap a word for its opposite with ない: たかくない is the same as やすい.',
    practice: [
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'この へやは [あかるくないです]。', options: ['この へやは くらいです。', 'この へやは ひろいです。', 'この へやは きれいです。', 'この へやは あたらしいです。'], answer: 0, explain: 'Not bright (あかるくない) is dark (くらい).' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: '[おととい] びょういんへ いきました。', options: ['ふつかまえに びょういんへ いきました。', 'きのう びょういんへ いきました。', 'あさって びょういんへ いきます。', 'けさ びょういんへ いきました。'], answer: 0, explain: 'おととい is the day before yesterday: two days ago.' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'この もんだいは [やさしいです]。', options: ['この もんだいは むずかしくないです。', 'この もんだいは むずかしいです。', 'この もんだいは ながいです。', 'この もんだいは おもしろいです。'], answer: 0, explain: 'Easy is not difficult.' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'あねは [びょういんで はたらいて います]。', options: ['あねの しごとは びょういんです。', 'あねは びょうきです。', 'あねは びょういんへ いきたいです。', 'あねは いえに います。'], answer: 0, explain: 'はたらく is to work. She is not ill.' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'わたしの [りょうしん]は ネパールに います。', options: ['わたしの ちちと ははは ネパールに います。', 'わたしの あにと あねは ネパールに います。', 'わたしの こどもは ネパールに います。', 'わたしの ともだちは ネパールに います。'], answer: 0, explain: 'りょうしん are parents: father and mother.' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'けさ [そうじを しました]。', options: ['けさ へやを きれいに しました。', 'けさ ごはんを つくりました。', 'けさ ふくを かいました。', 'けさ かおを あらいました。'], answer: 0, explain: 'そうじ is cleaning: I made the room clean.' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'リタさんは [わたしに ペンを かしました]。', options: ['わたしは リタさんに ペンを かりました。', 'わたしは リタさんに ペンを あげました。', 'わたしは リタさんに ペンを かしました。', 'わたしは リタさんと ペンを かいました。'], answer: 0, explain: 'Rita lent it, so I borrowed it.' },
      { kind: 'choice', prompt: 'Which sentence means about the same?', ko: 'この みせは [いつも ひまです]。', options: ['この みせは いつも いそがしくないです。', 'この みせは いつも いそがしいです。', 'この みせは いつも たかいです。', 'この みせは いつも しまって います。'], answer: 0, explain: 'ひま is free, not busy.' },
    ],
  },
  G1: {
    instructionEn: 'What do you put in the ( )? Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['何を 入れますか', 'what do you put in?']],
    what: 'A sentence has a gap where a particle or a grammar ending goes: は, を, に, で, から, ましょう and so on.',
    howTo: ['Look at the words just before and after the gap.', 'Ask what the gap does: a place you go to? a place you do something? a reason?', 'Choose the particle or form that does that job.'],
    tip: 'This is the biggest grammar task. The Grammar Essentials unit covers the particles it asks about most.',
    practice: [
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'こうえん（　）さんぽします。', options: ['で', 'と', 'に', 'が'], answer: 0, explain: 'Where you do something takes で.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'あした いっしょに えいがを（　）。', options: ['みましょう', 'みました', 'みません', 'みて'], answer: 0, explain: 'あした (tomorrow) + いっしょに (together): "Let’s watch a film."' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'わたしは まいあさ コーヒー（　）のみます。', options: ['を', 'に', 'で', 'へ'], answer: 0, explain: 'The thing you drink takes を.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'しちじ（　）おきます。', options: ['に', 'を', 'が', 'と'], answer: 0, explain: 'A clock time takes に.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'ともだち（　）いっしょに かえりました。', options: ['と', 'を', 'に', 'で'], answer: 0, explain: 'Together with a friend: ともだちと.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'あさ ９じ（　）ごご ５じまで はたらきます。', options: ['から', 'ので', 'より', 'など'], answer: 0, explain: '～から ～まで: from … to ….' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'きのう、えいがを（　）。', options: ['みました', 'みます', 'みましょう', 'みて ください'], answer: 0, explain: 'きのう is yesterday, so the past.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'すみません、ここに なまえを（　）ください。', options: ['かいて', 'かきます', 'かいた', 'かく'], answer: 0, explain: 'A request is the て form + ください.' },
    ],
  },
  G2: {
    instructionEn: 'Which goes in the ★ position? Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['★', 'the starred gap'], ['入る もの', 'the thing that goes in']],
    what: 'A sentence has four gaps and four pieces. Put the pieces in order, then choose the one that sits at the ★.',
    howTo: ['Find the piece that joins to the words just before the gaps.', 'Build the sentence piece by piece. Particles stay with the word before them.', 'Read the finished sentence, then count to the ★.'],
    tip: 'Write the order down as numbers. Many learners build the sentence right but choose the piece in the wrong gap.',
    practice: [
      { kind: 'choice', prompt: 'Put the pieces in order: わたしは ＿ ＿ ★ ＿ のみます。 (ジュース, を, つめたい, いつも). Which piece goes at ★?', options: ['ジュース', 'を', 'つめたい', 'いつも'], answer: 0, explain: 'わたしは いつも つめたい ジュース を のみます: "I always drink cold juice." The third gap is ジュース.' },
      { kind: 'choice', prompt: 'Put the pieces in order: えきの ＿ ★ ＿ ＿ あります。 (ぎんこう, に, が, まえ). Which piece goes at ★?', options: ['に', 'まえ', 'ぎんこう', 'が'], answer: 0, explain: 'えきの まえ に ぎんこう が あります: "There is a bank in front of the station." The second gap is に.' },
      { kind: 'choice', prompt: 'Put the pieces in order. Which piece goes at ★?', ko: 'これは ＿ ＿ ★ ＿ です。 (ほん, の, わたし, にほんご の)', options: ['にほんご の', 'わたし', 'の', 'ほん'], answer: 0, explain: 'これは わたし の にほんごの ほん です: “This is my Japanese book.”' },
      { kind: 'choice', prompt: 'Put the pieces in order. Which piece goes at ★?', ko: 'きのう ＿ ＿ ★ ＿ いきました。 (ともだち, と, デパート, へ)', options: ['デパート', 'ともだち', 'と', 'へ'], answer: 0, explain: 'きのう ともだち と デパート へ いきました: “Yesterday I went to the department store with a friend.”' },
      { kind: 'choice', prompt: 'Put the pieces in order. Which piece goes at ★?', ko: 'つくえの ＿ ★ ＿ ＿ います。 (ねこ, した, が, に)', options: ['に', 'した', 'ねこ', 'が'], answer: 0, explain: 'つくえの した に ねこ が います: “There is a cat under the desk.”' },
      { kind: 'choice', prompt: 'Put the pieces in order. Which piece goes at ★?', ko: 'りんごは ＿ ＿ ★ ＿ です。 (より, みかん, すこし, たかい)', options: ['すこし', 'みかん', 'より', 'たかい'], answer: 0, explain: 'りんごは みかん より すこし たかい です: “Apples are a little dearer than mandarins.”' },
      { kind: 'choice', prompt: 'Put the pieces in order. Which piece goes at ★?', ko: 'あの ＿ ★ ＿ ＿ ですか。 (だれ, きて いる, ひとは, あかい ふくを)', options: ['きて いる', 'あかい ふくを', 'ひとは', 'だれ'], answer: 0, explain: 'あの あかい ふくを きて いる ひとは だれ ですか: “Who is that person in red?”' },
      { kind: 'choice', prompt: 'Put the pieces in order. Which piece goes at ★?', ko: 'わたしは ＿ ＿ ★ ＿ すきです。 (を, が, おんがく, きくの)', options: ['きくの', 'おんがく', 'を', 'が'], answer: 0, explain: 'わたしは おんがく を きくの が すきです: “I like listening to music.”' },
    ],
  },
  G3: {
    instructionEn: 'What do you put in the ( )? Think about the meaning of the text and choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['ぶんしょう', 'text'], ['いみ', 'meaning'], ['かんがえて', 'think about']],
    what: 'A short text, often a letter or a student’s essay, has a few gaps. Each question asks what fits one of them.',
    howTo: ['Read the whole text first, not only the gap.', 'Check what comes before: it often tells you the tense or a linking word like でも or それから.', 'Choose the word that keeps the text making sense.'],
    tip: 'でも (but), それから (and then) and だから (so) come up often. Ask whether the next sentence agrees or turns round.',
    practice: [
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'きのうは あめでした。（　）、うちで ほんを よみました。', options: ['だから', 'でも', 'そして', 'それに'], answer: 0, explain: 'It rained, so (だから) I read at home.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'わたしの へやは ちいさいです。（　）、まどが おおきくて、あかるいです。', options: ['でも', 'だから', 'それから', 'そして'], answer: 0, explain: 'The room is small, but (でも) it is bright.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'あさ、はを みがきます。（　）、ごはんを たべます。', options: ['それから', 'でも', 'だから', 'まだ'], answer: 0, explain: 'One thing, and then (それから) the next.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'にほんごは むずかしいです。（　）、とても おもしろいです。', options: ['でも', 'だから', 'では', 'もう'], answer: 0, explain: 'Difficult, but (でも) interesting.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'らいしゅう、くにへ かえります。はやく かぞくに（　）です。', options: ['あいたい', 'あった', 'あって', 'あわない'], answer: 0, explain: 'I am going home soon, so I want to meet my family: あいたい.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'きのうは ともだちの たんじょうびでした。みんなで ケーキを（　）。', options: ['たべました', 'たべます', 'たべましょう', 'たべません'], answer: 0, explain: 'The text is about yesterday, so the past.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'わたしの まちには うみが あります。なつは（　）で およぎます。', options: ['そこ', 'どこ', 'だれ', 'いつ'], answer: 0, explain: 'そこ points back to the sea just mentioned.' },
      { kind: 'choice', prompt: 'What goes in the gap?', ko: 'バスが きませんでした。（　）、タクシーで いきました。', options: ['だから', 'でも', 'それに', 'まだ'], answer: 0, explain: 'No bus came, so (だから) I took a taxi.' },
    ],
  },
  R1: {
    instructionEn: 'Read the text and answer the question. Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['読んで', 'read'], ['しつもん', 'question'], ['こたえて', 'answer']],
    what: 'A short text of a few lines: a note, a message or a short diary entry. One question asks about it.',
    howTo: ['Read the question first, so you know what to look for.', 'Read the text and find that part.', 'Choose the option that says the same thing, often in different words.'],
    tip: 'Short texts often change plans: “I was going to …, but …”. The answer is usually what happens after でも.',
    practice: [
      { kind: 'choice', prompt: 'Read: 「ラムさん、きょうの じゅぎょうは 3じからです。でも、わたしは びょういんへ いきますから、すこし おくれます。マリア」 What will Maria do?', options: ['Be a little late for class', 'Not come to class', 'Go to class at 2', 'Meet Ram at the hospital'], answer: 0, explain: 'すこし おくれます: she will be a little late, because she is going to the hospital first.' },
      { kind: 'choice', prompt: 'Read: 「きのう、ともだちと デパートへ いきました。わたしは くつを かいました。ともだちは なにも かいませんでした。」 What did the friend buy?', options: ['Nothing', 'Shoes', 'A bag', 'Clothes'], answer: 0, explain: 'なにも かいませんでした: the friend bought nothing.' },
      { kind: 'choice', prompt: 'What may Ken have?', ko: 'ケンさんへ。れいぞうこに ケーキが あります。たべて ください。ジュースは のまないで ください。はは', options: ['The cake', 'The juice', 'The cake and the juice', 'Nothing'], answer: 0, explain: 'のまないで ください: please do not drink the juice.' },
      { kind: 'choice', prompt: 'What must students bring?', ko: 'あしたの テストは ９じからです。えんぴつを もって きて ください。じしょは つかいません。', options: ['A pencil', 'A dictionary', 'A pencil and a dictionary', 'A book'], answer: 0, explain: 'じしょは つかいません: the dictionary is not used.' },
      { kind: 'choice', prompt: 'What does the writer suggest?', ko: 'きょうは あめですから、サッカーは しません。うちで えいがを みませんか。', options: ['Watching a film at home', 'Playing football', 'Going to the cinema', 'Going for a walk'], answer: 0, explain: 'うちで えいがを みませんか: shall we watch a film at home?' },
      { kind: 'choice', prompt: 'What is far from the house?', ko: 'わたしの うちは えきから ちかいです。あるいて ５ふんです。でも、スーパーは とおいです。', options: ['The supermarket', 'The station', 'The school', 'The park'], answer: 0, explain: 'でも、スーパーは とおい: but the supermarket is far.' },
      { kind: 'choice', prompt: 'What will Yuki do tomorrow?', ko: 'サリタさん、きのうは ありがとう。かりた かさは、あした かえします。ユキ', options: ['Give back an umbrella', 'Borrow an umbrella', 'Buy an umbrella', 'Meet Sarita’s family'], answer: 0, explain: 'かえします is to give back.' },
      { kind: 'choice', prompt: 'Who is the tallest?', ko: 'あには せが たかいです。わたしは あにより すこし ひくいです。おとうとは いちばん たかいです。', options: ['The younger brother', 'The older brother', 'The writer', 'They are the same'], answer: 0, explain: 'いちばん たかい: the tallest is おとうと.' },
    ],
  },
  R2: {
    instructionEn: 'Read the text and answer the questions. Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['ぶんしょう', 'text'], ['どうして', 'why']],
    what: 'A longer text, often a student writing about their life in Japan. Two questions ask about details, reasons or feelings.',
    howTo: ['Read the questions first.', 'The answers come in the order of the questions in the text.', 'For "why" questions (どうして), look for から or ので.'],
    tip: 'Do not choose an option just because its words appear in the text. Check that it says what the text says.',
    practice: [
      { kind: 'choice', prompt: 'Read: 「わたしは まいにち あさ 6じに おきます。うちから がっこうまで とおいですから、7じの でんしゃに のります。」 Why does the writer catch the 7:00 train?', options: ['School is far from home', 'They like getting up early', 'The train is cheap', 'Class starts at 7:00'], answer: 0, explain: 'とおいですから: because it is far.' },
      { kind: 'choice', prompt: 'Read: 「日よう日は アルバイトが ありません。ですから、ともだちと こうえんで サッカーを します。」 What does the writer do on Sundays?', options: ['Plays football with friends', 'Works part-time', 'Studies at the library', 'Goes shopping'], answer: 0, explain: 'No part-time job on Sundays, so football in the park.' },
      { kind: 'choice', prompt: 'Why does the writer like the job?', ko: 'わたしは レストランで アルバイトを して います。しごとは たいへんですが、みんな しんせつですから、すきです。', options: ['The people are kind', 'The work is easy', 'The pay is good', 'It is near home'], answer: 0, explain: 'みんな しんせつですから: because everyone is kind.' },
      { kind: 'choice', prompt: 'How did the writer feel at first?', ko: 'にほんへ きて ３かげつです。はじめは さびしかったですが、いまは ともだちが たくさん います。', options: ['Lonely', 'Happy', 'Angry', 'Sleepy'], answer: 0, explain: 'はじめは さびしかった: lonely at first.' },
      { kind: 'choice', prompt: 'Why did they come home soon?', ko: 'せんしゅうの にちようび、ふじさんへ いきました。さむかったですから、すぐ かえりました。', options: ['It was cold', 'It was late', 'They were hungry', 'It was crowded'], answer: 0, explain: 'さむかったですから: because it was cold.' },
      { kind: 'choice', prompt: 'What will happen next week?', ko: 'はは は りょうりが じょうずです。わたしは まいにち ははに りょうりを ならって います。らいしゅうは ひとりで つくります。', options: ['The writer will cook alone', 'The mother will cook', 'They will eat out', 'The lessons will start'], answer: 0, explain: 'ひとりで つくります: I will make it by myself.' },
      { kind: 'choice', prompt: 'Where does the writer eat on rainy days?', ko: 'がっこうの ちかくに こうえんが あります。ひるやすみは そこで おべんとうを たべます。あめの ひは きょうしつで たべます。', options: ['In the classroom', 'In the park', 'At home', 'In a restaurant'], answer: 0, explain: 'あめの ひは きょうしつで: on rainy days, in the classroom.' },
      { kind: 'choice', prompt: 'Why does the writer like the bus?', ko: 'わたしは でんしゃより バスが すきです。おそいですが、まちが よく みえますから。', options: ['You can see the town', 'It is fast', 'It is cheap', 'It is quiet'], answer: 0, explain: 'まちが よく みえますから: because the town can be seen well.' },
    ],
  },
  R3: {
    instructionEn: 'Look at the notice and answer the question. Choose the best answer from 1, 2, 3 and 4.',
    keyWords: [['おしらせ', 'notice'], ['見て', 'look at']],
    what: 'A notice, timetable, menu or poster, with one question that asks you to find a fact: a time, a price, a day.',
    howTo: ['Read the question and note exactly what it asks: which day? how much?', 'Scan the notice for that part only. You do not need to read all of it.', 'Check any condition in the question, like "on Saturday" or "for two people".'],
    tip: 'Prices and times are the most common answers. The Numbers & Time unit is the best practice for this task.',
    practice: [
      { kind: 'choice', prompt: 'A notice says: 「プール　ごぜん 9じ～ごご 5じ　げつようびは やすみです」 When can you NOT swim?', options: ['On Monday', 'On Sunday', 'At 10 a.m.', 'At 4 p.m.'], answer: 0, explain: 'げつようびは やすみ: closed on Mondays.' },
      { kind: 'choice', prompt: 'A menu says: 「カレー 500えん、ラーメン 600えん、コーヒー 200えん」 You order curry and coffee. How much is it?', options: ['¥700', '¥800', '¥1,100', '¥500'], answer: 0, explain: '500 + 200 = 700 yen.' },
      { kind: 'choice', prompt: 'How much is it for one adult and one child?', ko: 'びじゅつかん　１０じ～１７じ　おとな ８００えん　こども ３００えん', options: ['¥1,100', '¥800', '¥1,600', '¥600'], answer: 0, explain: 'おとな 800 + こども 300 = 1,100 yen.' },
      { kind: 'choice', prompt: 'On which days is the class?', ko: 'にほんごクラス　か・もく　ごご ７じ～８じ　３かいの きょうしつ', options: ['Tuesday and Thursday', 'Monday and Friday', 'Tuesday and Friday', 'Every day'], answer: 0, explain: 'か is Tuesday and もく is Thursday.' },
      { kind: 'choice', prompt: 'When does the sale end?', ko: 'セール！　シャツ ２まいで １,５００えん　きんようびまで', options: ['Friday', 'Saturday', 'Sunday', 'Monday'], answer: 0, explain: 'きんようびまで: until Friday.' },
      { kind: 'choice', prompt: 'It is 9:10. When is the next bus?', ko: 'バス　えき → びょういん　９:００　９:３０　１０:００', options: ['9:30', '9:00', '10:00', '9:10'], answer: 0, explain: 'The 9:00 bus has gone, so 9:30.' },
      { kind: 'choice', prompt: 'How many books can you borrow?', ko: 'としょかん　ほんは ５さつまで　２しゅうかん　かりる ことが できます。', options: ['Up to 5', 'Up to 2', 'Up to 7', 'As many as you like'], answer: 0, explain: '５さつまで: up to five. Two is the number of weeks.' },
      { kind: 'choice', prompt: 'When do you put out bottles?', ko: 'ごみの ひ　もえる ごみ：げつ・もく　びん・かん：すい', options: ['Wednesday', 'Monday', 'Thursday', 'Friday'], answer: 0, explain: 'びん・かん (bottles and cans): すい, Wednesday.' },
    ],
  },
  L1: {
    instructionEn: 'First listen to the question. Then listen to the talk and choose the best answer from 1 to 4.',
    keyWords: [['はじめに', 'first'], ['しつもん', 'question'], ['はなし', 'talk']],
    what: 'You hear the question, then a conversation, then the question again. It asks what someone will do next or what they need.',
    howTo: ['Listen to the question and hold it in your head: who will do what?', 'In the talk, plans often change. Listen to the end.', 'Choose what the person will do, not what they first said.'],
    tip: 'Phrases like じゃあ (well then) and それから (after that) often come just before the answer.',
    practice: [
      { kind: 'choice', prompt: 'Listen. What will the woman buy?', speak: '男: スーパーで ぎゅうにゅうを かって ください。\n女: たまごも かいますか。\n男: たまごは ありますから、いいです。', listenOnly: true, options: ['Milk only', 'Milk and eggs', 'Eggs only', 'Bread'], answer: 0, explain: 'There are eggs at home already, so only milk.' },
      { kind: 'choice', prompt: 'Listen. Where will they meet?', speak: '女: えきの まえで あいましょうか。\n男: えきは ひとが おおいですから、ほんやの まえは どうですか。\n女: はい、いいですよ。', listenOnly: true, options: ['In front of the bookshop', 'In front of the station', 'Inside the station', 'At the café'], answer: 0, explain: 'The station is crowded, so they meet in front of the bookshop.' },
      { kind: 'choice', prompt: 'Listen. What should you do?', speak: 'これを あちらに はこんで ください。', listenOnly: true, options: ['Carry something over there', 'Bring something here', 'Throw something away', 'Wash something'], answer: 0, explain: 'はこんで ください: please carry it. あちら is over there.' },
      { kind: 'choice', prompt: 'Listen. What should you do?', speak: 'てを あらって ください。', listenOnly: true, options: ['Wash your hands', 'Raise your hand', 'Open the door', 'Take off your shoes'], answer: 0, explain: 'て is hand and あらう is to wash.' },
      { kind: 'choice', prompt: 'Listen. What time should you come tomorrow?', speak: 'あしたは はちじに きて ください。', listenOnly: true, options: ['8:00', '7:00', '1:00', '6:00'], answer: 0, explain: 'はちじ is eight. しちじ (seven) sounds close.' },
      { kind: 'choice', prompt: 'Listen. What should you write?', speak: 'ここに なまえを かいて ください。', listenOnly: true, options: ['Your name', 'Your address', 'Your birthday', 'Your phone number'], answer: 0, explain: 'なまえ is name.' },
      { kind: 'choice', prompt: 'Listen. What does the speaker want?', speak: 'すみません、まどを あけて ください。', listenOnly: true, options: ['The window opened', 'The window closed', 'The door opened', 'The light turned on'], answer: 0, explain: 'まど is window; あけて is open.' },
      { kind: 'choice', prompt: 'Listen. How should you speak?', speak: 'ゆっくり はなして ください。', listenOnly: true, options: ['Slowly', 'Loudly', 'Quietly', 'In English'], answer: 0, explain: 'ゆっくり is slowly.' },
    ],
  },
  L2: {
    instructionEn: 'First listen to the question. Then listen to the talk and choose the best answer from 1 to 4.',
    keyWords: [['はじめに', 'first'], ['しつもん', 'question']],
    what: 'Like L1, the question comes first, but it asks for one fact from the talk: a time, a reason, a place or a person.',
    howTo: ['Note the question word: いつ (when), どこ (where), どうして (why), なに (what).', 'Listen for that one fact. Ignore the rest.', 'Several options will be mentioned; only one answers the question.'],
    tip: 'Every option is usually said in the talk. Listen for which one actually answers the question.',
    practice: [
      { kind: 'choice', prompt: 'Listen. When is the man’s birthday?', speak: '女: たんじょうびは いつですか。\n男: 3がつ 10かです。\n女: あ、わたしは 3がつ 20かです。', listenOnly: true, options: ['10 March', '20 March', '10 May', '3 October'], answer: 0, explain: 'He says 3がつ とおか: 10 March. The 20th is the woman’s.' },
      { kind: 'choice', prompt: 'Listen. Why didn’t the woman come to the party?', speak: '男: きのう、どうして パーティーに きませんでしたか。\n女: あたまが いたかったんです。\n男: そうですか。もう だいじょうぶですか。', listenOnly: true, options: ['She had a headache', 'She had work', 'She forgot', 'She was travelling'], answer: 0, explain: 'あたまが いたかった: her head hurt.' },
      { kind: 'choice', prompt: 'Listen. When is the birthday?', speak: 'わたしの たんじょうびは しちがつ ようかです。', listenOnly: true, options: ['8 July', '4 July', '8 January', '20 July'], answer: 0, explain: 'しちがつ is July and ようか is the 8th. よっか is the 4th.' },
      { kind: 'choice', prompt: 'Listen. When does the class start?', speak: 'じゅぎょうは ごご いちじに はじまります。', listenOnly: true, options: ['1 p.m.', '1 a.m.', '7 p.m.', '2 p.m.'], answer: 0, explain: 'ごご is p.m. and いちじ is one o’clock.' },
      { kind: 'choice', prompt: 'Listen. What time is it?', speak: 'いま、しちじ にじゅっぷんです。', listenOnly: true, options: ['7:20', '7:12', '1:20', '8:20'], answer: 0, explain: 'しちじ is seven and にじゅっぷん is twenty minutes.' },
      { kind: 'choice', prompt: 'Listen. When does the break start?', speak: 'きゅうけいは じゅうにじからです。', listenOnly: true, options: ['12:00', '10:00', '2:00', '11:00'], answer: 0, explain: 'じゅうにじから: from twelve o’clock.' },
      { kind: 'choice', prompt: 'Listen. Where is the book?', speak: 'つくえの うえに ほんが あります。', listenOnly: true, options: ['On the desk', 'Under the desk', 'In the bag', 'On the chair'], answer: 0, explain: 'うえ is on top. した is under.' },
      { kind: 'choice', prompt: 'Listen. What did the speaker buy?', speak: 'せんしゅう、デパートで くつを かいました。', listenOnly: true, options: ['Shoes', 'Clothes', 'A bag', 'A hat'], answer: 0, explain: 'くつ is shoes.' },
    ],
  },
  L3: {
    instructionEn: 'Look at the picture and listen to the question. What does this person say? Choose the best answer from 1 to 3.',
    keyWords: [['え', 'picture'], ['なんと いいますか', 'what do they say?']],
    what: 'A picture shows a situation and an arrow points at one person. You hear what is happening, then three things they could say.',
    howTo: ['Look at the picture: where are they, and who is the arrow on?', 'Listen to the situation.', 'Choose the phrase that fits: asking, thanking, apologising, offering.'],
    tip: 'In the test the three answers are only heard, not printed. Here they are written so you can learn the phrases.',
    practice: [
      { kind: 'choice', prompt: 'You want to borrow a friend’s pen. What do you say?', options: ['ペンを かして ください。', 'ペンを かしましょう。', 'ペンを かりました。'], answer: 0, explain: 'かして ください: please lend it to me.' },
      { kind: 'choice', prompt: 'You leave the office before your colleagues. What do you say?', options: ['おさきに しつれいします。', 'いただきます。', 'おかえりなさい。'], answer: 0, explain: 'おさきに しつれいします: excuse me for leaving first.' },
      { kind: 'choice', prompt: 'You step on someone’s foot on the train. What do you say?', options: ['すみません。', 'いただきます。', 'いらっしゃいませ。'], answer: 0, explain: 'すみません: I’m sorry.' },
      { kind: 'choice', prompt: 'You are about to start eating. What do you say?', options: ['いただきます。', 'ごちそうさまでした。', 'おやすみなさい。'], answer: 0, explain: 'いただきます comes before a meal, ごちそうさまでした after it.' },
      { kind: 'choice', prompt: 'A friend comes to your home. What do you say?', options: ['どうぞ、はいって ください。', 'いってきます。', 'おだいじに。'], answer: 0, explain: 'どうぞ、はいって ください: please come in.' },
      { kind: 'choice', prompt: 'Your friend is ill. What do you say?', options: ['おだいじに。', 'おめでとうございます。', 'いただきます。'], answer: 0, explain: 'おだいじに: get well soon.' },
      { kind: 'choice', prompt: 'You want to know the price of a hat in a shop. What do you say?', options: ['これは いくらですか。', 'これは だれですか。', 'これを かしましょうか。'], answer: 0, explain: 'いくら asks the price.' },
      { kind: 'choice', prompt: 'You see that a colleague’s bag is heavy. What do you say?', options: ['もちましょうか。', 'もって ください。', 'もちませんでした。'], answer: 0, explain: '～ましょうか offers help: shall I carry it?' },
    ],
  },
  L4: {
    instructionEn: 'There is no picture. Listen to the sentence and choose the best reply from 1 to 3.',
    keyWords: [['えなどが ありません', 'there is no picture'], ['ぶん', 'sentence']],
    what: 'You hear one short sentence, then three replies. Choose the reply that fits.',
    howTo: ['Listen to what kind of sentence it is: a question, a thanks, an invitation.', 'Think of what you would reply.', 'Choose the reply that matches, in the right tense.'],
    tip: 'It is fast and there is nothing to read. Answer straight away and get ready for the next one.',
    practice: [
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'おなまえは?', listenOnly: true, options: ['ラムです。', 'ネパールです。', 'はたちです。'], answer: 0, explain: '"Your name?" "I’m Ram."' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'いっしょに ひるごはんを たべませんか。', listenOnly: true, options: ['ええ、いいですね。', 'はい、たべました。', 'いいえ、ひるごはんです。'], answer: 0, explain: 'An invitation (〜ませんか): "Yes, that sounds good."' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'いくらですか。', listenOnly: true, options: ['さんびゃくえんです。', 'さんじです。', 'さんにんです。'], answer: 0, explain: 'A price needs えん.' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'あの ひとは だれですか。', listenOnly: true, options: ['たなかさんです。', 'あそこです。', 'あしたです。'], answer: 0, explain: 'だれ asks who.' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'ありがとうございます', listenOnly: true, options: ['どういたしまして。', 'ごめんなさい。', 'いただきます。'], answer: 0, explain: '“Thank you.” “You’re welcome.”' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'がくせいですか。', listenOnly: true, options: ['いいえ、かいしゃいんです。', 'はい、がっこうです。', 'いいえ、ほんです。'], answer: 0, explain: '“Are you a student?” “No, I’m a company employee.”' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'だいじょうぶですか', listenOnly: true, options: ['はい、だいじょうぶです。', 'はい、さようなら。', 'はい、ひとつです。'], answer: 0, explain: '“Are you all right?” “Yes, I’m fine.”' },
      { kind: 'choice', prompt: 'Listen. Choose the best reply.', speak: 'ごちゅうもんは おきまりですか', listenOnly: true, options: ['カレーを ください。', 'カレーを たべました。', 'カレーは いくつですか。'], answer: 0, explain: 'The waiter asks if you have decided, so you order.' },
    ],
  },
};

const READING_CODES = ['V1', 'V2', 'V3', 'V4', 'G1', 'G2', 'G3', 'R1', 'R2', 'R3'];
const LISTENING_CODES = ['L1', 'L2', 'L3', 'L4'];

function taskLessons(skill: 'reading' | 'listening', codes: string[]): Lesson[] {
  // N5's tasks: one set only at another level has no lesson here.
  return syllabusData.exams.JLPT.skills[skill].topics.filter(topic => !('level' in topic)).map(({ name, simpleDescription }, i) => {
    const code = codes[i];
    const { practice, ...intro } = GUIDES[code];
    return {
      id: code.toLowerCase(),
      title: `${code} · ${name}`,
      summary: simpleDescription,
      exercises: [{ kind: 'taskIntro', ...intro }, ...practice],
      practice: { code, skill, typeKey: typeKey(name) },
    };
  });
}

export const JLPT_N5: Unit = {
  id: 'jlpt-n5',
  number: 8,
  title: 'JLPT N5',
  description: 'Every task in the test, one lesson each: what it is, how to answer it, and a few easy questions in its style.',
  emoji: '🎯',
  // Each task stands alone, and the practice page links to its own lesson.
  anyOrder: true,
  lessons: [...taskLessons('reading', READING_CODES), ...taskLessons('listening', LISTENING_CODES)],
};
