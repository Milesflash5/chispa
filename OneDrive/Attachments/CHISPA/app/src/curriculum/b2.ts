import { Unit, VocabWord } from '@/types';

// ── B2 Vocabulary ─────────────────────────────────────────────────────────────

export const B2_VOCAB: VocabWord[] = [
  // Unit 1 — Society & Culture
  { wordId: 'b2_sociedad', spanish: 'la sociedad', english: 'society', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'so-sye-DAD', exampleSentence: 'La sociedad ha cambiado mucho.', exampleTranslation: 'Society has changed a lot.' },
  { wordId: 'b2_cultura', spanish: 'la cultura', english: 'culture', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'kool-TOO-ra', exampleSentence: 'Me encanta aprender sobre la cultura española.', exampleTranslation: 'I love learning about Spanish culture.' },
  { wordId: 'b2_costumbre', spanish: 'la costumbre', english: 'custom / habit', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'kos-TOOM-bre', exampleSentence: 'Es una costumbre muy arraigada.', exampleTranslation: 'It is a deeply rooted custom.' },
  { wordId: 'b2_valores', spanish: 'los valores', english: 'values', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'ba-LO-res', exampleSentence: 'Tenemos que defender nuestros valores.', exampleTranslation: 'We have to defend our values.' },
  { wordId: 'b2_desigualdad', spanish: 'la desigualdad', english: 'inequality', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'de-si-gwal-DAD', exampleSentence: 'La desigualdad económica es un problema global.', exampleTranslation: 'Economic inequality is a global problem.' },
  { wordId: 'b2_discriminacion', spanish: 'la discriminación', english: 'discrimination', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'dis-kri-mi-na-SYON', exampleSentence: 'La discriminación es inaceptable.', exampleTranslation: 'Discrimination is unacceptable.' },
  { wordId: 'b2_ciudadania', spanish: 'la ciudadanía', english: 'citizenship', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'syu-da-da-NEE-a', exampleSentence: 'Obtuvo la ciudadanía española.', exampleTranslation: 'She obtained Spanish citizenship.' },
  { wordId: 'b2_diversidad', spanish: 'la diversidad', english: 'diversity', cefrLevel: 'B2', unit: 1, category: 'society', pronunciationGuide: 'di-ver-si-DAD', exampleSentence: 'La diversidad enriquece a las sociedades.', exampleTranslation: 'Diversity enriches societies.' },

  // Unit 2 — Technology & Innovation
  { wordId: 'b2_tecnologia', spanish: 'la tecnología', english: 'technology', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'tek-no-lo-HEE-a', exampleSentence: 'La tecnología avanza muy rápido.', exampleTranslation: 'Technology advances very quickly.' },
  { wordId: 'b2_innovacion', spanish: 'la innovación', english: 'innovation', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'i-no-ba-SYON', exampleSentence: 'La innovación es clave para el progreso.', exampleTranslation: 'Innovation is key to progress.' },
  { wordId: 'b2_inteligencia_artificial', spanish: 'la inteligencia artificial', english: 'artificial intelligence', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'in-te-li-HEN-sya ar-ti-fi-SYAL', exampleSentence: 'La inteligencia artificial transforma el trabajo.', exampleTranslation: 'Artificial intelligence transforms work.' },
  { wordId: 'b2_privacidad', spanish: 'la privacidad', english: 'privacy', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'pri-ba-si-DAD', exampleSentence: 'La privacidad en internet es fundamental.', exampleTranslation: 'Privacy on the internet is fundamental.' },
  { wordId: 'b2_algoritmo', spanish: 'el algoritmo', english: 'algorithm', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'al-go-RIT-mo', exampleSentence: 'Los algoritmos determinan lo que vemos.', exampleTranslation: 'Algorithms determine what we see.' },
  { wordId: 'b2_red_social', spanish: 'la red social', english: 'social network', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'red so-SYAL', exampleSentence: 'Las redes sociales cambian la comunicación.', exampleTranslation: 'Social networks change communication.' },
  { wordId: 'b2_ciberseguridad', spanish: 'la ciberseguridad', english: 'cybersecurity', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'si-ber-se-goo-ri-DAD', exampleSentence: 'La ciberseguridad es cada vez más importante.', exampleTranslation: 'Cybersecurity is increasingly important.' },
  { wordId: 'b2_datos', spanish: 'los datos', english: 'data', cefrLevel: 'B2', unit: 2, category: 'technology', pronunciationGuide: 'DA-tos', exampleSentence: 'Los datos son el recurso más valioso del siglo.', exampleTranslation: 'Data is the most valuable resource of the century.' },

  // Unit 3 — Environment & Global Issues
  { wordId: 'b2_medioambiente', spanish: 'el medioambiente', english: 'environment', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'me-dyo-am-BYEN-te', exampleSentence: 'Debemos proteger el medioambiente.', exampleTranslation: 'We must protect the environment.' },
  { wordId: 'b2_cambio_climatico', spanish: 'el cambio climático', english: 'climate change', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'KAM-byo kli-MA-ti-ko', exampleSentence: 'El cambio climático es el mayor desafío actual.', exampleTranslation: 'Climate change is the greatest current challenge.' },
  { wordId: 'b2_sostenible', spanish: 'sostenible', english: 'sustainable', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'sos-te-NEE-ble', exampleSentence: 'Necesitamos un modelo económico sostenible.', exampleTranslation: 'We need a sustainable economic model.' },
  { wordId: 'b2_contaminacion', spanish: 'la contaminación', english: 'pollution', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'kon-ta-mi-na-SYON', exampleSentence: 'La contaminación afecta a la salud.', exampleTranslation: 'Pollution affects health.' },
  { wordId: 'b2_energia_renovable', spanish: 'la energía renovable', english: 'renewable energy', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'e-ner-HEE-a re-no-BA-ble', exampleSentence: 'La energía renovable reduce las emisiones.', exampleTranslation: 'Renewable energy reduces emissions.' },
  { wordId: 'b2_biodiversidad', spanish: 'la biodiversidad', english: 'biodiversity', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'byo-di-ver-si-DAD', exampleSentence: 'La pérdida de biodiversidad es alarmante.', exampleTranslation: 'The loss of biodiversity is alarming.' },
  { wordId: 'b2_huella_carbono', spanish: 'la huella de carbono', english: 'carbon footprint', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'WEH-ya de kar-BO-no', exampleSentence: 'Intentamos reducir nuestra huella de carbono.', exampleTranslation: 'We try to reduce our carbon footprint.' },
  { wordId: 'b2_sequia', spanish: 'la sequía', english: 'drought', cefrLevel: 'B2', unit: 3, category: 'environment', pronunciationGuide: 'se-KEE-a', exampleSentence: 'La sequía ha arrasado los cultivos.', exampleTranslation: 'The drought has devastated the crops.' },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function flashcards(words: VocabWord[]) {
  return words.map((w) => ({
    id: `fc_${w.wordId}`,
    type: 'flashcard' as const,
    data: {
      wordId: w.wordId,
      spanish: w.spanish,
      english: w.english,
      pronunciationGuide: w.pronunciationGuide,
      exampleSentence: w.exampleSentence,
      exampleTranslation: w.exampleTranslation,
    },
  }));
}

// ── B2 Curriculum ─────────────────────────────────────────────────────────────

export const B2_UNITS: Unit[] = [
  {
    id: 'b2_u1',
    cefrLevel: 'B2',
    unitNumber: 1,
    title: 'Society & Culture',
    titleEs: 'Sociedad y Cultura',
    description: 'Discuss social issues, cultural identity, and civic life in Spanish.',
    icon: '🏛️',
    color: '#FCA5A5',
    lessons: [
      {
        id: 'b2_u1_l1',
        unitId: 'b2_u1',
        lessonNumber: 1,
        title: 'Learn the Words',
        type: 'flashcard',
        xpReward: 60,
        exercises: flashcards(B2_VOCAB.filter((w) => w.unit === 1)),
      },
      {
        id: 'b2_u1_l2',
        unitId: 'b2_u1',
        lessonNumber: 2,
        title: 'Review & Reinforce',
        type: 'flashcard',
        xpReward: 55,
        exercises: flashcards(B2_VOCAB.filter((w) => w.unit === 1).slice().reverse()),
      },
      {
        id: 'b2_u1_l3',
        unitId: 'b2_u1',
        lessonNumber: 3,
        title: 'Fill the Gaps',
        type: 'fill_blank',
        xpReward: 70,
        exercises: [
          {
            id: 'fb_b2_u1_1',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ ha cambiado mucho en los últimos cien años.',
              english: 'Society has changed a lot in the last hundred years.',
              answer: 'sociedad',
              options: ['sociedad', 'cultura', 'costumbre', 'ciudadanía'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u1_2',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ enriquece a las sociedades modernas.',
              english: 'Diversity enriches modern societies.',
              answer: 'diversidad',
              options: ['diversidad', 'desigualdad', 'discriminación', 'cultura'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u1_3',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ económica es un problema global muy serio.',
              english: 'Economic inequality is a very serious global problem.',
              answer: 'desigualdad',
              options: ['desigualdad', 'diversidad', 'ciudadanía', 'costumbre'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u1_4',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'Obtuvo la ___ española después de diez años.',
              english: 'She obtained Spanish citizenship after ten years.',
              answer: 'ciudadanía',
              options: ['ciudadanía', 'cultura', 'sociedad', 'costumbre'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u1_5',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'Tenemos que defender nuestros ___ fundamentales.',
              english: 'We have to defend our fundamental values.',
              answer: 'valores',
              options: ['valores', 'datos', 'algoritmos', 'costumbres'],
              variant: 'multiple_choice' as const,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'b2_u2',
    cefrLevel: 'B2',
    unitNumber: 2,
    title: 'Technology & Innovation',
    titleEs: 'Tecnología e Innovación',
    description: 'Discuss AI, digital privacy, and the impact of technology.',
    icon: '💻',
    color: '#67E8F9',
    lessons: [
      {
        id: 'b2_u2_l1',
        unitId: 'b2_u2',
        lessonNumber: 1,
        title: 'Learn the Words',
        type: 'flashcard',
        xpReward: 60,
        exercises: flashcards(B2_VOCAB.filter((w) => w.unit === 2)),
      },
      {
        id: 'b2_u2_l2',
        unitId: 'b2_u2',
        lessonNumber: 2,
        title: 'Review & Reinforce',
        type: 'flashcard',
        xpReward: 55,
        exercises: flashcards(B2_VOCAB.filter((w) => w.unit === 2).slice().reverse()),
      },
      {
        id: 'b2_u2_l3',
        unitId: 'b2_u2',
        lessonNumber: 3,
        title: 'Fill the Gaps',
        type: 'fill_blank',
        xpReward: 70,
        exercises: [
          {
            id: 'fb_b2_u2_1',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ avanza muy rápido y cambia nuestra vida.',
              english: 'Technology advances very quickly and changes our life.',
              answer: 'tecnología',
              options: ['tecnología', 'innovación', 'ciberseguridad', 'privacidad'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u2_2',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ en internet es un derecho fundamental.',
              english: 'Privacy on the internet is a fundamental right.',
              answer: 'privacidad',
              options: ['privacidad', 'tecnología', 'innovación', 'red social'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u2_3',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'Los ___ determinan lo que vemos en las redes.',
              english: 'Algorithms determine what we see on the networks.',
              answer: 'algoritmos',
              options: ['algoritmos', 'datos', 'valores', 'costumbres'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u2_4',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ artificial transforma el mundo del trabajo.',
              english: 'Artificial intelligence transforms the world of work.',
              answer: 'inteligencia',
              options: ['inteligencia', 'innovación', 'ciberseguridad', 'tecnología'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u2_5',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'Los ___ son el recurso más valioso del siglo XXI.',
              english: 'Data is the most valuable resource of the 21st century.',
              answer: 'datos',
              options: ['datos', 'algoritmos', 'valores', 'sistemas'],
              variant: 'multiple_choice' as const,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'b2_u3',
    cefrLevel: 'B2',
    unitNumber: 3,
    title: 'Environment & Global Issues',
    titleEs: 'Medioambiente y Problemas Globales',
    description: 'Engage with climate change, sustainability, and environmental vocabulary.',
    icon: '🌍',
    color: '#86EFAC',
    lessons: [
      {
        id: 'b2_u3_l1',
        unitId: 'b2_u3',
        lessonNumber: 1,
        title: 'Learn the Words',
        type: 'flashcard',
        xpReward: 60,
        exercises: flashcards(B2_VOCAB.filter((w) => w.unit === 3)),
      },
      {
        id: 'b2_u3_l2',
        unitId: 'b2_u3',
        lessonNumber: 2,
        title: 'Review & Reinforce',
        type: 'flashcard',
        xpReward: 55,
        exercises: flashcards(B2_VOCAB.filter((w) => w.unit === 3).slice().reverse()),
      },
      {
        id: 'b2_u3_l3',
        unitId: 'b2_u3',
        lessonNumber: 3,
        title: 'Fill the Gaps',
        type: 'fill_blank',
        xpReward: 70,
        exercises: [
          {
            id: 'fb_b2_u3_1',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'Debemos proteger el ___ para las futuras generaciones.',
              english: 'We must protect the environment for future generations.',
              answer: 'medioambiente',
              options: ['medioambiente', 'cambio climático', 'biodiversidad', 'sequía'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u3_2',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'El ___ climático es el mayor desafío de nuestro tiempo.',
              english: 'Climate change is the greatest challenge of our time.',
              answer: 'cambio',
              options: ['cambio', 'problema', 'riesgo', 'daño'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u3_3',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La energía ___ reduce las emisiones de carbono.',
              english: 'Renewable energy reduces carbon emissions.',
              answer: 'renovable',
              options: ['renovable', 'sostenible', 'limpia', 'solar'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u3_4',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'La ___ afecta a la salud de millones de personas.',
              english: 'Pollution affects the health of millions of people.',
              answer: 'contaminación',
              options: ['contaminación', 'sequía', 'biodiversidad', 'huella'],
              variant: 'multiple_choice' as const,
            },
          },
          {
            id: 'fb_b2_u3_5',
            type: 'fill_blank_mc' as const,
            data: {
              sentence: 'Intentamos reducir nuestra ___ de carbono cada día.',
              english: 'We try to reduce our carbon footprint every day.',
              answer: 'huella',
              options: ['huella', 'sequía', 'contaminación', 'pérdida'],
              variant: 'multiple_choice' as const,
            },
          },
        ],
      },
    ],
  },
];
