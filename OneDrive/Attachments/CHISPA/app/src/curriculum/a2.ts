import { Unit, VocabWord } from '@/types';

export const A2_VOCAB: VocabWord[] = [
  // Unit 1 — Daily Routine
  { wordId: 'a2_levantarse', spanish: 'levantarse', english: 'to get up', cefrLevel: 'A2', unit: 1, pronunciationGuide: 'le-van-TAR-se', exampleSentence: 'Me levanto a las siete.', exampleTranslation: 'I get up at seven.' },
  { wordId: 'a2_desayunar', spanish: 'desayunar', english: 'to have breakfast', cefrLevel: 'A2', unit: 1, pronunciationGuide: 'de-sa-yu-NAR', exampleSentence: 'Desayuno a las ocho.', exampleTranslation: 'I have breakfast at eight.' },
  { wordId: 'a2_trabajar', spanish: 'trabajar', english: 'to work', cefrLevel: 'A2', unit: 1, pronunciationGuide: 'tra-ba-HAR', exampleSentence: 'Trabajo de lunes a viernes.', exampleTranslation: 'I work Monday to Friday.' },
  { wordId: 'a2_almorzar', spanish: 'almorzar', english: 'to have lunch', cefrLevel: 'A2', unit: 1, pronunciationGuide: 'al-mor-SAR', exampleSentence: 'Almuerzo con mis colegas.', exampleTranslation: 'I have lunch with my colleagues.' },
  { wordId: 'a2_cenar', spanish: 'cenar', english: 'to have dinner', cefrLevel: 'A2', unit: 1, pronunciationGuide: 'se-NAR', exampleSentence: 'Cenamos a las nueve.', exampleTranslation: 'We have dinner at nine.' },
  { wordId: 'a2_acostarse', spanish: 'acostarse', english: 'to go to bed', cefrLevel: 'A2', unit: 1, pronunciationGuide: 'a-kos-TAR-se', exampleSentence: 'Me acuesto a las once.', exampleTranslation: 'I go to bed at eleven.' },

  // Unit 2 — City & Transport
  { wordId: 'a2_supermercado', spanish: 'supermercado', english: 'supermarket', cefrLevel: 'A2', unit: 2, pronunciationGuide: 'su-per-mer-KA-do', exampleSentence: 'Voy al supermercado los sábados.', exampleTranslation: 'I go to the supermarket on Saturdays.' },
  { wordId: 'a2_farmacia', spanish: 'farmacia', english: 'pharmacy', cefrLevel: 'A2', unit: 2, pronunciationGuide: 'far-MA-sya', exampleSentence: 'La farmacia está cerrada.', exampleTranslation: 'The pharmacy is closed.' },
  { wordId: 'a2_autobus', spanish: 'autobús', english: 'bus', cefrLevel: 'A2', unit: 2, pronunciationGuide: 'aw-to-BOOS', exampleSentence: 'Tomo el autobús al trabajo.', exampleTranslation: 'I take the bus to work.' },
  { wordId: 'a2_metro', spanish: 'metro', english: 'subway / metro', cefrLevel: 'A2', unit: 2, pronunciationGuide: 'MEH-tro', exampleSentence: 'El metro es más rápido.', exampleTranslation: 'The metro is faster.' },
  { wordId: 'a2_izquierda', spanish: 'a la izquierda', english: 'to the left', cefrLevel: 'A2', unit: 2, pronunciationGuide: 'a la is-KYER-da', exampleSentence: 'Gira a la izquierda en el semáforo.', exampleTranslation: 'Turn left at the traffic light.' },
  { wordId: 'a2_derecha', spanish: 'a la derecha', english: 'to the right', cefrLevel: 'A2', unit: 2, pronunciationGuide: 'a la de-REH-cha', exampleSentence: 'La tienda está a la derecha.', exampleTranslation: 'The shop is on the right.' },

  // Unit 3 — Past Tense
  { wordId: 'a2_ayer', spanish: 'ayer', english: 'yesterday', cefrLevel: 'A2', unit: 3, pronunciationGuide: 'a-YER', exampleSentence: 'Ayer fui al cine.', exampleTranslation: 'Yesterday I went to the cinema.' },
  { wordId: 'a2_anoche', spanish: 'anoche', english: 'last night', cefrLevel: 'A2', unit: 3, pronunciationGuide: 'a-NO-che', exampleSentence: 'Anoche cené en un restaurante.', exampleTranslation: 'Last night I had dinner at a restaurant.' },
  { wordId: 'a2_la_semana_pasada', spanish: 'la semana pasada', english: 'last week', cefrLevel: 'A2', unit: 3, pronunciationGuide: 'la se-MA-na pa-SA-da', exampleSentence: 'La semana pasada viajé a Barcelona.', exampleTranslation: 'Last week I traveled to Barcelona.' },
  { wordId: 'a2_el_ano_pasado', spanish: 'el año pasado', english: 'last year', cefrLevel: 'A2', unit: 3, pronunciationGuide: 'el A-nyo pa-SA-do', exampleSentence: 'El año pasado aprendí a conducir.', exampleTranslation: 'Last year I learned to drive.' },
];

