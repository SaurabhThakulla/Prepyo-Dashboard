import { Unit } from '../learnKorean/types';
import { vocabLesson } from '../learnKorean/vocab';

const F = 'French';

/**
 * Intermediate unit 7: practical life and work in Canada — immigration,
 * housing, banking, healthcare, job interviews, community and winter.
 */
export const FR_INT_CANADA: Unit = {
  id: 'fr-int-canada',
  number: 7,
  title: 'Life and Work in Canada',
  description: 'Build practical French for moving to, studying in, and working in Canada: housing, jobs, banking and services.',
  emoji: '🍁',
  lessons: [
    vocabLesson('housing-canada', 'Renting an apartment', 'Search listings and speak to a landlord', [
      { ko: 'le bail', roman: 'luh BY', en: 'the lease' },
      { ko: 'le propriétaire', roman: 'luh proh-pree-ay-TEHR', en: 'the landlord' },
      { ko: 'le locataire', roman: 'luh loh-ka-TEHR', en: 'the tenant' },
      { ko: 'les charges comprises', roman: 'lay sharzh kohm-PREEZ', en: 'utilities included' },
      { ko: 'le dépôt de garantie', roman: 'luh day-poh duh ga-rahn-TEE', en: 'the security deposit' },
      { ko: 'emménager', roman: 'ahm-may-na-ZHAY', en: 'to move in' },
    ], F),
    vocabLesson('job-search', 'Job search and résumé', 'Apply for roles in French', [
      { ko: 'le curriculum vitæ', roman: 'luh koo-ree-koo-lohm vee-TAY', en: 'the résumé; CV' },
      { ko: 'la lettre de motivation', roman: 'la leh-truh duh moh-tee-va-SYOHN', en: 'the cover letter' },
      { ko: "l'entretien d'embauche", roman: 'lahn-truh-tyehn dahm-BOHSH', en: 'the job interview' },
      { ko: "l'offre d'emploi", roman: 'loh-fruh dahm-PLWAH', en: 'the job posting' },
      { ko: 'les compétences', roman: 'lay kohm-pay-TAHNS', en: 'skills' },
      { ko: 'postuler', roman: 'pohs-too-LAY', en: 'to apply (for a job)' },
    ], F),
    vocabLesson('workplace-canada', 'Workplace communication', 'Teamwork, hours and expectations', [
      { ko: 'à temps plein', roman: 'ah tahn PLEHN', en: 'full-time' },
      { ko: 'à temps partiel', roman: 'ah tahn par-SYEHL', en: 'part-time' },
      { ko: 'le congé', roman: 'luh kohn-ZHAY', en: 'leave; day off' },
      { ko: "l'équipe", roman: 'lay-KEEP', en: 'the team' },
      { ko: 'la date limite', roman: 'la dat lee-MEET', en: 'the deadline' },
      { ko: 'le rapport', roman: 'luh ra-POHR', en: 'the report' },
    ], F),
    vocabLesson('banking-canada', 'Banking and finances', 'Open an account and manage payments', [
      { ko: 'le compte chèques', roman: 'luh kohnt SHEHK', en: 'the checking account' },
      { ko: "le compte d'épargne", roman: 'luh kohnt day-PAR-nyuh', en: 'the savings account' },
      { ko: 'le virement', roman: 'luh veer-MAHN', en: 'the bank transfer' },
      { ko: 'les impôts', roman: 'lay zehm-POH', en: 'taxes' },
      { ko: 'la facture', roman: 'la fak-TOOR', en: 'the invoice; bill' },
      { ko: 'le remboursement', roman: 'luh rahm-boor-suh-MAHN', en: 'the refund' },
    ], F),
    vocabLesson('healthcare-canada', 'Healthcare system', 'Clinics, cards and appointments', [
      { ko: "la carte d'assurance maladie", roman: 'la kart da-soo-rahns ma-la-DEE', en: 'the health insurance card' },
      { ko: 'le médecin de famille', roman: 'luh mehd-sehn duh fa-MEEY', en: 'the family doctor' },
      { ko: 'la clinique sans rendez-vous', roman: 'la klee-neek sahn rahn-day-VOO', en: 'the walk-in clinic' },
      { ko: 'les urgences', roman: 'lay zoor-ZHAHNS', en: 'the emergency room' },
      { ko: 'prendre rendez-vous', roman: 'prahn-druh rahn-day-VOO', en: 'to book an appointment' },
      { ko: 'être couvert', roman: 'eh-truh koo-VEHR', en: 'to be covered (insured)' },
    ], F),
    vocabLesson('immigration-docs', 'Immigration vocabulary', 'Key words on forms and notices', [
      { ko: 'la résidence permanente', roman: 'la ray-zee-dahns pehr-ma-NAHNT', en: 'permanent residence' },
      { ko: 'le permis de travail', roman: 'luh pehr-mee duh tra-VY', en: 'the work permit' },
      { ko: 'le permis d’études', roman: 'luh pehr-mee day-TOOD', en: 'the study permit' },
      { ko: 'le dossier', roman: 'luh doh-SYAY', en: 'the application file' },
      { ko: 'le renouvellement', roman: 'luh ruh-noo-vehl-MAHN', en: 'the renewal' },
      { ko: 'la citoyenneté', roman: 'la see-twa-yehn-TAY', en: 'citizenship' },
    ], F),
    vocabLesson('winter-canada', 'Canadian winter', 'Seasonal life and dressing warmly', [
      { ko: 'la tempête de neige', roman: 'la tahm-peht duh NEHZH', en: 'the snowstorm' },
      { ko: 'le verglas', roman: 'luh vehr-GLAH', en: 'black ice; freezing rain' },
      { ko: 'les bottes d’hiver', roman: 'lay boht dee-VEHR', en: 'winter boots' },
      { ko: 'le chauffage', roman: 'luh shoh-FAZH', en: 'the heating' },
      { ko: 'déneiger', roman: 'day-neh-ZHAY', en: 'to shovel snow' },
      { ko: 'en dessous de zéro', roman: 'ahn duh-soo duh zay-ROH', en: 'below zero' },
    ], F),
    vocabLesson('community-life', 'Community and volunteering', 'Get involved locally', [
      { ko: 'le bénévolat', roman: 'luh bay-nay-voh-LAH', en: 'volunteering' },
      { ko: 'le quartier', roman: 'luh kar-TYAY', en: 'the neighborhood' },
      { ko: 'la communauté', roman: 'la koh-moo-noh-TAY', en: 'the community' },
      { ko: "l'association", roman: 'la-soh-sya-SYOHN', en: 'the association; club' },
      { ko: 'le centre communautaire', roman: 'luh sahn-truh koh-moo-noh-TEHR', en: 'the community center' },
      { ko: "s'impliquer", roman: 'sehm-plee-KAY', en: 'to get involved' },
    ], F),
    vocabLesson('shopping-returns', 'Customer service and returns', 'Solve problems politely at stores', [
      { ko: 'un produit défectueux', roman: 'uhn proh-dwee day-fehk-too-UH', en: 'a defective product' },
      { ko: 'échanger', roman: 'ay-shahn-ZHAY', en: 'to exchange' },
      { ko: 'la garantie', roman: 'la ga-rahn-TEE', en: 'the warranty' },
      { ko: 'le service à la clientèle', roman: 'luh sehr-vees ah la klee-ahn-TEHL', en: 'customer service' },
      { ko: 'déposer une plainte', roman: 'day-poh-zay oon PLEHNT', en: 'to file a complaint' },
      { ko: 'la livraison', roman: 'la lee-vreh-ZOHN', en: 'delivery' },
    ], F),
    vocabLesson('public-services', 'Public services and transit', 'Libraries, passes and civic spaces', [
      { ko: 'la carte de transport', roman: 'la kart duh trahn-SPOHR', en: 'the transit pass' },
      { ko: "la salle d'attente", roman: 'la sal da-TAHNT', en: 'the waiting room' },
      { ko: 'la mairie', roman: 'la meh-REE', en: 'city hall' },
      { ko: 'le guichet', roman: 'luh gee-SHEH', en: 'the service counter' },
      { ko: 'le formulaire', roman: 'luh fohr-moo-LEHR', en: 'the form' },
      { ko: 'remplir', roman: 'rahm-PLEER', en: 'to fill out' },
    ], F),
    vocabLesson('cultural-etiquette', 'Everyday Canadian etiquette', 'Helpful norms in French-speaking Canada', [
      { ko: 'le pourboire', roman: 'luh poor-BWAHR', en: 'the tip (gratuity)' },
      { ko: 'la file d’attente', roman: 'la feel da-TAHNT', en: 'the line; queue' },
      { ko: 'bienvenue', roman: 'byehn-vuh-NOO', en: "you're welcome (common in Quebec)" },
      { ko: 'bon appétit', roman: 'bohn na-pay-TEE', en: 'enjoy your meal' },
      { ko: 'santé !', roman: 'sahn-TAY', en: 'cheers!' },
      { ko: 'respecter les horaires', roman: 'rehs-pehk-tay lay zoh-REHR', en: 'to respect schedules' },
    ], F),
    vocabLesson('interview-answers', 'Interview strengths', 'Describe your experience clearly', [
      { ko: 'je m’adapte facilement', roman: 'zhuh ma-dapt fa-seel-MAHN', en: 'I adapt easily' },
      { ko: "j'ai de l'expérience en", roman: 'zhay duh lehk-spay-ryahns AHN', en: 'I have experience in' },
      { ko: 'je travaille bien en équipe', roman: 'zhuh tra-vy byehn ahn nay-KEEP', en: 'I work well in a team' },
      { ko: 'mon objectif est de', roman: 'mohn nohb-zhehk-teef eh DUH', en: 'my goal is to' },
      { ko: 'je suis motivé', roman: 'zhuh swee moh-tee-VAY', en: 'I am motivated' },
      { ko: 'je parle couramment', roman: 'zhuh parl koo-ra-MAHN', en: 'I speak fluently' },
    ], F),
  ],
};
