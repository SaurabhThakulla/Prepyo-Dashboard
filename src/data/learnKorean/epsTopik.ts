import syllabusData from '@/data/syllabus-topics.json';
import { typeKey } from '@/lib/syllabus';
import { Exercise, Lesson, TaskIntroExercise, Unit } from './types';

/**
 * One lesson per EPS-TOPIK task. Each explains the task in plain English, then
 * gives two or three easy questions in its style. The task names and their
 * order come from the syllabus (R1–R9 are the reading tasks in order, L1–L7
 * the listening ones), which is also the order of EPS_TASK_META.
 *
 * The questions are our own, pitched at a beginner. They are not taken from
 * HRD Korea's sample papers.
 */
type Guide = Omit<TaskIntroExercise, 'kind'> & { practice: Exercise[] };

const GUIDES: Record<string, Guide> = {
  R1: {
    instructionEn: 'Look at the picture and choose the correct word or sentence.',
    keyWords: [['그림', 'picture'], ['보고', 'look and'], ['고르십시오', 'choose']],
    what: 'You see a picture. Four Korean words or short sentences are under it. One of them matches the picture.',
    howTo: ['Look at the picture and say in your head what it shows.', 'Read each option. Cross out the ones you know are wrong.', 'Choose the one that matches.'],
    tip: 'Most of these are everyday things: food, tools, places and actions. The vocabulary units help most here.',
    practice: [
      { kind: 'choice', prompt: 'Choose the word for the picture.', picture: '🧤', options: ['장갑', '모자', '가위', '상자'], answer: 0, explain: '장갑 (jang-gap) is gloves.' },
      { kind: 'choice', prompt: 'Choose the sentence for the picture.', picture: '🍽️', options: ['밥을 먹어요', '물을 마셔요', '잠을 자요', '회사에 가요'], answer: 0, explain: '밥을 먹어요: I eat a meal.' },
      { kind: 'choice', prompt: 'Choose the word for the picture.', picture: '🔨', options: ['망치', '가위', '장갑', '드릴'], answer: 0, explain: '망치 (mang-chi) is a hammer.' },
      { kind: 'choice', prompt: 'Choose the word for the picture.', picture: '☂️', options: ['우산', '모자', '신발', '바지'], answer: 0, explain: '우산 (u-san) is an umbrella.' },
      { kind: 'choice', prompt: 'Choose the word for the picture.', picture: '🚌', options: ['버스', '택시', '지하철', '비행기'], answer: 0, explain: '버스 (beo-seu) is a bus.' },
      { kind: 'choice', prompt: 'Choose the sentence for the picture.', picture: '😴', options: ['잠을 자요', '책을 읽어요', '일을 해요', '밥을 먹어요'], answer: 0, explain: '잠을 자요: sleeping.' },
      { kind: 'choice', prompt: 'Choose the word for the picture.', picture: '🧯', options: ['소화기', '세탁기', '냉장고', '손전등'], answer: 0, explain: '소화기 (so-hwa-gi) is a fire extinguisher.' },
      { kind: 'choice', prompt: 'Choose the sentence for the picture.', picture: '🥛', options: ['우유를 마셔요', '커피를 마셔요', '사과를 먹어요', '손을 씻어요'], answer: 0, explain: '우유 is milk; 마셔요 is drink.' },
    ],
  },
  R2: {
    instructionEn: 'Which of the following has the underlined part used correctly?',
    keyWords: [['밑줄 친 부분', 'the underlined part'], ['맞는 것', 'the correct one']],
    what: 'Four sentences each have one part underlined. Only one of them uses the grammar correctly.',
    howTo: ['Look only at the underlined part.', 'Check the small word endings, like 을/를 and 은/는.', 'Choose the sentence where it is right.'],
    tip: 'After a consonant use 을 and 은. After a vowel use 를 and 는. That rule alone answers many of these.',
    practice: [
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['물[을] 마셔요', '물[를] 마셔요', '우유[을] 마셔요', '밥[를] 먹어요'], answer: 0, explain: '물 ends in a consonant (ㄹ), so it takes 을.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['저[은] 학생이에요', '저[는] 학생이에요', '저[을] 학생이에요', '저[를] 학생이에요'], answer: 1, explain: '저 ends in a vowel, so it takes 는. 학생 (hak-saeng) means student.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['사과[를] 먹어요', '사과[을] 먹어요', '빵[를] 먹어요', '라면[를] 먹어요'], answer: 0, explain: '사과 ends in a vowel, so it takes 를.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['회사[에] 가요', '회사[을] 가요', '회사[이] 가요', '회사[는을] 가요'], answer: 0, explain: 'The place you go to takes 에.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['공장[에서] 일해요', '공장[을] 일해요', '공장[이] 일해요', '공장[를] 일해요'], answer: 0, explain: 'The place where you do something takes 에서.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['어제 친구를 [만났어요]', '어제 친구를 [만날 거예요]', '내일 친구를 [만났어요]', '내일 친구를 [만났습니다]'], answer: 0, explain: '어제 is yesterday, so the past: 만났어요. 내일 is tomorrow.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['가방[이] 있어요', '가방[가] 있어요', '모자[이] 있어요', '우유[이] 있어요'], answer: 0, explain: 'After a consonant 이, after a vowel 가. 가방 ends in ㅇ.' },
      { kind: 'choice', prompt: 'Which underlined part is correct?', options: ['저는 고기를 [안 먹어요]', '저는 고기를 [먹어요 안]', '저는 고기를 [안 먹지]', '저는 고기를 [먹안어요]'], answer: 0, explain: '안 goes straight before the verb.' },
    ],
  },
  R3: {
    instructionEn: 'Read the following and answer the question.',
    keyWords: [['글', 'text, writing'], ['읽고', 'read and'], ['물음', 'question'], ['답하십시오', 'answer']],
    what: 'You read a sign, a notice or a simple chart, the kind you see at work or in town, and answer a question about it.',
    howTo: ['Read the question first so you know what to look for.', 'Find that part of the sign or chart.', 'Choose the answer it supports.'],
    tip: 'Learn the common signs by sight: 금연 (no smoking), 출입 금지 (no entry), 위험 (danger), 조심하세요 (be careful).',
    practice: [
      { kind: 'choice', prompt: 'What does this sign mean?', ko: '금연', sign: true, options: ['No smoking', 'No entry', 'Exit', 'Be careful'], answer: 0 },
      { kind: 'choice', prompt: 'What does this sign mean?', ko: '출입 금지', sign: true, options: ['No entry', 'Danger', 'Toilet', 'No smoking'], answer: 0 },
      { kind: 'choice', prompt: 'What does this sign mean?', ko: '위험', sign: true, options: ['Danger', 'Exit', 'Toilet', 'Parking'], answer: 0, explain: '위험 (wi-heom) is danger.' },
      { kind: 'choice', prompt: 'What does this sign mean?', ko: '비상구', sign: true, options: ['Emergency exit', 'No entry', 'Lift', 'Fire extinguisher'], answer: 0, explain: '비상구 (bi-sang-gu) is the way out in an emergency.' },
      { kind: 'choice', prompt: 'What does this sign tell you to do?', ko: '조심하세요', sign: true, options: ['Be careful', 'Be quiet', 'Wait here', 'Wash your hands'], answer: 0, explain: '조심하세요: please be careful.' },
      { kind: 'choice', prompt: 'What does this sign tell you?', ko: '만지지 마세요', sign: true, options: ['Do not touch', 'Do not run', 'Do not smoke', 'Do not enter'], answer: 0, explain: '만지다 is to touch; -지 마세요 is do not.' },
      { kind: 'choice', prompt: 'When is this pharmacy closed?', ko: '약국　월요일~금요일 09:00~18:00　토요일 09:00~13:00　일요일 휴무', options: ['On Sunday', 'On Saturday morning', 'On Monday', 'On Friday'], answer: 0, explain: '일요일 휴무: closed on Sundays.' },
      { kind: 'choice', prompt: 'You order ramen and coffee. How much is it?', ko: '김치찌개 7,000원　라면 4,000원　커피 2,000원', options: ['6,000원', '9,000원', '11,000원', '4,000원'], answer: 0, explain: '4,000 + 2,000 = 6,000 won.' },
    ],
  },
  R4: {
    instructionEn: 'Which one is related to the following word?',
    keyWords: [['단어', 'word'], ['관계있는', 'related']],
    what: 'You get one word. Choose the word that belongs with it, like a place and the person who works there.',
    howTo: ['Picture the word in real life.', 'Ask: which option would I find there, or use with it?', 'Choose that one.'],
    tip: 'Think in pairs: 병원 and 의사, 은행 and 돈, 가게 and 물건.',
    practice: [
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '병원', options: ['의사', '버스', '망치', '김치'], answer: 0, explain: '병원 (hospital) goes with 의사 (doctor).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '은행', options: ['돈', '사과', '안전모', '기숙사'], answer: 0, explain: '은행 (bank) goes with 돈 (money).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '식당', options: ['밥', '망치', '약', '침대'], answer: 0, explain: '식당 (restaurant) goes with 밥 (a meal).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '학교', options: ['선생님', '의사', '경찰', '선장'], answer: 0, explain: '학교 (school) goes with 선생님 (teacher).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '비', options: ['우산', '숟가락', '돈', '책'], answer: 0, explain: '비 (rain) goes with 우산 (umbrella).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '약국', options: ['약', '옷', '고기', '표'], answer: 0, explain: '약국 (pharmacy) goes with 약 (medicine).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '회사', options: ['직원', '환자', '학생', '어부'], answer: 0, explain: '회사 (company) goes with 직원 (employee).' },
      { kind: 'choice', prompt: 'Which word goes with this one?', ko: '불', options: ['소화기', '냉장고', '우산', '열쇠'], answer: 0, explain: '불 (fire) goes with 소화기 (fire extinguisher).' },
    ],
  },
  R5: {
    instructionEn: 'Choose the best answer for the blank.',
    keyWords: [['빈칸', 'the blank'], ['알맞은 것', 'the right one']],
    what: 'A sentence or two has a gap. Choose the word that makes it make sense.',
    howTo: ['Read the whole sentence, not only the words next to the gap.', 'Say what the gap must mean in English.', 'Choose the Korean word with that meaning.'],
    tip: 'The first sentence often gives the reason and the second the action. 배가 고파요 (I am hungry) leads to 먹어요 (eat).',
    practice: [
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '배가 고파요. 밥을 ___.', options: ['먹어요', '마셔요', '자요', '꺼요'], answer: 0, explain: "I'm hungry. I eat a meal." },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '목이 말라요. 물을 ___.', options: ['자요', '마셔요', '가요', '켜요'], answer: 1, explain: "목이 말라요 means I'm thirsty, so: I drink water." },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '머리가 아파요. 약을 ___.', options: ['먹어요', '입어요', '타요', '읽어요'], answer: 0, explain: 'In Korean you “eat” medicine: 약을 먹어요.' },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '추워요. 창문을 ___.', options: ['닫아요', '열어요', '먹어요', '신어요'], answer: 0, explain: 'I’m cold, so I close the window.' },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '비가 와요. ___이 필요해요.', options: ['우산', '안경', '지갑', '수박'], answer: 0, explain: 'It is raining: you need an umbrella.' },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '피곤해요. 일찍 ___.', options: ['자요', '일해요', '사요', '만나요'], answer: 0, explain: 'I’m tired, so I sleep early.' },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '돈이 없어요. 은행에서 돈을 ___.', options: ['찾아요', '신어요', '마셔요', '씻어요'], answer: 0, explain: '돈을 찾다 is to withdraw money.' },
      { kind: 'choice', prompt: 'Choose the word for the blank.', ko: '공장에서는 위험해요. 안전모를 꼭 ___.', options: ['쓰세요', '신으세요', '드세요', '타세요'], answer: 0, explain: 'You 쓰다 a helmet or hat, and 신다 shoes.' },
    ],
  },
  R6: {
    instructionEn: 'Choose the word that fits the description.',
    keyWords: [['설명', 'description'], ['어휘', 'word, vocabulary']],
    what: 'A short sentence describes something. Choose the word it describes.',
    howTo: ['Find the key idea: a place, a person or a thing.', 'Think which word fits that idea.', 'Choose it.'],
    tip: '곳 (got) means "place" and 사람 means "person". They tell you what kind of word to look for.',
    practice: [
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '아플 때 가는 곳이에요.', options: ['병원', '은행', '공장', '가게'], answer: 0, explain: 'A place you go when you are sick: a hospital.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '돈을 보내거나 바꾸는 곳이에요.', options: ['약국', '은행', '역', '기숙사'], answer: 1, explain: 'A place where you send or change money: a bank.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '약을 사는 곳이에요.', options: ['약국', '식당', '우체국', '학교'], answer: 0, explain: 'A place where you buy medicine: a pharmacy.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '아픈 사람을 치료하는 사람이에요.', options: ['의사', '요리사', '경찰', '운전기사'], answer: 0, explain: 'A person who treats sick people: a doctor.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '비가 올 때 쓰는 물건이에요.', options: ['우산', '장갑', '안경', '가위'], answer: 0, explain: 'A thing you use when it rains: an umbrella.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '편지나 소포를 보내는 곳이에요.', options: ['우체국', '은행', '시장', '공원'], answer: 0, explain: 'A place where you send letters and parcels: the post office.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '일하고 매달 받는 돈이에요.', options: ['월급', '세금', '영수증', '보험'], answer: 0, explain: 'Money you get every month for work: wages.' },
      { kind: 'choice', prompt: 'Which word fits the description?', ko: '음식을 차갑게 보관하는 기계예요.', options: ['냉장고', '세탁기', '에어컨', '컴퓨터'], answer: 0, explain: 'A machine that keeps food cold: a refrigerator.' },
    ],
  },
  R7: {
    instructionEn: 'Read the text and choose what it is about.',
    keyWords: [['무엇에 대한 글', 'what the text is about']],
    what: 'You read a few sentences and choose the topic, such as the weather, a daily routine or a hobby.',
    howTo: ['Read it once without stopping at hard words.', 'Notice which idea repeats.', 'Choose the topic that covers the whole text, not one detail.'],
    tip: 'Wrong options are often one small detail from the text. The right one is the big picture.',
    practice: [
      { kind: 'choice', prompt: 'What is this text about?', ko: '저는 아침 일곱 시에 일어나요. 여덟 시에 회사에 가요. 저녁 여섯 시에 집에 와요.', options: ['하루 생활 (my day)', '음식 (food)', '날씨 (the weather)', '쇼핑 (shopping)'], answer: 0, explain: 'I get up at 7, go to work at 8 and come home at 6: a daily routine.' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '오늘은 비가 와요. 바람도 많이 불어요. 우산이 필요해요.', options: ['날씨 (the weather)', '가족 (family)', '일 (work)', '병원 (hospital)'], answer: 0, explain: 'Rain, wind and an umbrella: the weather.' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '저는 주말마다 산에 가요. 친구와 같이 걸어요. 산에서 사진도 찍어요.', options: ['취미 (a hobby)', '직업 (a job)', '병 (an illness)', '교통 (transport)'], answer: 0, explain: 'Going to the mountains every weekend: a hobby.' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '우리 집은 네 명이에요. 아버지, 어머니, 동생, 그리고 저예요.', options: ['가족 (family)', '친구 (friends)', '회사 (a company)', '음식 (food)'], answer: 0, explain: 'Father, mother, younger sibling and me: family.' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '작업 전에 안전모를 쓰세요. 기계를 끄고 청소하세요.', options: ['작업 안전 (safety at work)', '점심시간 (lunch time)', '휴가 (a holiday)', '날씨 (the weather)'], answer: 0, explain: 'Wear a helmet, switch the machine off before cleaning: safety.' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '김치는 배추로 만들어요. 조금 맵지만 맛있어요.', options: ['음식 (food)', '옷 (clothes)', '운동 (sport)', '여행 (travel)'], answer: 0, explain: 'Kimchi, spicy but tasty: food.' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '다음 주에 고향에 가요. 비행기 표를 샀어요. 부모님 선물도 샀어요.', options: ['고향 방문 (a visit home)', '이사 (moving house)', '병원 예약 (a hospital booking)', '한국어 수업 (a Korean class)'], answer: 0, explain: 'Tickets and presents for a trip home (고향).' },
      { kind: 'choice', prompt: 'What is this text about?', ko: '이 휴대폰은 화면이 커요. 가볍고 가격도 싸요.', options: ['휴대폰 소개 (a phone)', '전화번호 (a phone number)', '은행 이용 (using a bank)', '약속 (an appointment)'], answer: 0, explain: 'Screen, weight and price all describe a phone.' },
    ],
  },
  R8: {
    instructionEn: 'Read the text and choose the statement that matches it.',
    keyWords: [['내용', 'content'], ['같은 것', 'the same one']],
    what: 'You read a short text, then choose the one statement that says the same thing as the text.',
    howTo: ['Read the options first.', 'Check each one against the text, word by word.', 'One small change, like a different day or number, makes an option wrong.'],
    tip: 'Watch days, times and numbers closely. That is where the wrong options differ.',
    practice: [
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '우리 공장은 월요일부터 금요일까지 일해요. 토요일과 일요일에는 쉬어요.', options: ['토요일에 쉬어요 (rest on Saturday)', '토요일에 일해요 (work on Saturday)', '월요일에 쉬어요 (rest on Monday)', '매일 일해요 (work every day)'], answer: 0, explain: 'The factory works Monday to Friday and rests on Saturday and Sunday.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '저는 네팔에서 왔어요. 한국에 온 지 일 년 됐어요.', options: ['한국에서 일 년 살았어요 (one year in Korea)', '네팔에서 일 년 살았어요 (one year in Nepal)', '어제 한국에 왔어요 (came yesterday)', '한국 사람이에요 (is Korean)'], answer: 0, explain: '온 지 일 년 됐어요: it is a year since I came.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '오늘은 야근을 해요. 그래서 밤 아홉 시에 퇴근해요.', options: ['오늘 늦게까지 일해요 (works late today)', '오늘 쉬어요 (rests today)', '아홉 시에 출근해요 (starts at nine)', '매일 야근해요 (overtime every day)'], answer: 0, explain: '야근 is night overtime; 퇴근 is leaving work.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '시장은 마트보다 싸요. 하지만 마트가 집에서 더 가까워요.', options: ['시장이 더 싸요 (the market is cheaper)', '마트가 더 싸요 (the supermarket is cheaper)', '시장이 더 가까워요 (the market is nearer)', '둘 다 멀어요 (both are far)'], answer: 0, explain: '마트보다 싸요: cheaper than the supermarket.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '점심시간은 열두 시부터 한 시까지예요. 식당은 이 층에 있어요.', options: ['점심시간은 한 시간이에요 (lunch is one hour)', '점심시간은 두 시간이에요 (lunch is two hours)', '식당은 일 층에 있어요 (the canteen is on floor 1)', '한 시에 점심을 시작해요 (lunch starts at one)'], answer: 0, explain: 'From 12 to 1 is one hour. 이 층 is the second floor.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '수진 씨는 커피를 안 마셔요. 차를 자주 마셔요.', options: ['수진 씨는 차를 마셔요 (drinks tea)', '수진 씨는 커피를 좋아해요 (likes coffee)', '수진 씨는 물만 마셔요 (drinks only water)', '수진 씨는 차가 있어요 (has a car)'], answer: 0, explain: '차 is tea here, because she drinks it.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '내일은 회사에 안 가요. 병원에서 검사를 받아요.', options: ['내일 병원에 가요 (goes to hospital tomorrow)', '내일 회사에 가요 (goes to work tomorrow)', '오늘 병원에 가요 (goes to hospital today)', '병원에서 일해요 (works at a hospital)'], answer: 0, explain: '검사를 받아요: has a check-up.' },
      { kind: 'choice', prompt: 'Which statement matches the text?', ko: '신발을 벗고 들어오세요. 슬리퍼는 문 옆에 있어요.', options: ['슬리퍼가 문 옆에 있어요 (slippers are by the door)', '신발을 신고 들어가요 (go in with shoes on)', '슬리퍼가 없어요 (there are no slippers)', '문을 닫아야 해요 (you must shut the door)'], answer: 0, explain: 'Take your shoes off; the slippers are beside the door.' },
    ],
  },
  R9: {
    instructionEn: 'Read the description and choose the matching picture.',
    keyWords: [['설명', 'description'], ['그림', 'picture']],
    what: 'The reverse of Picture to Word: you read a sentence and choose the picture it describes. It is in the official standard, but how often it appears varies.',
    howTo: ['Read the sentence and picture it in your head.', 'Look for the key noun or action.', 'Choose the picture that shows it.'],
    tip: 'Nouns and verbs you already know carry the answer. Skip the words you do not know.',
    practice: [
      { kind: 'choice', prompt: 'Which picture matches?', ko: '비가 와요. 우산이 필요해요.', options: ['☂️', '🕶️', '🧤', '👟'], pictureOptions: true, answer: 0, explain: "It's raining, so you need an umbrella (우산)." },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '안전모를 써요.', options: ['⛑️', '🧢', '🎧', '👓'], pictureOptions: true, answer: 0, explain: 'I wear a safety helmet (안전모).' },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '버스를 기다려요.', pictureOptions: true, options: ['🚌', '✈️', '🚲', '🚢'], answer: 0, explain: 'I wait for the bus (버스).' },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '손을 씻어요.', pictureOptions: true, options: ['🧼', '🍚', '📖', '🔨'], answer: 0, explain: '손을 씻어요: I wash my hands.' },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '전화를 해요.', pictureOptions: true, options: ['📞', '📺', '📷', '🔑'], answer: 0, explain: '전화 is a phone call.' },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '생선을 사요.', pictureOptions: true, options: ['🐟', '🥩', '🥚', '🥕'], answer: 0, explain: '생선 is fish.' },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '책을 읽어요.', pictureOptions: true, options: ['📖', '🎵', '⚽', '🍳'], answer: 0, explain: '책을 읽어요: I read a book.' },
      { kind: 'choice', prompt: 'Which picture matches?', ko: '눈이 와요.', pictureOptions: true, options: ['❄️', '☀️', '🌧️', '🌙'], answer: 0, explain: '눈 is snow here. It also means eye.' },
    ],
  },
  L1: {
    instructionEn: 'Choose what you heard.',
    keyWords: [['들은 것', 'what you heard']],
    what: 'You hear one word or short sentence. Choose the one you heard. The options often sound alike.',
    howTo: ['Look at the options before the audio starts.', 'Listen for the first sound, then the last.', 'Choose it on the second play if you are unsure.'],
    tip: 'Options differ by one sound, like 사과 and 사자. Practise the Hangul lessons until those are easy.',
    practice: [
      { kind: 'choice', prompt: 'Listen. Which word did you hear?', speak: '사과', listenOnly: true, options: ['사과', '사자', '시계', '수건'], answer: 0, explain: '사과 (sa-gwa), apple.' },
      { kind: 'choice', prompt: 'Listen. What did you hear?', speak: '감사합니다', listenOnly: true, options: ['감사합니다', '죄송합니다', '안녕하세요', '반갑습니다'], answer: 0 },
      { kind: 'choice', prompt: 'Listen. Which word did you hear?', speak: '여섯', listenOnly: true, options: ['여섯', '여덟', '다섯', '일곱'], answer: 0, explain: '여섯 is six; 여덟 is eight.' },
      { kind: 'choice', prompt: 'Listen. Which word did you hear?', speak: '화요일', listenOnly: true, options: ['화요일', '수요일', '일요일', '토요일'], answer: 0, explain: '화요일 (hwa-yo-il) is Tuesday.' },
      { kind: 'choice', prompt: 'Listen. Which word did you hear?', speak: '추워요', listenOnly: true, options: ['추워요', '더워요', '매워요', '쉬워요'], answer: 0, explain: '추워요: it is cold.' },
      { kind: 'choice', prompt: 'Listen. Which word did you hear?', speak: '출근', listenOnly: true, options: ['출근', '퇴근', '결근', '야근'], answer: 0, explain: '출근 is going to work; 퇴근 is leaving it.' },
      { kind: 'choice', prompt: 'Listen. Which word did you hear?', speak: '커피', listenOnly: true, options: ['커피', '코피', '카드', '거리'], answer: 0, explain: '커피 (keo-pi) is coffee. 코피 is a nosebleed!' },
      { kind: 'choice', prompt: 'Listen. What did you hear?', speak: '문을 닫아요', listenOnly: true, options: ['문을 닫아요', '문을 열어요', '물을 닦아요', '문을 밀어요'], answer: 0, explain: '문을 닫아요: I close the door.' },
    ],
  },
  L2: {
    instructionEn: 'Listen and choose the picture related to what you heard.',
    keyWords: [['듣고', 'listen and'], ['들은 내용', 'what you heard'], ['관계있는 그림', 'the related picture']],
    what: 'You hear a word or sentence and choose the picture that matches it. The options are four pictures.',
    howTo: ['Look at all four pictures before the audio.', 'Name each one to yourself in Korean.', 'Listen for the noun or action and choose.'],
    tip: 'Say the Korean word for each picture before the audio starts. You will recognise it faster.',
    practice: [
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '사과를 먹어요', listenOnly: true, options: ['🍎', '🍜', '🥛', '🚌'], pictureOptions: true, answer: 0, explain: '사과를 먹어요: I eat an apple.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '버스를 타요', listenOnly: true, options: ['🚕', '🚌', '🚇', '🚲'], pictureOptions: true, answer: 1, explain: '버스를 타요: I take the bus.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '눈이 와요', listenOnly: true, pictureOptions: true, options: ['❄️', '☀️', '🌧️', '🌈'], answer: 0, explain: '눈이 와요: it is snowing.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '소화기', listenOnly: true, pictureOptions: true, options: ['🧯', '🔨', '🔦', '🪜'], answer: 0, explain: '소화기 is a fire extinguisher.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '돼지', listenOnly: true, pictureOptions: true, options: ['🐖', '🐄', '🐓', '🐐'], answer: 0, explain: '돼지 is a pig.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '담배를 피우지 마세요', listenOnly: true, pictureOptions: true, options: ['🚭', '🚳', '📵', '🚷'], answer: 0, explain: '담배 is a cigarette: do not smoke.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '장갑을 끼세요', listenOnly: true, pictureOptions: true, options: ['🧤', '👟', '🧢', '👓'], answer: 0, explain: '장갑을 끼세요: put on gloves.' },
      { kind: 'choice', prompt: 'Listen. Which picture matches?', speak: '커피', listenOnly: true, pictureOptions: true, options: ['☕', '🍺', '🍞', '🍇'], answer: 0, explain: '커피 is coffee.' },
    ],
  },
  L3: {
    instructionEn: 'Listen and choose the right answer to the question.',
    keyWords: [['질문', 'question'], ['대답', 'answer, reply']],
    what: 'Someone asks a question. Choose the reply that answers it.',
    howTo: ['Catch the question word: 뭐 (what), 어디 (where), 언제 (when), 몇 시 (what time), 얼마 (how much).', 'That word tells you what kind of answer fits.', 'Choose the reply of that kind.'],
    tip: 'A "what time" question needs a time. A "where" question needs a place. Wrong options often answer a different question.',
    practice: [
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '지금 몇 시예요?', listenOnly: true, options: ['두 시예요', '천 원이에요', '회사에 가요', '네, 좋아요'], answer: 0, explain: '"What time is it now?" needs a time: 두 시예요, "It is 2 o\'clock".' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '이거 얼마예요?', listenOnly: true, options: ['오천 원이에요', '세 시예요', '병원이에요', '괜찮아요'], answer: 0, explain: '"How much is this?" needs a price.' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '이름이 뭐예요?', listenOnly: true, options: ['라주예요', '두 시예요', '집에 가요', '천 원이에요'], answer: 0, explain: '“What is your name?” needs a name.' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '여기는 어디예요?', listenOnly: true, options: ['기숙사예요', '월요일이에요', '친구예요', '세 개예요'], answer: 0, explain: '어디 asks for a place: the dormitory.' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '지금 뭐 하고 있어요?', listenOnly: true, options: ['청소하고 있어요', '어제 청소했어요', '사무실이에요', '열 시예요'], answer: 0, explain: '-고 있어요 is what you are doing now.' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '얼마예요?', listenOnly: true, options: ['만 원이에요', '한 명이에요', '한 시예요', '일 층이에요'], answer: 0, explain: '얼마 asks the price.' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '어디예요?', listenOnly: true, options: ['버스 안이에요', '내일이에요', '사장님이에요', '이만 원이에요'], answer: 0, explain: '“Where are you?” “On the bus.”' },
      { kind: 'choice', prompt: 'Listen. Choose the right reply.', speak: '지금 몇 시예요?', listenOnly: true, options: ['아홉 시 반이에요', '구월이에요', '아홉 명이에요', '구 층이에요'], answer: 0, explain: '몇 시 asks the time: half past nine.' },
    ],
  },
  L4: {
    instructionEn: 'Listen and choose what comes next.',
    keyWords: [['이어지는 말', 'what is said next']],
    what: 'You hear the start of a conversation. Choose what the other person would naturally say next.',
    howTo: ['Work out the situation: greeting, thanks, apology or a request.', 'Think what people usually reply.', 'Choose that reply.'],
    tip: 'Learn common pairs: 감사합니다 → 아니에요 (you are welcome), 죄송합니다 → 괜찮아요 (it is okay).',
    practice: [
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '처음 뵙겠습니다.', listenOnly: true, options: ['네, 반갑습니다', '얼마예요?', '고장 났어요', '배고파요'], answer: 0, explain: '"Nice to meet you (first time)" → "Yes, nice to meet you".' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '늦어서 죄송합니다.', listenOnly: true, options: ['괜찮아요', '감사합니다', '안녕하세요', '맛있어요'], answer: 0, explain: '"Sorry I\'m late" → "It\'s okay".' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '감사합니다', listenOnly: true, options: ['아니에요', '배고파요', '안녕히 계세요', '몰라요'], answer: 0, explain: '“Thank you.” “You’re welcome.”' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '안녕히 가세요', listenOnly: true, options: ['안녕히 계세요', '처음 뵙겠습니다', '감기예요', '얼마예요?'], answer: 0, explain: 'The one who leaves says 안녕히 계세요 to the one who stays.' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '배고파요', listenOnly: true, options: ['같이 밥 먹어요', '약을 드세요', '우산을 쓰세요', '축하해요'], answer: 0, explain: '“I’m hungry.” “Let’s eat together.”' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '머리가 아파요', listenOnly: true, options: ['약을 드세요', '맛있게 드세요', '반갑습니다', '생일 축하해요'], answer: 0, explain: '“I have a headache.” “Take some medicine.”' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '도와주세요', listenOnly: true, options: ['네, 도와드릴게요', '네, 네팔 사람이에요', '아니요, 맛있어요', '네, 두 시예요'], answer: 0, explain: '“Please help me.” “Yes, I’ll help you.”' },
      { kind: 'choice', prompt: 'Listen. What comes next?', speak: '기계가 고장 났어요', listenOnly: true, options: ['전원을 끄세요', '많이 드세요', '잘 자요', '만나서 반가워요'], answer: 0, explain: '“The machine is broken.” “Switch off the power.”' },
    ],
  },
  L5: {
    instructionEn: 'Listen and choose the picture related to what you heard.',
    keyWords: [['듣고', 'listen and'], ['그림', 'picture']],
    what: 'You hear a number: a price, a time, a date or an amount. The pictures show different numbers. Choose the one you heard.',
    howTo: ['Look at how the numbers in the options differ.', 'Listen for the big unit first (천 = 1,000, 만 = 10,000), then the digit in front.', 'Choose the matching number.'],
    tip: 'Money and minutes use 일, 이, 삼. Hours use 한, 두, 세, 네. Revise the Numbers & time lesson first.',
    practice: [
      { kind: 'choice', prompt: 'Listen. How much is it?', speak: '이 사과는 삼천 원이에요.', listenOnly: true, options: ['₩3,000', '₩300', '₩30,000', '₩3,500'], answer: 0, explain: '삼천 원: 삼 (3) × 천 (1,000).' },
      { kind: 'choice', prompt: 'Listen. What time is it?', speak: '네 시 삼십 분이에요.', listenOnly: true, options: ['4:30', '3:40', '4:03', '10:30'], answer: 0, explain: '네 시 (4 o\'clock) 삼십 분 (30 minutes).' },
      { kind: 'choice', prompt: 'Listen. How much is it?', speak: '오천 원', listenOnly: true, options: ['₩5,000', '₩50,000', '₩500', '₩2,000'], answer: 0, explain: '오 (5) × 천 (1,000). 오 and 이 (2) are easy to mix up.' },
      { kind: 'choice', prompt: 'Listen. How much is it?', speak: '천 원', listenOnly: true, options: ['₩1,000', '₩10,000', '₩100', '₩7,000'], answer: 0, explain: '천 is 1,000. 만 is 10,000.' },
      { kind: 'choice', prompt: 'Listen. What time is it?', speak: '세 시', listenOnly: true, options: ['3:00', '4:00', '2:00', '6:00'], answer: 0, explain: '세 시 is three o’clock; 네 시 is four.' },
      { kind: 'choice', prompt: 'Listen. How many minutes?', speak: '삼십 분', listenOnly: true, options: ['30', '13', '40', '20'], answer: 0, explain: '삼 (3) + 십 (10) = 30. 십삼 is 13.' },
      { kind: 'choice', prompt: 'Listen. Which month is it?', speak: '유월', listenOnly: true, options: ['June', 'July', 'October', 'January'], answer: 0, explain: 'June is 유월, not 육월.' },
      { kind: 'choice', prompt: 'Listen. Which month is it?', speak: '시월', listenOnly: true, options: ['October', 'April', 'November', 'June'], answer: 0, explain: 'October is 시월, not 십월.' },
    ],
  },
  L6: {
    instructionEn: 'Listen and choose the right answer to the question.',
    keyWords: [['질문', 'question'], ['대답', 'answer']],
    what: 'You look at a picture and hear a question about it. Choose the answer that fits the picture.',
    howTo: ['Look at the picture before the audio.', 'Listen for the question word.', 'Answer from what the picture shows.'],
    tip: 'Name the place or thing in the picture in Korean before you listen.',
    practice: [
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '🏥', speak: '여기는 어디예요?', listenOnly: true, options: ['병원이에요', '은행이에요', '학교예요', '공장이에요'], answer: 0, explain: '"Where is this?" The picture shows a hospital (병원).' },
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '🏦', speak: '여기는 어디예요?', listenOnly: true, options: ['은행이에요', '병원이에요', '시장이에요', '공장이에요'], answer: 0, explain: 'The picture shows a bank (은행).' },
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '🏭', speak: '여기는 어디예요?', listenOnly: true, options: ['공장이에요', '학교예요', '바다예요', '약국이에요'], answer: 0, explain: 'The picture shows a factory (공장).' },
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '🏫', speak: '여기는 어디예요?', listenOnly: true, options: ['학교예요', '병원이에요', '식당이에요', '은행이에요'], answer: 0, explain: 'The picture shows a school (학교).' },
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '🍚', speak: '지금 뭐 하고 있어요?', listenOnly: true, options: ['밥을 먹고 있어요', '잠을 자고 있어요', '운전하고 있어요', '책을 읽고 있어요'], answer: 0, explain: '“What are you doing now?” The picture shows a meal.' },
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '📖', speak: '지금 뭐 하고 있어요?', listenOnly: true, options: ['책을 읽고 있어요', '요리하고 있어요', '청소하고 있어요', '전화하고 있어요'], answer: 0, explain: 'The picture shows a book: reading.' },
      { kind: 'choice', prompt: 'Look at the bottle of water and listen. Choose the answer.', picture: '💧', speak: '이거 얼마예요?', listenOnly: true, options: ['천 원이에요', '한 시예요', '물이에요', '편의점이에요'], answer: 0, explain: 'The question asks the price, not what it is.' },
      { kind: 'choice', prompt: 'Look at the picture and listen. Choose the answer.', picture: '🧹', speak: '지금 뭐 하고 있어요?', listenOnly: true, options: ['청소하고 있어요', '수영하고 있어요', '밥을 먹고 있어요', '자고 있어요'], answer: 0, explain: 'The picture shows a broom: cleaning (청소).' },
    ],
  },
  L7: {
    instructionEn: 'Listen and choose the right answer to the question.',
    keyWords: [['질문', 'question'], ['대답', 'answer']],
    what: 'You hear a short conversation between two people, then answer a question about it.',
    howTo: ['Read the question and options before the audio.', 'Listen for who says what.', 'Choose the answer the conversation supports.'],
    tip: 'In the test the speakers are 남 (man) and 여 (woman). Keep track of which one the question is about.',
    practice: [
      { kind: 'choice', prompt: 'Listen. What is wrong with the woman?', speak: '남: 어디 아파요? 여: 머리가 아파요.', listenOnly: true, options: ['She has a headache', 'Her stomach hurts', 'She is hungry', 'She is late'], answer: 0, explain: 'Man: "Where does it hurt?" Woman: "My head hurts."' },
      { kind: 'choice', prompt: 'Listen. Where is the man going?', speak: '여: 어디 가요? 남: 은행에 가요.', listenOnly: true, options: ['To the bank', 'To the hospital', 'Home', 'To the factory'], answer: 0, explain: 'Woman: "Where are you going?" Man: "I\'m going to the bank."' },
      { kind: 'choice', prompt: 'Listen. What does the woman need?', speak: '남: 어디 아파요? 여: 머리가 아파요.', listenOnly: true, options: ['A painkiller', 'An umbrella', 'A bus ticket', 'A meal'], answer: 0, explain: 'Her head hurts, so 진통제, a painkiller.' },
      { kind: 'choice', prompt: 'Listen. What will the man probably do there?', speak: '여: 어디 가요? 남: 은행에 가요.', listenOnly: true, options: ['Send money', 'See a doctor', 'Buy vegetables', 'Take a train'], answer: 0, explain: 'He is going to the bank (은행).' },
      { kind: 'choice', prompt: 'Listen. When will the speaker go to the hospital?', speak: '내일 병원에 갈 거예요', listenOnly: true, options: ['Tomorrow', 'Today', 'Yesterday', 'Next week'], answer: 0, explain: '내일 is tomorrow.' },
      { kind: 'choice', prompt: 'Listen. What is the speaker doing?', speak: '상자를 옮기고 있어요', listenOnly: true, options: ['Moving boxes', 'Cleaning the floor', 'Fixing a machine', 'Having a rest'], answer: 0, explain: '상자 is a box; 옮기다 is to move.' },
      { kind: 'choice', prompt: 'Listen. What did the speaker do yesterday?', speak: '어제 친구를 만났어요', listenOnly: true, options: ['Met a friend', 'Went to work', 'Called home', 'Bought clothes'], answer: 0, explain: '친구를 만났어요: met a friend.' },
      { kind: 'choice', prompt: 'Listen. What is not allowed here?', speak: '여기에서 사진을 찍지 마세요', listenOnly: true, options: ['Taking photos', 'Smoking', 'Eating', 'Parking'], answer: 0, explain: '사진을 찍다 is to take a photo.' },
    ],
  },
};

function taskLessons(skill: 'reading' | 'listening', prefix: 'R' | 'L'): Lesson[] {
  return syllabusData.exams.EPS_TOPIK.skills[skill].topics.map(({ name, simpleDescription }, i) => {
    const code = `${prefix}${i + 1}`;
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

export const EPS_TOPIK: Unit = {
  id: 'eps-topik',
  number: 9,
  title: 'EPS-TOPIK',
  description: 'Every task in the test, one lesson each: what it is, how to answer it, and a few easy questions in its style.',
  emoji: '🎯',
  // Each task stands alone, and the practice page links to its own lesson.
  anyOrder: true,
  lessons: [...taskLessons('reading', 'R'), ...taskLessons('listening', 'L')],
};