export const A2_UNITS: Unit[] = [
  {
    id: 'a2_u1',
    cefrLevel: 'A2',
    unitNumber: 1,
    title: 'Daily Routine',
    titleEs: 'La Rutina Diaria',
    description: 'Talk about your daily schedule using reflexive verbs.',
    icon: '⏰',
    color: '#34D399',
    lessons: [
      {
        id: 'a2_u1_l1',
        unitId: 'a2_u1',
        lessonNumber: 1,
        title: 'Learn the Words',
        type: 'flashcard',
        xpReward: 40,
        exercises: A2_VOCAB.filter((w) => w.unit === 1).map((w) => ({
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
        })),
      },
      {
        id: 'a2_u1_l2',
        unitId: 'a2_u1',
        lessonNumber: 2,
        title: 'Fill the Gap',
        type: 'fill_blank',
        xpReward: 50,
        exercises: [
          {
            id: 'fb_a2_u1_1',
            type: 'fill_blank_mc',
            data: {
              sentence: 'Me ___ a las siete de la mañana.',
              english: 'I get up at seven in the morning.',
              answer: 'levanto',
              options: ['levanto', 'acuesto', 'duermo', 'ducho'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u1_2',
            type: 'fill_blank_mc',
            data: {
              sentence: '___ de lunes a viernes.',
              english: 'I work Monday to Friday.',
              answer: 'Trabajo',
              options: ['Trabajo', 'Estudio', 'Como', 'Duermo'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u1_3',
            type: 'fill_blank_mc',
            data: {
              sentence: 'Me ___ a las once de la noche.',
              english: 'I go to bed at eleven at night.',
              answer: 'acuesto',
              options: ['levanto', 'acuesto', 'visto', 'ducho'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u1_4',
            type: 'fill_blank_mc',
            data: {
              sentence: '___ con mis colegas a las dos.',
              english: 'I have lunch with my colleagues at two.',
              answer: 'Almuerzo',
              options: ['Desayuno', 'Almuerzo', 'Ceno', 'Como'],
              variant: 'multiple_choice',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'a2_u2',
    cefrLevel: 'A2',
    unitNumber: 2,
    title: 'Getting Around',
    titleEs: 'Moverse por la Ciudad',
    description: 'Navigate the city, use transport, ask for directions.',
    icon: '🗺️',
    color: '#34D399',
    lessons: [
      {
        id: 'a2_u2_l1',
        unitId: 'a2_u2',
        lessonNumber: 1,
        title: 'Learn the Words',
        type: 'flashcard',
        xpReward: 40,
        exercises: A2_VOCAB.filter((w) => w.unit === 2).map((w) => ({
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
        })),
      },
      {
        id: 'a2_u2_l2',
        unitId: 'a2_u2',
        lessonNumber: 2,
        title: 'Fill the Gap',
        type: 'fill_blank',
        xpReward: 50,
        exercises: [
          {
            id: 'fb_a2_u2_1',
            type: 'fill_blank_mc',
            data: {
              sentence: 'Tomo el ___ al trabajo todos los días.',
              english: 'I take the bus to work every day.',
              answer: 'autobús',
              options: ['autobús', 'metro', 'taxi', 'tren'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u2_2',
            type: 'fill_blank_mc',
            data: {
              sentence: 'Gira a la ___ en el semáforo.',
              english: 'Turn left at the traffic light.',
              answer: 'izquierda',
              options: ['izquierda', 'derecha', 'recto', 'vuelta'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u2_3',
            type: 'fill_blank_mc',
            data: {
              sentence: 'La ___ está cerrada hoy.',
              english: 'The pharmacy is closed today.',
              answer: 'farmacia',
              options: ['farmacia', 'tienda', 'escuela', 'iglesia'],
              variant: 'multiple_choice',
            },
          },
        ],
      },
    ],
  },
  {
    id: 'a2_u3',
    cefrLevel: 'A2',
    unitNumber: 3,
    title: 'Talking About the Past',
    titleEs: 'El Pasado',
    description: 'Use the preterite tense to talk about past events.',
    icon: '📅',
    color: '#34D399',
    lessons: [
      {
        id: 'a2_u3_l1',
        unitId: 'a2_u3',
        lessonNumber: 1,
        title: 'Learn the Words',
        type: 'flashcard',
        xpReward: 40,
        exercises: A2_VOCAB.filter((w) => w.unit === 3).map((w) => ({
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
        })),
      },
      {
        id: 'a2_u3_l2',
        unitId: 'a2_u3',
        lessonNumber: 2,
        title: 'Fill the Gap',
        type: 'fill_blank',
        xpReward: 50,
        exercises: [
          {
            id: 'fb_a2_u3_1',
            type: 'fill_blank_mc',
            data: {
              sentence: '___ fui al cine con mis amigos.',
              english: 'Yesterday I went to the cinema with my friends.',
              answer: 'Ayer',
              options: ['Ayer', 'Hoy', 'Mañana', 'Siempre'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u3_2',
            type: 'fill_blank_mc',
            data: {
              sentence: '___ cené en un restaurante italiano.',
              english: 'Last night I had dinner at an Italian restaurant.',
              answer: 'Anoche',
              options: ['Anoche', 'Ayer', 'Hoy', 'Mañana'],
              variant: 'multiple_choice',
            },
          },
          {
            id: 'fb_a2_u3_3',
            type: 'fill_blank_mc',
            data: {
              sentence: 'La ___ pasada viajé a Madrid.',
              english: 'Last week I traveled to Madrid.',
              answer: 'semana',
              options: ['semana', 'mes', 'año', 'día'],
              variant: 'multiple_choice',
            },
          },
        ],
      },
    ],
  },
];
