import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 4: direct object pronouns, indirect object pronouns,
 * y and en, stressed pronouns, possessive pronouns, demonstrative pronouns,
 * and relative pronouns (qui, que, où, dont, lequel).
 */
export const FR_INT_PRONOUNS: Unit = {
  id: 'fr-int-pronouns',
  number: 4,
  title: 'Pronouns',
  description: 'Stop repeating nouns by mastering le/la/les, lui/leur, y and en, stressed pronouns, and relative pronouns.',
  emoji: '🎯',
  lessons: [
    vocabLesson('direct-obj', 'Direct object pronouns', 'Replace "him, her, it, them" before the verb', [
      { ko: 'je le vois', roman: 'zhuh luh VWAH', en: 'I see him / it (masc.)' },
      { ko: 'je la connais', roman: 'zhuh la koh-NEH', en: 'I know her / it (fem.)' },
      { ko: 'je les achète', roman: 'zhuh lay za-SHEHT', en: 'I buy them' },
      { ko: "il m'aide", roman: 'eel MEHD', en: 'he helps me' },
      { ko: 'nous vous écoutons', roman: 'noo voo zay-koo-TOHN', en: 'we are listening to you' },
      { ko: 'elle nous attend', roman: 'ehl noo za-TAHN', en: 'she is waiting for us' },
    ], F),
    vocabLesson('indirect-obj', 'Indirect object pronouns', 'Replace "à + person" with lui or leur', [
      { ko: 'je lui parle', roman: 'zhuh lwee PARL', en: 'I speak to him / her' },
      { ko: 'je leur écris', roman: 'zhuh luhr ay-KREE', en: 'I write to them' },
      { ko: 'elle me téléphone', roman: 'ehl muh tay-lay-FOHN', en: 'she calls me' },
      { ko: 'il nous répond', roman: 'eel noo ray-POHN', en: 'he answers us' },
      { ko: 'je vous donne', roman: 'zhuh voo DOHN', en: 'I give to you' },
      { ko: 'tu lui demandes', roman: 'too lwee duh-MAHND', en: 'you ask him / her' },
    ], F),
    vocabLesson('pronoun-y', 'The pronoun y', 'Replaces "à/en/dans + place or thing"', [
      { ko: "j'y vais", roman: 'zhee VEH', en: 'I am going there' },
      { ko: "j'y habite", roman: 'zhee a-BEET', en: 'I live there' },
      { ko: "j'y pense", roman: 'zhee PAHNS', en: 'I am thinking about it' },
      { ko: 'nous y restons', roman: 'noo zee rehs-TOHN', en: 'we are staying there' },
      { ko: 'allez-y', roman: 'a-lay-ZEE', en: 'go ahead; after you' },
      { ko: 'on y va', roman: 'ohn nee VAH', en: "let's go" },
    ], F),
    vocabLesson('pronoun-en', 'The pronoun en', 'Replaces "de + noun" or quantities', [
      { ko: "j'en veux", roman: 'zhahn VUH', en: 'I want some' },
      { ko: "j'en ai deux", roman: 'zhahn nay DUH', en: 'I have two of them' },
      { ko: "j'en parle", roman: 'zhahn PARL', en: 'I am talking about it' },
      { ko: "il n'y en a plus", roman: 'eel nyahn na PLOO', en: 'there is none left' },
      { ko: "j'en suis sûr", roman: 'zhahn swee SOOR', en: 'I am sure of it' },
      { ko: "vous en prenez ?", roman: 'voo zahn pruh-NAY', en: 'are you taking some?' },
    ], F),
    vocabLesson('stressed-pronouns', 'Stressed pronouns', 'Used after prepositions or for emphasis', [
      { ko: 'avec moi', roman: 'a-vehk MWAH', en: 'with me' },
      { ko: 'pour toi', roman: 'poor TWAH', en: 'for you (casual)' },
      { ko: 'chez lui', roman: 'shay LWEE', en: 'at his place' },
      { ko: 'sans elle', roman: 'sahn ZEHL', en: 'without her' },
      { ko: 'devant eux', roman: 'duh-vahn TUH', en: 'in front of them (masc.)' },
      { ko: "c'est moi", roman: 'seh MWAH', en: 'it is me' },
    ], F),
    vocabLesson('double-pronouns', 'Double pronouns', 'Combining two pronouns in one sentence', [
      { ko: 'je te le donne', roman: 'zhuh tuh luh DOHN', en: 'I give it to you' },
      { ko: 'il me la montre', roman: 'eel muh la MOHN-truh', en: 'he shows it to me' },
      { ko: 'je le lui dis', roman: 'zhuh luh lwee DEE', en: 'I tell it to him / her' },
      { ko: 'elle nous en parle', roman: 'ehl noo zahn PARL', en: 'she talks to us about it' },
      { ko: 'nous les y avons vus', roman: 'noo lay zee a-vohn VOO', en: 'we saw them there' },
      { ko: 'je vous le promets', roman: 'zhuh voo luh proh-MEH', en: 'I promise it to you' },
    ], F),
    vocabLesson('rel-qui-que', 'Relative pronouns: qui and que', 'qui is the subject, que is the object', [
      { ko: 'la personne qui parle', roman: 'la pehr-sohn kee PARL', en: 'the person who is speaking' },
      { ko: 'le livre que je lis', roman: 'luh LEE-vruh kuh zhuh LEE', en: 'the book that I am reading' },
      { ko: 'le bus qui arrive', roman: 'luh boos kee a-REEV', en: 'the bus that is arriving' },
      { ko: 'le film que nous avons vu', roman: 'luh feelm kuh noo za-vohn VOO', en: 'the movie that we saw' },
      { ko: 'ce qui est important', roman: 'suh kee eh tehm-pohr-TAHN', en: 'what is important' },
      { ko: 'ce que je veux', roman: 'suh kuh zhuh VUH', en: 'what I want' },
    ], F),
    vocabLesson('rel-ou-dont', 'Relative pronouns: où and dont', 'Places/times with où; "de" phrases with dont', [
      { ko: 'la ville où je vis', roman: 'la veel oo zhuh VEE', en: 'the city where I live' },
      { ko: 'le jour où il est né', roman: 'luh zhoor oo eel eh NAY', en: 'the day when he was born' },
      { ko: 'le livre dont je parle', roman: 'luh LEE-vruh dohn zhuh PARL', en: 'the book that I am talking about' },
      { ko: "l'homme dont la fille", roman: 'lohm dohn la FEEY', en: 'the man whose daughter' },
      { ko: 'ce dont j’ai besoin', roman: 'suh dohn zhay buh-ZWEHN', en: 'what I need' },
      { ko: 'au moment où', roman: 'oh moh-mahn OO', en: 'at the moment when' },
    ], F),
    vocabLesson('rel-lequel', 'Lequel and prepositions', 'Used after avec, pour, sur, dans for things', [
      { ko: 'la table sur laquelle', roman: 'la ta-bluh soor la-KEHL', en: 'the table on which' },
      { ko: 'le stylo avec lequel', roman: 'luh stee-loh a-vehk luh-KEHL', en: 'the pen with which' },
      { ko: 'les raisons pour lesquelles', roman: 'lay reh-zohn poor lay-KEHL', en: 'the reasons for which' },
      { ko: 'auquel', roman: 'oh-KEHL', en: 'to which (masc.)' },
      { ko: 'duquel', roman: 'doo-KEHL', en: 'of which (masc.)' },
      { ko: 'chez qui', roman: 'shay KEE', en: 'at whose place (person)' },
    ], F),
    vocabLesson('poss-pronouns', 'Possessive pronouns (mine, yours)', 'Replace noun + possessive adjective', [
      { ko: 'le mien', roman: 'luh MYEHN', en: 'mine (masc.)' },
      { ko: 'la mienne', roman: 'la MYEHN', en: 'mine (fem.)' },
      { ko: 'le vôtre', roman: 'luh VOH-truh', en: 'yours (polite)' },
      { ko: 'le nôtre', roman: 'luh NOH-truh', en: 'ours' },
      { ko: 'le sien', roman: 'luh SYEHN', en: 'his / hers (masc.)' },
      { ko: 'le leur', roman: 'luh LUHR', en: 'theirs' },
    ], F),
    vocabLesson('dem-pronouns', 'Demonstrative pronouns', 'The one / those (celui, celle, ceux, celles)', [
      { ko: 'celui-ci', roman: 'suh-lwee-SEE', en: 'this one (masc.)' },
      { ko: 'celle-là', roman: 'sehl-LAH', en: 'that one (fem.)' },
      { ko: 'ceux qui', roman: 'suh KEE', en: 'those who' },
      { ko: 'celles de Marie', roman: 'sehl duh ma-REE', en: "Marie's (fem. plural)" },
      { ko: 'cela me plaît', roman: 'suh-la muh PLEH', en: 'that pleases me' },
      { ko: 'ceci est clair', roman: 'suh-see eh KLEHR', en: 'this is clear' },
    ], F),
    vocabLesson('indef-pronouns', 'Indefinite pronouns', 'Someone, everyone, something, each', [
      { ko: "quelqu'un", roman: 'kehl-KUHN', en: 'someone' },
      { ko: 'quelque chose', roman: 'kehl-kuh SHOHZ', en: 'something' },
      { ko: 'chacun', roman: 'sha-KUHN', en: 'each one' },
      { ko: 'tout le monde', roman: 'too luh MOHND', en: 'everyone' },
      { ko: 'plusieurs', roman: 'ploo-ZYUHR', en: 'several' },
      { ko: 'aucun', roman: 'oh-KUHN', en: 'none; not any' },
    ], F),
  ],
};
