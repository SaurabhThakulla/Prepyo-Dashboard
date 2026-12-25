import { ChoiceExercise } from '../learnKorean/types';

/**
 * Seven questions in the style of each TCF and TEF Canada task, by lesson id,
 * dealt after the lesson's guide. All are our own; none is taken from France
 * Éducation international's or CCI Paris's samples.
 *
 * Listening questions only use phrases the course already has recordings of
 * (audio.ts), so the long listening tasks train one signal phrase at a time.
 */
const read = (ko: string, prompt: string, options: string[], explain: string, sign = false): ChoiceExercise =>
  ({ kind: 'choice', prompt, ko, options, answer: 0, explain, ...(sign && { sign }) });

const hear = (speak: string, prompt: string, options: string[], explain: string): ChoiceExercise =>
  ({ kind: 'choice', prompt, speak, listenOnly: true, options, answer: 0, explain });

const ask = (prompt: string, options: string[], explain: string): ChoiceExercise =>
  ({ kind: 'choice', prompt, options, answer: 0, explain });

const MATCHES = ['Yes, it matches', 'No, it does not match'];
const NO_MATCH = [MATCHES[1], MATCHES[0]];

export const EXAM_QUESTIONS: Record<string, ChoiceExercise[]> = {
  // Reading
  'fr-ce1': [
    read('Fermé le lundi', 'You see this on a bakery door. When can you not buy bread?', ['Le lundi', 'Le mardi', 'Le samedi', 'Tous les jours'], 'Fermé means closed: the bakery is closed on Mondays.', true),
    read('Ouvert tous les jours de 9 h à 18 h, sauf le dimanche.', 'What does this library notice say?', ['On peut venir le samedi matin.', 'On peut venir le dimanche.', 'On peut venir à 20 h.', 'La bibliothèque ouvre à 8 h.'], 'Sauf means except: it is open every day but Sunday, from 9 to 6.'),
    read('Travaux : ascenseur en panne. Merci de prendre l’escalier.', 'What must you do?', ['Monter à pied', 'Attendre l’ascenseur', 'Appeler un taxi', 'Changer d’immeuble'], 'En panne means out of order, so you take the stairs (l’escalier).'),
    read('Interdit de fumer', 'What is forbidden here?', ['Smoking', 'Parking', 'Eating', 'Taking photos'], 'Interdit de + verb: you must not do it. Fumer is to smoke.'),
    read('Soldes : -50 % sur les chaussures jusqu’à samedi.', 'What does this shop poster announce?', ['Des chaussures moins chères', 'Un nouveau magasin', 'Des chaussures gratuites', 'Une fermeture samedi'], 'Soldes are sales: shoes are half price until Saturday.'),
    read('Piscine : enfants de moins de 8 ans avec un adulte.', 'Who needs an adult with them?', ['Un enfant de 6 ans', 'Un enfant de 10 ans', 'Un enfant de 12 ans', 'Tous les visiteurs'], 'Moins de 8 ans is under 8.'),
    read('Merci d’éteindre votre téléphone pendant le film.', 'Where do you read this?', ['Au cinéma', 'À la boulangerie', 'À la gare', 'À la piscine'], 'Éteindre is to switch off; pendant le film means during the film.'),
  ],
  'fr-ce2': [
    read('Salut Karim ! Je ne peux pas venir samedi, je travaille. On se voit dimanche à midi ? Léa', 'What does Léa want?', ['Changer le jour du rendez-vous', 'Inviter Karim à son travail', 'Annuler pour toujours', 'Remercier Karim'], 'She works on Saturday, so she suggests Sunday at noon instead.'),
    read('Bonjour Madame, merci de m’apporter votre passeport demain avant 10 h. Le bureau ferme à midi. M. Roy', 'When must she bring the passport?', ['Demain avant 10 h', 'Demain à midi', 'Aujourd’hui avant 10 h', 'Demain après midi'], 'Avant 10 h is before 10. Midi is only when the office closes: a typical trap.'),
    read('Chère Anna, merci pour ton cadeau ! Le livre est magnifique et je l’ai déjà commencé. Bises, Paul', 'Why is Paul writing?', ['Pour dire merci', 'Pour demander un livre', 'Pour s’excuser', 'Pour inviter Anna'], 'Merci pour ton cadeau: he thanks her for the book she gave him.'),
    read('Bonjour Sam, le cours de demain est annulé, la professeure est malade. À lundi !', 'Why is there no class tomorrow?', ['La professeure est malade.', 'Sam est malade.', 'C’est lundi.', 'La salle est fermée.'], 'Annulé is cancelled, and malade is ill.'),
    read('Coucou Inès, tu peux acheter du lait et du pain ? J’ai déjà les œufs. Maman', 'What should Inès buy?', ['Du lait et du pain', 'Des œufs et du pain', 'Du lait et des œufs', 'Seulement du pain'], 'J’ai déjà les œufs: Mum already has the eggs.'),
    read('Cher voisin, désolé pour le bruit hier soir. C’était l’anniversaire de mon fils. M. Diallo', 'Why is M. Diallo writing?', ['Pour s’excuser', 'Pour se plaindre', 'Pour inviter son voisin', 'Pour vendre quelque chose'], 'Désolé pour le bruit: he says sorry for the noise.'),
    read('Rendez-vous devant le musée à 14 h, pas à 15 h : il ferme plus tôt aujourd’hui.', 'What time do they meet?', ['À 14 h', 'À 15 h', 'À 16 h', 'Demain'], 'Pas à 15 h rules out the old time.'),
  ],
  'fr-ce3': [
    read('Selon la mairie, le nombre de cyclistes a doublé en cinq ans. Cependant, les accidents ont diminué grâce aux nouvelles pistes protégées.', 'Why are there fewer accidents?', ['Les pistes sont plus sûres.', 'Il y a moins de cyclistes.', 'Les vélos sont interdits.', 'Les voitures sont plus lentes.'], 'Grâce aux nouvelles pistes protégées: thanks to the new protected lanes. There are more cyclists, not fewer.'),
    read('Le prix des loyers a encore augmenté cette année. De plus en plus de jeunes choisissent donc de partager un appartement.', 'What is the main idea?', ['La colocation progresse à cause des loyers.', 'Les jeunes achètent leur logement.', 'Les loyers commencent à baisser.', 'Les appartements sont trop petits.'], 'Rents go up, donc (so) more young people share. Sharing a flat is la colocation.'),
    read('« Le télétravail m’a rendu deux heures par jour », explique une employée. Son directeur, lui, craint que l’esprit d’équipe disparaisse.', 'What does the director think?', ['Il s’inquiète pour l’équipe.', 'Il gagne deux heures par jour.', 'Il veut plus de télétravail.', 'Il critique son employée.'], 'Craindre is to fear. The two hours are the employee’s point, not the director’s.'),
    read('La ville offrira un repas gratuit par jour aux écoliers dès septembre. La mesure coûtera deux millions par an.', 'What is new from September?', ['Des repas gratuits à l’école', 'Des écoles gratuites', 'Un impôt sur les repas', 'Deux millions d’élèves'], 'Un repas gratuit aux écoliers: a free meal for schoolchildren.'),
    read('Les ventes de livres papier résistent : elles n’ont baissé que de 1 %, alors que le numérique stagne.', 'What does the article say about paper books?', ['Leurs ventes restent presque stables.', 'Leurs ventes s’effondrent.', 'Le numérique les a remplacés.', 'Leurs prix ont baissé de 1 %.'], 'Ne… que de 1 %: down by only 1 %, so almost stable.'),
    read('Une habitante de 82 ans vient d’obtenir son diplôme d’histoire. « Il n’est jamais trop tard », dit-elle.', 'What is this article about?', ['Une réussite tardive', 'Une fermeture d’université', 'Une maladie de l’âge', 'Une découverte historique'], 'She earned a degree at 82: a success late in life.'),
    read('Faute de chauffeurs, trois lignes de bus seront supprimées cet hiver.', 'Why will the bus lines close?', ['Il manque des chauffeurs.', 'Il y a trop de neige.', 'Les bus sont trop vieux.', 'Les passagers sont trop nombreux.'], 'Faute de means for lack of.'),
  ],
  'fr-ce4': [
    read('Certes, votre nouveau site est élégant. Mais il m’a fallu vingt minutes pour trouver un numéro de téléphone. Il faudrait penser aux clients !', 'What is the writer’s opinion of the site?', ['Il est beau, mais peu pratique.', 'Il est parfait pour les clients.', 'Il est laid, mais rapide.', 'Il est trop cher.'], 'Certes gives one small point (it is elegant); the real view comes after mais.'),
    read('Je déplore vivement la fermeture du seul parc du quartier. Où joueront nos enfants ?', 'How does the writer feel about the closure?', ['Contre', 'Pour', 'Indifférent', 'Amusé'], 'Déplorer is to regret strongly: the writer is against closing the park.'),
    read('Madame, Monsieur, j’ai reçu une lampe cassée le 3 mai. Je souhaite être remboursé dans les plus brefs délais.', 'What does the writer ask for?', ['Récupérer son argent', 'Une lampe plus grande', 'Une date de livraison', 'Une réduction'], 'Être remboursé is to get your money back.'),
    read('À mon avis, l’uniforme à l’école ne règle rien : les inégalités se voient ailleurs.', 'What does the writer think of uniforms?', ['Ils sont inutiles.', 'Ils sont indispensables.', 'Ils sont trop beaux.', 'Ils réduisent les inégalités.'], 'Ne règle rien: it solves nothing.'),
    read('Je tiens à remercier votre équipe, dont la patience m’a permis de terminer mon dossier.', 'What is the tone of this letter?', ['Reconnaissant', 'Furieux', 'Ironique', 'Inquiet'], 'Je tiens à remercier: I really want to thank you.'),
    read('L’idée est séduisante, mais qui va la payer ? Avant d’applaudir, j’attends des chiffres.', 'What is the writer’s stance?', ['Prudente', 'Enthousiaste', 'Indifférente', 'Reconnaissante'], 'They wait for figures before clapping: cautious.'),
    read('Je vous serais reconnaissant de bien vouloir m’envoyer une copie de mon contrat.', 'What does the writer want?', ['Recevoir un document', 'Signer un contrat', 'Annuler un contrat', 'Remercier un collègue'], 'A very polite way to ask for a copy.'),
  ],
  'fr-ce5': [
    read('On croit souvent que la technologie nous fait gagner du temps. Paradoxalement, chaque minute gagnée est aussitôt remplie par une nouvelle tâche.', 'What is the paradox?', ['Gagner du temps ne nous rend pas plus libres.', 'La technologie est toujours trop lente.', 'Les tâches disparaissent peu à peu.', 'Personne n’utilise la technologie.'], 'The time saved is filled at once, so we end up no freer.'),
    read('Si l’étude montre un lien entre lecture et réussite scolaire, elle ne permet pas d’affirmer que l’une cause l’autre.', 'What does the author say about the study?', ['Ses résultats ne prouvent pas une cause.', 'Ses résultats sont faux.', 'La lecture garantit la réussite.', 'La lecture est inutile à l’école.'], 'A link is not a cause. The other choices go further than the text does.'),
    read('Interdire la publicité ne suffirait pas ; encore faudrait-il apprendre aux jeunes à la décoder.', 'What does the author defend?', ['Une interdiction seule ne suffit pas : il faut éduquer.', 'La publicité doit rester totalement libre.', 'Les jeunes comprennent déjà très bien la publicité.', 'L’école devrait faire de la publicité.'], 'Encore faudrait-il adds a condition: young people must also learn to read adverts critically.'),
    read('Travailler moins ne signifie pas produire moins : plusieurs entreprises passées à quatre jours ont maintenu leurs résultats.', 'What does the author use the companies for?', ['Comme preuve de son idée', 'Comme exemple d’échec', 'Pour critiquer les salariés', 'Pour décrire une loi'], 'They kept their results, which supports the first sentence.'),
    read('L’art contemporain dérange, et c’est peut-être là sa première qualité.', 'What does the author suggest?', ['Être dérangé peut être une bonne chose.', 'L’art contemporain est sans valeur.', 'L’art doit toujours rassurer.', 'Personne n’aime l’art contemporain.'], 'Dérange looks negative, but the author calls it a quality.'),
    read('Le tourisme enrichit ces villages autant qu’il les fragilise.', 'What is the author’s view of tourism here?', ['Il a de bons et de mauvais effets.', 'Il est uniquement positif.', 'Il est uniquement négatif.', 'Il n’a aucun effet.'], 'Autant que puts both effects on the same level.'),
    read('Loin de remplacer l’enseignant, l’outil numérique rend sa présence plus nécessaire encore.', 'What does the author claim?', ['On a encore plus besoin de l’enseignant.', 'L’enseignant va disparaître.', 'Les outils numériques sont interdits.', 'Les élèves apprennent mieux seuls.'], 'Loin de remplacer: far from replacing.'),
  ],
  'fr-ce6': [
    read('La maison, depuis son départ, retenait son souffle.', 'What feeling does this image create?', ['Le silence et l’attente', 'La joie d’une fête', 'La colère', 'Le bruit de la rue'], 'A house “holding its breath” is personified: everything is still, waiting.'),
    read('Quelle brillante idée : organiser un pique-nique en pleine tempête !', 'What is the tone?', ['Ironique', 'Admiratif', 'Neutre', 'Triste'], 'A picnic in a storm is no brilliant idea: the writer means the opposite.'),
    read('Il sourit, remercia tout le monde, puis rangea la lettre sans l’ouvrir. Ses mains tremblaient.', 'What can we infer about the man?', ['Il cache son émotion.', 'Il est vraiment tranquille.', 'Il a déjà lu la lettre.', 'Il a froid.'], 'The smile is for the others; the unopened letter and trembling hands show he is upset.'),
    read('Le vieux port dormait sous la brume, et seules les mouettes osaient parler.', 'What does the image suggest?', ['Un lieu calme', 'Un marché animé', 'Une tempête', 'Une dispute'], 'The port sleeps and only the gulls dare to speak: stillness.'),
    read('Il arriva en retard, comme toujours, et s’étonna, comme toujours, qu’on eût commencé sans lui.', 'What does repeating “comme toujours” add?', ['Une moquerie discrète', 'Une grande tristesse', 'Une peur soudaine', 'Un ton scientifique'], 'The narrator gently mocks a man who never learns.'),
    read('Le locataire est tenu de restituer les lieux en bon état, sous peine de perdre sa caution.', 'What happens if the flat is damaged?', ['Il ne récupère pas sa caution.', 'Il paie un loyer plus bas.', 'Il peut rester plus longtemps.', 'Le propriétaire part.'], 'Sous peine de: or else he will lose the deposit.'),
    read('Elle ferma le piano. Plus personne, désormais, ne lui demanderait de jouer.', 'What can we infer?', ['Une personne chère n’est plus là.', 'Elle va acheter un piano.', 'Elle joue très mal.', 'Un concert commence.'], 'Plus personne… désormais suggests a loss, never stated.'),
  ],

  // Listening
  'fr-co1': [
    hear('quelle heure est-il ?', 'Listen. Choose the best reply.', ['Il est midi et demi.', 'Il est au bureau.', 'Il a trente ans.', 'Il fait beau.'], 'Quelle heure est-il ? asks for the time.'),
    hear('où est la gare ?', 'Listen. Choose the best reply.', ['Juste après le pont, à droite.', 'À huit heures.', 'Avec ma sœur.', 'Dix euros.'], 'Où asks for a place. The other replies answer when, who with and how much.'),
    hear("d'où venez-vous ?", 'Listen. Choose the best reply.', ['Je viens de Lyon.', 'Je vais bien, merci.', 'Je pars demain.', 'Je suis infirmier.'], 'D’où means from where.'),
    hear('comment allez-vous ?', 'Listen. Choose the best reply.', ['Très bien, merci. Et vous ?', 'Je m’appelle Nora.', 'En bus.', 'À Québec.'], 'It asks how you are, not how you travel.'),
    hear('c\'est combien ?', 'Listen. Choose the best reply.', ['Douze euros.', 'Douze heures.', 'Douze ans.', 'Le douze mai.'], 'C’est combien ? asks for a price.'),
    hear('quand part le train ?', 'Listen. Choose the best reply.', ['Dans dix minutes.', 'Voie numéro trois.', 'Pour Montréal.', 'Vingt dollars.'], 'Quand asks for a time.'),
    hear('que faites-vous dans la vie ?', 'Listen. Choose the best reply.', ['Je suis cuisinier.', 'Je vais bien.', 'Je fais du thé.', 'J’habite ici.'], 'This is how you ask someone’s job.'),
  ],
  'fr-co2': [
    hear('le train vient de passer', 'Listen. What happened?', ['The train has just gone by.', 'The train is about to arrive.', 'The train is cancelled.', 'The train is late.'], 'Venir de + verb is something that has just happened.'),
    hear('la réunion a été annulée', 'Listen. What about the meeting?', ['It is cancelled.', 'It is starting.', 'It is moved to another room.', 'It has finished.'], 'Annulée means cancelled.'),
    hear('je rappelle plus tard', 'Listen to this phone message. What will the caller do?', ['Call again later', 'Come by later', 'Wait on the line', 'Send an email'], 'Rappeler is to call back; plus tard is later.'),
    hear('je suis en retard', 'Listen. What is the speaker’s problem?', ['They are late.', 'They are lost.', 'They are ill.', 'They are early.'], 'En retard means late; en avance means early.'),
    hear('un instant, s’il vous plaît', 'Listen. What does the speaker ask you to do?', ['Wait a moment', 'Come back tomorrow', 'Speak louder', 'Sit at the front'], 'Un instant is a moment.'),
    hear('la porte d’embarquement', 'Listen. Where would you hear this?', ['At an airport', 'At a bakery', 'At a school', 'At a bank'], 'La porte d’embarquement is the boarding gate.'),
    hear('je n\'ai pas compris', 'Listen. What does the speaker need?', ['To hear it again', 'To pay the bill', 'To leave early', 'To find a seat'], 'They did not understand.'),
  ],
  'fr-co3': [
    hear('le suspect aurait fui', 'Listen to this news line. How sure is it?', ['It is reported, not confirmed.', 'It is certain.', 'It is false.', 'It is a plan for tomorrow.'], 'In the news, the conditional (aurait fui) means “is said to have fled”.'),
    hear('le projet sera lancé', 'Listen. When does the project start?', ['In the future', 'It started last year.', 'It is starting right now.', 'It will never start.'], 'Sera lancé is the future passive: will be launched.'),
    hear('les chiffres révèlent que', 'Listen. What will the reporter give next?', ['A fact from the data', 'A personal wish', 'An invitation', 'An apology'], 'Les chiffres révèlent que: the figures show that…'),
    hear('la loi est adoptée', 'Listen. What happened to the law?', ['It has been passed.', 'It has been rejected.', 'It is being written.', 'It has been cancelled.'], 'Adopter une loi is to pass a law.'),
    hear('rien n’est confirmé', 'Listen. What does the reporter say?', ['Nothing is certain yet.', 'Everything is confirmed.', 'The story is false.', 'The event is over.'], 'Rien n’est: nothing is.'),
    hear('l’accord serait signé', 'Listen. What does the conditional tell you?', ['The deal is reported, not verified.', 'The deal was refused.', 'The deal is certain.', 'The deal is ten years old.'], 'Serait signé: is reportedly signed.'),
    hear('le pont a été construit', 'Listen. What about the bridge?', ['It has been built.', 'It has been destroyed.', 'It will be built.', 'It has been closed.'], 'A été construit is the past passive of construire.'),
  ],
  'fr-co4': [
    hear('mon objectif est de', 'Listen. What is the speaker about to tell you?', ['Their goal', 'Their name', 'Their doubts', 'Their address'], 'Mon objectif est de… introduces what the speaker wants to do.'),
    hear('je ne suis pas d\'accord', 'Listen. What is the speaker’s position?', ['They disagree.', 'They agree fully.', 'They have not decided.', 'They did not understand.'], 'Ne… pas d’accord: they do not agree.'),
    hear('ça vaut vraiment la peine', 'Listen. What is the speaker doing?', ['Recommending something', 'Warning you against something', 'Cancelling something', 'Asking the price'], 'Ça vaut la peine means it is worth it.'),
    hear('si je comprends bien', 'Listen. What will the speaker do next?', ['Check their understanding', 'Say goodbye', 'Give an order', 'Change the date'], 'If I understand correctly… they will sum up what was said.'),
    hear('pouvez-vous préciser ?', 'Listen. What does the speaker want?', ['More detail', 'Less noise', 'A discount', 'A break'], 'Préciser is to be more specific.'),
    hear('je comprends ton point de vue', 'Listen. What often comes after this phrase?', ['A “but” with another opinion', 'A telephone number', 'A price', 'A greeting'], 'It shows respect before a disagreement.'),
    hear('tu devrais essayer', 'Listen. What is the speaker doing?', ['Giving advice', 'Giving an order', 'Apologising', 'Refusing'], 'Tu devrais: you should.'),
  ],
  'fr-co5': [
    hear('corrélation n’est pas causalité', 'Listen. What is the lecturer’s warning?', ['A link does not prove a cause.', 'The numbers are wrong.', 'Every link is a cause.', 'The study is too old.'], 'Two things can go together without one causing the other.'),
    hear('il faut cependant relativiser', 'Listen. What will the lecturer do next?', ['Limit what was just said', 'Repeat it more strongly', 'Change the subject', 'End the talk'], 'Cependant (however) + relativiser (put in perspective) announces a nuance.'),
    hear('dans un second temps', 'Listen. Where are we in the talk?', ['At the second part', 'At the introduction', 'At the conclusion', 'At the questions'], 'Dans un second temps means secondly, as a next step.'),
    hear('en guise de conclusion', 'Listen. Where are we in the lecture?', ['At the end', 'At the start', 'In the middle', 'At the break'], 'En guise de conclusion: by way of conclusion.'),
    hear('faute de preuves solides', 'Listen. What is missing?', ['Good evidence', 'Money', 'Time', 'Students'], 'Faute de: for lack of. Preuves are evidence.'),
    hear('ce qui implique que', 'Listen. What comes next?', ['A consequence', 'A greeting', 'A question', 'A joke'], 'Which implies that…'),
    hear('cette étude repose sur', 'Listen. What will the lecturer explain?', ['What the study is based on', 'Who paid for it', 'Why it was stopped', 'Where to buy it'], 'Reposer sur is to be based on.'),
  ],
  'fr-co6': [
    hear('permettez-moi de nuancer', 'Listen. What is the guest’s attitude?', ['They partly agree, with a reservation.', 'They agree with everything.', 'They refuse to answer.', 'They are making a joke.'], 'Nuancer is to qualify a claim, not to reject it.'),
    hear('cette vision est réductrice', 'Listen. What does the speaker think of this view?', ['It is too simple.', 'It is brilliant.', 'It is too complicated.', 'It is new.'], 'Réductrice means it reduces a complex question too much: a criticism.'),
    hear('je m’inscris en faux contre', 'Listen. What is the speaker doing?', ['Strongly rejecting an idea', 'Supporting an idea', 'Signing up for a course', 'Asking for proof'], 'S’inscrire en faux contre is a formal way to deny something firmly.'),
    hear('on pourrait objecter que', 'Listen. What is the speaker introducing?', ['A possible objection', 'Their final conclusion', 'A piece of news', 'A thank-you'], 'One could object that… the speaker’s own answer comes after it.'),
    hear('loin de résoudre le problème', 'Listen. What does the speaker think of the measure?', ['It does not help.', 'It solves everything.', 'It is too cheap.', 'It is not known yet.'], 'Loin de résoudre: far from solving.'),
    hear('force est de reconnaître', 'Listen. What is the speaker’s attitude?', ['They have to admit something.', 'They refuse to answer.', 'They are angry at the guest.', 'They are inviting someone.'], 'One must admit… often said a little unwillingly.'),
    hear('qu’on le veuille ou non', 'Listen. What does this phrase mean?', ['Whether we like it or not', 'If everyone agrees', 'When we have time', 'As you wish'], 'The speaker presents the fact as impossible to avoid.'),
  ],
  'fr-co0-tcf': [
    { ...hear('un grand immeuble', 'Look at the picture and listen. Does the statement match?', MATCHES, 'Un grand immeuble is a tall building.'), picture: '🏢' },
    { ...hear('la tempête de neige', 'Look at the picture and listen. Does the statement match?', NO_MATCH, 'La tempête de neige is a snowstorm. The picture shows sunshine.'), picture: '☀️' },
    { ...hear('je me brosse les dents', 'Look at the picture and listen. Does the statement match?', MATCHES, 'Je me brosse les dents: I brush my teeth.'), picture: '🪥' },
    { ...hear('les transports en commun', 'Look at the picture and listen. Does the statement match?', MATCHES, 'Les transports en commun are public transport, such as this bus.'), picture: '🚌' },
    { ...hear('le petit-déjeuner', 'Look at the picture and listen. Does the statement match?', NO_MATCH, 'Le petit-déjeuner is breakfast. The picture shows a car.'), picture: '🚗' },
    { ...hear('elle me téléphone', 'Look at the picture and listen. Does the statement match?', MATCHES, 'Elle me téléphone: she phones me.'), picture: '📞' },
    { ...hear('la salle d\'attente', 'Look at the picture and listen. Does the statement match?', NO_MATCH, 'La salle d’attente is a waiting room. The picture shows a beach.'), picture: '🏖️' },
  ],
  'fr-co0-tef': [
    { ...hear('emporter son parapluie', 'Listen. Which picture matches?', ['☂️', '🧳', '🧥', '🎒'], 'Un parapluie is an umbrella.'), pictureOptions: true },
    { ...hear('je voudrais un café', 'Listen. Which picture matches?', ['☕', '🍷', '🥛', '🍰'], 'Je voudrais un café: I would like a coffee.'), pictureOptions: true },
    { ...hear('la clé de la chambre', 'Listen. Which picture matches?', ['🔑', '🛏️', '🚪', '📱'], 'La clé is the key. The bedroom (la chambre) is mentioned, but it is not what is named.'), pictureOptions: true },
    { ...hear('apporter un gâteau', 'Listen. Which picture matches?', ['🎂', '🍕', '🍎', '🥖'], 'Un gâteau is a cake.'), pictureOptions: true },
    { ...hear('la carte bancaire', 'Listen. Which picture matches?', ['💳', '💵', '✉️', '🗺️'], 'La carte bancaire is a bank card. Une carte alone can also be a map.'), pictureOptions: true },
    { ...hear('les bottes d’hiver', 'Listen. Which picture matches?', ['🥾', '🩴', '🧣', '🧤'], 'Les bottes are boots. The scarf and gloves are for winter too, but are not named.'), pictureOptions: true },
    { ...hear('quelle heure est-il ?', 'Listen. Which picture matches?', ['🕒', '📅', '🌡️', '⚖️'], 'L’heure is the time, so the clock.'), pictureOptions: true },
  ],

  // TCF writing and speaking
  'fr-ee1': [
    ask('You write to a close friend. Which opening fits?', ['Salut Hugo, comment vas-tu ?', 'Monsieur, je vous écris au sujet de…', 'Veuillez agréer mes salutations.', 'À qui de droit,'], 'A friend is tu, with a casual greeting such as Salut.'),
    read('Écrivez à une amie pour l’inviter à votre anniversaire. Dites le jour, le lieu et ce qu’elle doit apporter.', 'Which message answers every point?', ['Viens samedi chez moi, et apporte un dessert !', 'Viens à mon anniversaire samedi, ce sera super !', 'Mon anniversaire est chez moi, apporte un dessert !', 'Merci pour ton invitation, à samedi !'], 'Day (samedi), place (chez moi), what to bring (un dessert). The others miss a point.'),
    ask('How many words should Task 1 have?', ['60 to 120', '20 to 40', '120 to 150', '200 or more'], 'Task 1 is 60 to 120 words. Task 2 is 120 to 150.'),
    ask('Which closing suits a message to a friend?', ['À bientôt, bises', 'Je vous prie d’agréer, Madame, mes salutations', 'Cordialement, la direction', 'Fin du message'], 'Bises and à bientôt are friendly; the others are formal or unnatural.'),
    read('Merci ___ ton invitation !', 'What goes in the gap?', ['pour', 'à', 'de la', 'chez'], 'Merci pour + noun.'),
    read('Je suis désolé, je ne ___ pas venir samedi.', 'What goes in the gap?', ['peux', 'peut', 'pouvez', 'peuvent'], 'Je peux, je ne peux pas.'),
    ask('You wrote to a friend: « Tu peux venir avec votre sœur ? » What is wrong?', ['It mixes tu and vous.', 'The verb is missing.', 'It has no question mark.', 'Nothing is wrong.'], 'With tu, say ta sœur. Keep the same form through the message.'),
  ],
  'fr-ee2': [
    read('Hier, nous ___ au bord du lac.', 'You tell what happened. What goes in the gap?', ['sommes allés', 'allions', 'irons', 'allons'], 'One finished event (hier) takes the passé composé.'),
    read('Il ___ beau et les enfants jouaient.', 'You describe the scene. What goes in the gap?', ['faisait', 'a fait', 'fera', 'fasse'], 'Background description takes the imparfait, like jouaient.'),
    ask('Which sentence is a good recommendation to end with?', ['Je vous conseille vraiment d’y aller au printemps.', 'D’abord, nous avons pris le train.', 'Il y avait beaucoup de monde.', 'Je m’appelle Sara et j’ai trente ans.'], 'Je vous conseille de… recommends. The others tell or introduce.'),
    read('___, nous avons visité le château. Ensuite, nous avons mangé au bord de l’eau.', 'What goes in the gap?', ['D’abord', 'Enfin', 'Cependant', 'Donc'], 'D’abord (first) goes before ensuite (next).'),
    read('J’étais fatiguée, mais très ___ de ma journée.', 'A woman is writing. What goes in the gap?', ['contente', 'content', 'contents', 'contentes'], 'The adjective agrees with a woman: fatiguée, contente.'),
    ask('Which sentence shares a feeling?', ['J’ai été très ému par leur accueil.', 'Le train est parti à huit heures.', 'La ville a deux musées.', 'Le billet coûte dix euros.'], 'Ému is moved. The task asks for your reactions, not only facts.'),
    read('Quand je suis arrivé, il ___.', 'It was already raining. What goes in the gap?', ['pleuvait', 'a plu', 'pleuvra', 'pleut'], 'A scene in progress in the past takes the imparfait.'),
  ],
  'fr-ee3': [
    read('Document 1 : « Les écrans isolent les enfants. »', 'Which sentence reports this in your own words?', ['Le premier auteur pense que les écrans éloignent les jeunes des autres.', 'Les écrans isolent les enfants.', 'Je pense que les écrans sont utiles.', 'Le premier auteur trouve que les écrans aident les jeunes.'], 'It says who thinks so and rephrases. One choice copies, one is your own view, one reverses the idea.'),
    read('Le premier auteur est pour. Le second, ___, est contre.', 'What goes in the gap?', ['en revanche', 'par exemple', 'donc', 'de plus'], 'En revanche (on the other hand) marks the contrast.'),
    ask('What goes in the first part of Task 3?', ['A summary of both documents', 'Your own opinion', 'A story from your life', 'A greeting to a friend'], 'Summarise both views first, then give your opinion in the second part.'),
    read('Les deux documents ___ du travail à distance.', 'What goes in the gap?', ['traitent', 'parle', 'disent', 'sont'], 'Traiter de: to deal with a topic.'),
    ask('Which sentence gives your own view?', ['Pour ma part, je pense que le premier argument est plus fort.', 'Selon le premier auteur, c’est utile.', 'Le second document critique cette idée.', 'Les deux textes parlent d’écologie.'], 'Pour ma part starts your opinion. The others report the documents.'),
    read('D’une part, c’est rapide ; ___, c’est économique.', 'What goes in the gap?', ['d’autre part', 'par contre', 'malgré', 'parce que'], 'D’une part… d’autre part… go together.'),
    ask('How do you use the two documents?', ['Put their ideas in your own words', 'Copy their best sentences', 'Ignore the second one', 'Translate them into English'], 'Copied sentences do not show your French.'),
  ],
  'fr-eo1': [
    read('Qu’est-ce que vous aimez faire le week-end ?', 'Which answer would score best?', ['J’aime cuisiner, parce que ça me détend après le travail.', 'Oui.', 'Le week-end.', 'Je travaille dans une banque.'], 'A full sentence with a reason (parce que…). The last one answers another question.'),
    ask('You did not understand the examiner. What do you say?', ['Pouvez-vous répéter, s’il vous plaît ?', 'Répète !', 'Je ne veux pas.', 'C’est fini ?'], 'A polite request with vous. It is allowed, and better than guessing.'),
    read('Parlez-moi de votre famille.', 'Which answer fits?', ['J’ai deux frères ; nous sommes très proches.', 'Ma ville est très calme.', 'J’étudie le français depuis un an.', 'Je voudrais visiter Québec.'], 'It speaks about the family and adds a detail.'),
    read('Où habitez-vous ?', 'Which answer fits best?', ['J’habite à Laval, dans un quartier calme.', 'J’habite depuis lundi.', 'Oui, j’habite.', 'J’ai habité jeune.'], 'Où asks for the place; the extra detail helps your score.'),
    read('Pourquoi apprenez-vous le français ?', 'Which answer fits best?', ['Parce que je voudrais travailler au Canada.', 'Depuis deux ans.', 'Tous les soirs.', 'Avec un professeur.'], 'Pourquoi needs a reason: parce que…'),
    read('Quels sont vos projets ?', 'Which answer fits best?', ['L’année prochaine, je vais reprendre mes études.', 'L’année dernière, j’ai déménagé.', 'Je me lève à sept heures.', 'Mon frère est médecin.'], 'Projets are plans, so talk about the future.'),
    ask('How do you say you have worked somewhere for three years and still do?', ['J’y travaille depuis trois ans.', 'J’y ai travaillé il y a trois ans.', 'J’y travaillerai trois ans.', 'J’y travaillais à trois ans.'], 'Depuis + present: it is still true.'),
  ],
  'fr-eo2': [
    read('Vous voulez vous inscrire à un club de sport.', 'Which question asks about the price?', ['Quel est le tarif par mois ?', 'Quels sont vos horaires ?', 'Où se trouve le club ?', 'Faut-il un certificat médical ?'], 'Le tarif is the price. The others ask about hours, place and documents.'),
    ask('Which question is the most polite?', ['Pourriez-vous me dire à quelle heure vous ouvrez ?', 'Vous ouvrez quand ?', 'C’est quand, l’ouverture ?', 'Dites-moi l’heure !'], 'Pourriez-vous me dire… is the polite conditional, right for a stranger.'),
    read('« La chambre coûte 600 dollars par mois. »', 'What is a good follow-up question?', ['Est-ce que les charges sont comprises ?', 'Combien coûte la chambre ?', 'Vous avez une chambre ?', 'Est-ce que vous aimez voyager ?'], 'It builds on the answer: are the bills included? The price was already given.'),
    ask('You want to know how long the course lasts. What do you ask?', ['Combien de temps dure le cours ?', 'Combien coûte le cours ?', 'Où a lieu le cours ?', 'Qui donne le cours ?'], 'Durer is to last.'),
    ask('What do you say to move to a new subject?', ['Et concernant le matériel, que faut-il apporter ?', 'Au revoir, Madame.', 'Je ne sais pas.', 'C’est votre problème.'], 'Et concernant… opens the next point naturally.'),
    read('« Le cours a lieu le mardi soir. »', 'What is a good reaction?', ['Très bien. Et à quelle heure commence-t-il ?', 'Quel jour a lieu le cours ?', 'Le mardi soir.', 'Vous avez un cours ?'], 'React, then ask for the next detail.'),
    ask('Who asks the questions in this task?', ['You do', 'The examiner does', 'Nobody does', 'A recording does'], 'The examiner answers; you collect the information.'),
  ],
  'fr-eo3': [
    read('Faut-il interdire les voitures en centre-ville ?', 'Which opening gives a clear position?', ['À mon avis, il faudrait les interdire, pour deux raisons.', 'C’est une question sur les voitures.', 'Je ne sais pas trop.', 'J’ai une voiture rouge.'], 'It takes a side and announces the plan.'),
    read('___, la voiture est pratique, mais elle pollue beaucoup.', 'What goes in the gap to accept a counterargument?', ['Certes', 'Donc', 'Enfin', 'Parce que'], 'Certes… mais… admits a point before your own.'),
    ask('Which phrase starts your conclusion?', ['Pour conclure,', 'Tout d’abord,', 'Par exemple,', 'De plus,'], 'Tout d’abord opens, de plus adds, par exemple illustrates.'),
    read('___, les transports gratuits aident les familles modestes.', 'You give your first reason. What goes in the gap?', ['Tout d’abord', 'En conclusion', 'Malgré tout', 'Sinon'], 'Tout d’abord starts a list of reasons.'),
    ask('Which sentence gives a concrete example?', ['Par exemple, à Tallinn, les habitants prennent le bus gratuitement.', 'C’est vraiment important.', 'Je suis d’accord.', 'Tout le monde le sait.'], 'A place and a fact make your argument believable.'),
    read('Je suis d’accord avec cette idée, ___ elle protège la nature.', 'What goes in the gap?', ['car', 'mais', 'donc', 'ou'], 'Car gives the reason, like parce que.'),
    ask('Which phrase shows you disagree politely?', ['Je ne partage pas tout à fait cet avis.', 'C’est stupide.', 'Je m’en fiche.', 'Vous avez raison.'], 'Ne pas partager un avis is a polite way to disagree.'),
  ],

  // TEF writing and speaking
  'fr-eea': [
    read('Lundi matin, un boulanger a découvert un perroquet dans sa boutique.', 'Which sentence continues the story best?', ['Surpris, il a aussitôt appelé la police.', 'Il appellera la police l’an prochain.', 'Les perroquets sont des oiseaux colorés.', 'À mon avis, il faut manger moins de pain.'], 'Same character, same tense, and the next event.'),
    read('Il fermait la porte quand, ___, il a entendu un cri.', 'What goes in the gap?', ['soudain', 'cependant', 'par conséquent', 'en somme'], 'Soudain (suddenly) brings in the unexpected event.'),
    read('Les voisins ___ quand les pompiers sont arrivés.', 'You set the scene. What goes in the gap?', ['dormaient', 'dormiront', 'dorment', 'dormiraient'], 'The background is in the imparfait; the event (sont arrivés) in the passé composé.'),
    read('La police ___ l’animal une heure plus tard.', 'What goes in the gap?', ['a retrouvé', 'retrouvait', 'retrouvera', 'retrouve toujours'], 'One finished event in the story: passé composé.'),
    ask('Which sentence is the best ending for a news story?', ['Finalement, le propriétaire a pu récupérer son oiseau.', 'D’abord, il était huit heures.', 'Et vous, aimez-vous les oiseaux ?', 'Cordialement, le boulanger.'], 'Finalement closes the events.'),
    ask('Which sentence uses a witness’s words well?', ['« Je n’en croyais pas mes yeux », raconte une cliente.', 'Une cliente a des yeux.', 'La cliente dit que dit.', 'Bonjour, je suis une cliente.'], 'A short quote makes the story lively. The phrase means “I couldn’t believe my eyes”.'),
    ask('How many words must you write at least?', ['80', '20', '40', '400'], 'At least 80 words; more is better if it stays correct.'),
  ],
  'fr-eeb': [
    read('« Les devoirs à la maison sont inutiles. »', 'Which sentence argues against this statement?', ['Les devoirs aident l’élève à devenir autonome.', 'Les devoirs fatiguent les enfants.', 'Les devoirs prennent trop de temps.', 'Les devoirs créent des disputes en famille.'], 'It gives a benefit of homework. The other three support the statement.'),
    read('Les bus sont rares ; ___, les habitants prennent leur voiture.', 'What goes in the gap?', ['par conséquent', 'néanmoins', 'par exemple', 'au contraire'], 'The second part is the result of the first: par conséquent.'),
    ask('Which sentence best supports “Learning a language opens doors”?', ['Ainsi, ma cousine a trouvé un emploi grâce à l’espagnol.', 'Les langues sont les langues.', 'Beaucoup de gens parlent.', 'Je n’ai jamais appris de langue.'], 'A specific example proves the point.'),
    read('Monsieur le rédacteur en chef, je vous écris pour ___ à votre article.', 'What goes in the gap?', ['réagir', 'oublier', 'acheter', 'dormir'], 'Réagir à un article is to respond to it.'),
    read('___ certains pensent que c’est coûteux, les bénéfices sont réels.', 'What goes in the gap?', ['Même si', 'Parce que', 'Grâce à', 'Afin de'], 'Même si (even if) admits the other view first.'),
    ask('What makes an argument strong?', ['A reason and a specific example', 'Saying it twice', 'Capital letters', 'A long greeting'], 'Reason, then example: do this for each argument.'),
    ask('Which sentence closes the letter best?', ['En somme, investir dans les écoles profite à tous.', 'Premièrement, parlons des écoles.', 'Par exemple, mon école.', 'Les écoles ouvrent en septembre.'], 'En somme sums up your position.'),
  ],
  'fr-eoa': [
    ask('You call about an advert. How do you start?', ['Bonjour, je vous appelle au sujet de votre annonce.', 'Salut, c’est combien ?', 'Au revoir et merci.', 'Tu vends quoi ?'], 'Greet, use vous, and say why you are calling.'),
    read('À louer : studio meublé, près du métro, 750 $ par mois.', 'Which question asks for something the advert does not say?', ['Est-ce que l’électricité est comprise ?', 'Quel est le loyer ?', 'Est-ce que le studio est meublé ?', 'Est-ce que c’est près du métro ?'], 'Rent, furniture and metro are already in the advert. Ask for what is missing.'),
    ask('Which question asks if it is still free?', ['Est-ce qu’il est toujours disponible ?', 'Est-ce qu’il est grand ?', 'À quel étage est-il ?', 'Faut-il payer une caution ?'], 'Disponible means available.'),
    ask('You want to know where it is. What do you ask?', ['Où est-ce que cela se trouve exactement ?', 'Quand est-ce que cela commence ?', 'Combien cela coûte-t-il ?', 'Pourquoi le vendez-vous ?'], 'Se trouver is to be located.'),
    ask('You did not catch the price. What do you say?', ['Excusez-moi, vous avez dit combien ?', 'C’est trop cher.', 'Je n’écoute pas.', 'Merci, au revoir.'], 'Polite, and it asks for exactly what you missed.'),
    read('Cours de guitare, débutants acceptés. Appelez Léo.', 'Which question fits this advert?', ['Est-ce que je dois apporter ma guitare ?', 'Acceptez-vous les débutants ?', 'Comment vous appelez-vous, Léo ?', 'C’est un cours de piano ?'], 'The advert already says beginners are welcome.'),
    ask('How do you end the call?', ['Merci beaucoup pour ces renseignements, bonne journée.', 'Bon, c’est tout.', 'Et le prix ?', 'Bonjour, je vous appelle pour l’annonce.'], 'Thank the person and take your leave.'),
  ],
  'fr-eob': [
    read('« C’est trop cher pour moi. »', 'Your friend objects. What is the best answer?', ['Je comprends, mais on pourrait partager les frais.', 'Tant pis pour toi.', 'Oui, c’est très cher.', 'Tu as toujours peur de tout.'], 'Accept the worry, then offer a solution.'),
    read('« Je n’ai pas le temps. »', 'What is the best answer?', ['Ce n’est qu’une heure par semaine, le samedi.', 'Moi non plus.', 'C’est dans le parc, près de chez toi.', 'Le prix est très intéressant.'], 'It answers the problem of time. Place and price are other questions.'),
    ask('Which sentence persuades a friend politely?', ['Tu devrais essayer, ça vaut vraiment la peine !', 'Vous devez venir, Monsieur.', 'Tu viens, c’est un ordre.', 'Fais ce que tu veux.'], 'Tu devrais… is friendly advice; with a friend you say tu.'),
    ask('How do you present your idea to a friend?', ['J’ai une super idée : et si on s’inscrivait à un cours de danse ?', 'Veuillez vous inscrire au cours.', 'Le cours existe.', 'Tu ne vas pas aimer, mais bon.'], 'Et si on + imparfait makes a warm suggestion.'),
    read('« Je suis trop timide pour la danse. »', 'What is the best answer?', ['Justement, ça va t’aider, et je serai avec toi !', 'C’est vrai, reste chez toi.', 'Le cours coûte dix euros.', 'C’est le mardi.'], 'It turns the objection into a benefit.'),
    read('« Et si je n’aime pas ? »', 'What is the best answer?', ['La première séance est gratuite, tu ne risques rien.', 'Tu dois aimer.', 'Alors tant pis.', 'Moi, j’aime le mardi.'], 'It removes the risk, which is the real worry.'),
    ask('Your friend still hesitates. What do you suggest?', ['On fait un essai, et après tu décides, d’accord ?', 'Décide maintenant !', 'Je ne te parle plus.', 'Tu as tort.'], 'A small compromise keeps the conversation friendly.'),
  ],
};
