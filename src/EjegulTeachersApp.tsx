import React, { useState, useEffect, useMemo } from 'react';
import {
  BookOpen,
  Video,
  Gamepad2,
  ClipboardCheck,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  CheckCircle2,
  XCircle,
  Plus,
  Trash2,
  Send,
  Award,
  Users,
  BarChart3,
  Image as ImageIcon,
  Film,
  Layers,
  RotateCcw,
  Star,
  GraduationCap,
  AlertTriangle,
} from 'lucide-react';

// ============================================================================
// 1. TypeScript Types & Interfaces (PDF Curriculum Plan)
// ============================================================================

type EnglishLevel = 'Beginner' | 'Elementary' | 'Intermediate' | 'Advanced';
type PortalMode = 'student' | 'teacher';
type StudentSubTab = 'grammar' | 'media' | 'games' | 'homework';
type TeacherSubTab = 'topics' | 'media' | 'builders' | 'tests';
type GameMode = 'match' | 'sentence' | 'quiz';

interface VocabCard {
  id: string;
  word: string;
  phonetic: string;
  turkmen: string;
  example: string;
}

interface GrammarTopic {
  id: string;
  level: EnglishLevel;
  title: string;
  grammarRuleEn: string;
  grammarRuleTm: string;
  examples: string[];
  vocabulary: VocabCard[];
  order: number;
}

interface MediaLesson {
  id: string;
  level: EnglishLevel;
  topicId: string;
  title: string;
  videoUrl: string;
  imageUrl: string;
  visualNoteTm: string;
}

interface WordPair {
  id: string;
  english: string;
  turkmen: string;
}

interface SentenceTask {
  id: string;
  level: EnglishLevel;
  promptTm: string;
  words: string[];
  answer: string;
}

interface QuizQuestion {
  id: string;
  level: EnglishLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanationTm: string;
}

interface HomeworkItem {
  id: string;
  level: EnglishLevel;
  title: string;
  promptTm: string;
  dueDate: string;
}

interface HomeworkSubmission {
  homeworkId: string;
  studentName: string;
  answerText: string;
  submittedAt: string;
  grade?: string;
  teacherComment?: string;
}

interface CustomTestQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanationTm: string;
}

interface StudentProfile {
  id: string;
  name: string;
  level: EnglishLevel;
  completedTopics: string[];
  gamePoints: number;
  gameAttempts: number;
  assignedTestTitle: string;
  assignedTestQuestions: CustomTestQuestion[];
  lastTestScore?: {
    correct: number;
    total: number;
    percent: number;
    mistakes: { question: string; chosen: string; rightAnswer: string; explanationTm: string }[];
  };
}

interface PersistedAppState {
  topics: GrammarTopic[];
  mediaLessons: MediaLesson[];
  wordPairs: WordPair[];
  sentenceTasks: SentenceTask[];
  quizQuestions: QuizQuestion[];
  homeworks: HomeworkItem[];
  submissions: HomeworkSubmission[];
  students: StudentProfile[];
}

// ============================================================================
// 2. Constants & Realistic Initial Seed Data (English + Turkmen Explanations)
// ============================================================================

const STORAGE_KEY = 'ejegul_teachers_alpy_state_v1';
const LEVELS: EnglishLevel[] = ['Beginner', 'Elementary', 'Intermediate', 'Advanced'];

const INITIAL_TOPICS: GrammarTopic[] = [
  {
    id: 'top-beg-1',
    level: 'Beginner',
    order: 1,
    title: 'Greetings & Verb "To Be" (Am / Is / Are)',
    grammarRuleEn: 'Use "am" with I, "is" with he/she/it, and "are" with you/we/they.',
    grammarRuleTm:
      'I bilen "am", he/she/it bilen "is", you/we/they bilen "are" ulanylýar. Salamlaşmak we özüňi tanyşdyrmak üçin esas.',
    examples: [
      'I am Ejegul and I am a teacher.',
      'She is from Ashgabat.',
      'We are ready for class today.',
    ],
    vocabulary: [
      {
        id: 'v1',
        word: 'Greeting',
        phonetic: '/ˈɡriː.tɪŋ/',
        turkmen: 'Salamlaşma',
        example: 'A friendly greeting starts a good lesson.',
      },
      {
        id: 'v2',
        word: 'Student',
        phonetic: '/ˈstjuː.dənt/',
        turkmen: 'Okuwçy / Talyp',
        example: 'Every student practices speaking daily.',
      },
      {
        id: 'v3',
        word: 'Notebook',
        phonetic: '/ˈnəʊt.bʊk/',
        turkmen: 'Depder',
        example: 'Write new words in your notebook.',
      },
    ],
  },
  {
    id: 'top-elm-1',
    level: 'Elementary',
    order: 2,
    title: 'Present Simple vs. Present Continuous',
    grammarRuleEn: 'Present Simple shows habits/routines; Present Continuous shows actions happening right now.',
    grammarRuleTm:
      'Present Simple hemişelik endikleri we tertipleri görkezýär; Present Continuous häzirki wagtda bolup geçýän hereketi aňladýar.',
    examples: [
      'I study English every evening.',
      'Right now, we are practicing English together.',
      'He drinks tea in the morning.',
    ],
    vocabulary: [
      {
        id: 'v4',
        word: 'Schedule',
        phonetic: '/ˈʃed.juːl/',
        turkmen: 'Tertip / Meýilnama',
        example: 'Our class schedule is clear and easy.',
      },
      {
        id: 'v5',
        word: 'Practice',
        phonetic: '/ˈpræk.tɪs/',
        turkmen: 'Gönükmek / Tejribe',
        example: 'Daily practice builds confidence.',
      },
    ],
  },
  {
    id: 'top-int-1',
    level: 'Intermediate',
    order: 3,
    title: 'Present Perfect & Experiences ("Ever / Never")',
    grammarRuleEn: 'Use "have/has + past participle" to connect past actions with present results or life experiences.',
    grammarRuleTm:
      'Geçmişdäki tejribäni ýa-da häzirki netijäni aňlatmak üçin "have/has + işligiň 3-nji görnüşi" ulanylýar.',
    examples: [
      'Have you ever visited a new country?',
      'She has finished three grammar units.',
      'We have not missed a single lesson.',
    ],
    vocabulary: [
      {
        id: 'v6',
        word: 'Experience',
        phonetic: '/ɪkˈspɪə.ri.əns/',
        turkmen: 'Tejribe',
        example: 'Teaching gives valuable experience.',
      },
      {
        id: 'v7',
        word: 'Improve',
        phonetic: '/ɪmˈpruːv/',
        turkmen: 'Gowulandyrmak / Ösdürmek',
        example: 'Reading short stories improves vocabulary.',
      },
    ],
  },
  {
    id: 'top-adv-1',
    level: 'Advanced',
    order: 4,
    title: 'Conditionals & Nuanced Academic Expressions',
    grammarRuleEn: 'Third and mixed conditionals express hypothetical past outcomes and present consequences.',
    grammarRuleTm:
      'Çylşyrymly şertli sözlemler geçmişdäki şertleriň häzirki ýa-da geçmiş netijelerini takyk beýan etmäge kömek edýär.',
    examples: [
      'Had they reviewed earlier, the test would have felt effortless.',
      'Consistent effort yields remarkable fluency.',
    ],
    vocabulary: [
      {
        id: 'v8',
        word: 'Fluency',
        phonetic: '/ˈfluː.ən.si/',
        turkmen: 'Akyllylyk / Erkin gepleşik',
        example: 'Fluency comes from consistent communication.',
      },
      {
        id: 'v9',
        word: 'Accurate',
        phonetic: '/ˈæk.jər.ət/',
        turkmen: 'Takyk / Dogry',
        example: 'Give an accurate answer to each question.',
      },
    ],
  },
];

const INITIAL_MEDIA: MediaLesson[] = [
  {
    id: 'med-1',
    level: 'Beginner',
    topicId: 'top-beg-1',
    title: 'Visual Guide: Introducing Yourself & Classroom Phrases',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    imageUrl:
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=900&q=80',
    visualNoteTm:
      'Suratda we wideo sapakda täze sözleri ses bilen gaýtalap, sözlemleri gysga böleklere bölüp ýat tutuň.',
  },
  {
    id: 'med-2',
    level: 'Elementary',
    topicId: 'top-elm-1',
    title: 'Daily Routines vs. Live Actions Illustration',
    videoUrl: '',
    imageUrl:
      'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
    visualNoteTm:
      'Her gün edilýän işleriň tertibini depderiňize ýazyň we "every day" hem-de "now" sözlerini deňeşdiriň.',
  },
];

const INITIAL_WORD_PAIRS: WordPair[] = [
  { id: 'wp-1', english: 'Teacher', turkmen: 'Mugallym' },
  { id: 'wp-2', english: 'Knowledge', turkmen: 'Bilim' },
  { id: 'wp-3', english: 'Lesson', turkmen: 'Sapak' },
  { id: 'wp-4', english: 'Question', turkmen: 'Sorag' },
];

const INITIAL_SENTENCE_TASKS: SentenceTask[] = [
  {
    id: 'st-1',
    level: 'Beginner',
    promptTm: 'Dogry iňlisçe sözlem düzüň: "Men iňlis dilini öwrenýärin."',
    words: ['learning', 'English.', 'am', 'I'],
    answer: 'I am learning English.',
  },
  {
    id: 'st-2',
    level: 'Elementary',
    promptTm: 'Sözlemi tertipleşdiriň: "Ol her gün ir bilen okaýar."',
    words: ['reads', 'every', 'morning.', 'She', 'book', 'a'],
    answer: 'She reads a book every morning.',
  },
];

const INITIAL_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'qz-1',
    level: 'Beginner',
    question: 'Choose the correct form: "They ___ happy in class."',
    options: ['am', 'is', 'are', 'be'],
    correctIndex: 2,
    explanationTm: '"They" çalyşmasy bilen köplükde "are" ulanylýar.',
  },
  {
    id: 'qz-2',
    level: 'Elementary',
    question: 'Which sentence describes a daily habit?',
    options: [
      'I study vocabulary every night.',
      'I studying vocabulary now.',
      'She are reading a book.',
      'We is going home.',
    ],
    correctIndex: 0,
    explanationTm: 'Hemişelik endik üçin "I study vocabulary every night." dogrydyr.',
  },
];

const INITIAL_HOMEWORKS: HomeworkItem[] = [
  {
    id: 'hw-1',
    level: 'Beginner',
    title: 'Write 4 Sentences Using "Am / Is / Are"',
    promptTm: 'Özüňiz, dostuňyz we synp otagyňyz barada 4 sany gysga iňlisçe sözlem ýazyň.',
    dueDate: '2026-12-10',
  },
  {
    id: 'hw-2',
    level: 'Elementary',
    title: 'My Weekly Study Routine',
    promptTm: 'Hepdäniň dowamynda haçan iňlis dili okaýandygyňyzy 3–4 sözlemde beýan ediň.',
    dueDate: '2026-12-12',
  },
];

const INITIAL_SUBMISSIONS: HomeworkSubmission[] = [
  {
    homeworkId: 'hw-1',
    studentName: 'Merjen Annayeva',
    answerText: 'I am a student. My teacher is Ejegul. We are happy. The book is on the desk.',
    submittedAt: '2026-12-06',
    grade: '95 / 100',
    teacherComment: 'Gowy iş! Sözlemleriň gurluşy dogry.',
  },
];

const INITIAL_STUDENTS: StudentProfile[] = [
  {
    id: 'stu-1',
    name: 'Merjen Annayeva',
    level: 'Beginner',
    completedTopics: ['top-beg-1'],
    gamePoints: 140,
    gameAttempts: 3,
    assignedTestTitle: 'Beginner Grammar & To-Be Check',
    assignedTestQuestions: [
      {
        id: 't-1',
        question: 'Complete: "My name ___ Merjen."',
        options: ['am', 'is', 'are'],
        correctIndex: 1,
        explanationTm: '"My name" ýeke san bolany üçin "is" dogry.',
      },
      {
        id: 't-2',
        question: 'Choose the right greeting for morning:',
        options: ['Good morning!', 'Good night!', 'Goodbye!'],
        correctIndex: 0,
        explanationTm: 'Irden "Good morning!" diýilýär.',
      },
    ],
    lastTestScore: {
      correct: 2,
      total: 2,
      percent: 100,
      mistakes: [],
    },
  },
  {
    id: 'stu-2',
    name: 'Batyr Geldiyev',
    level: 'Elementary',
    completedTopics: ['top-beg-1', 'top-elm-1'],
    gamePoints: 195,
    gameAttempts: 4,
    assignedTestTitle: 'Elementary Tense & Routine Test',
    assignedTestQuestions: [
      {
        id: 't-3',
        question: 'Select the correct verb: "He ___ English every day."',
        options: ['study', 'studies', 'studying'],
        correctIndex: 1,
        explanationTm: '3-nji ýeke sanda (He) işlige -es goşulýar: studies.',
      },
      {
        id: 't-4',
        question: 'Which word means "Tertip / Meýilnama"?',
        options: ['Schedule', 'Notebook', 'Greeting'],
        correctIndex: 0,
        explanationTm: '"Schedule" — tertip ýa-da meýilnama diýmekdir.',
      },
    ],
    lastTestScore: {
      correct: 1,
      total: 2,
      percent: 50,
      mistakes: [
        {
          question: 'Select the correct verb: "He ___ English every day."',
          chosen: 'study',
          rightAnswer: 'studies',
          explanationTm: '3-nji ýeke sanda (He) işlige -es goşulýar: studies.',
        },
      ],
    },
  },
  {
    id: 'stu-3',
    name: 'Aysoltan Myradowa',
    level: 'Intermediate',
    completedTopics: ['top-int-1'],
    gamePoints: 220,
    gameAttempts: 5,
    assignedTestTitle: 'Intermediate Experience Review',
    assignedTestQuestions: [
      {
        id: 't-5',
        question: 'Choose the correct form: "Have you ___ been there?"',
        options: ['ever', 'yesterday', 'ago'],
        correctIndex: 0,
        explanationTm: 'Sorag sözleminde geçmiş tejribäni soramak üçin "ever" ulanylýar.',
      },
    ],
  },
];

// ============================================================================
// 3. Helper Functions (SpeechSynthesis & Embed Detection)
// ============================================================================

function speakEnglishWord(text: string): void {
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.92;
      window.speechSynthesis.speak(utterance);
    }
  } catch {
    // Graceful fallback if speech synthesis is unavailable in browser
  }
}

function isYouTubeUrl(url: string): boolean {
  return /youtube\.com|youtu\.be/i.test(url);
}

function toYouTubeEmbedUrl(url: string): string {
  const watchMatch = url.match(/[?&]v=([^&]+)/);
  if (watchMatch?.[1]) return `https://www.youtube.com/embed/${watchMatch[1]}`;
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch?.[1]) return `https://www.youtube.com/embed/${shortMatch[1]}`;
  return url;
}

// ============================================================================
// 4. Main Application Component
// ============================================================================

export function App() {
  // Load persisted state from localStorage safely
  const loadInitialState = (): PersistedAppState => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
        return {
          topics: parsed.topics?.length ? parsed.topics : INITIAL_TOPICS,
          mediaLessons: parsed.mediaLessons?.length ? parsed.mediaLessons : INITIAL_MEDIA,
          wordPairs: parsed.wordPairs?.length ? parsed.wordPairs : INITIAL_WORD_PAIRS,
          sentenceTasks: parsed.sentenceTasks?.length ? parsed.sentenceTasks : INITIAL_SENTENCE_TASKS,
          quizQuestions: parsed.quizQuestions?.length ? parsed.quizQuestions : INITIAL_QUIZ_QUESTIONS,
          homeworks: parsed.homeworks?.length ? parsed.homeworks : INITIAL_HOMEWORKS,
          submissions: parsed.submissions?.length ? parsed.submissions : INITIAL_SUBMISSIONS,
          students: parsed.students?.length ? parsed.students : INITIAL_STUDENTS,
        };
      }
    } catch {
      // Fallback to clean initial data
    }
    return {
      topics: INITIAL_TOPICS,
      mediaLessons: INITIAL_MEDIA,
      wordPairs: INITIAL_WORD_PAIRS,
      sentenceTasks: INITIAL_SENTENCE_TASKS,
      quizQuestions: INITIAL_QUIZ_QUESTIONS,
      homeworks: INITIAL_HOMEWORKS,
      submissions: INITIAL_SUBMISSIONS,
      students: INITIAL_STUDENTS,
    };
  };

  const initial = useMemo(() => loadInitialState(), []);

  // Top-level navigation & level state
  const [portalMode, setPortalMode] = useState<PortalMode>('student');
  const [studentTab, setStudentTab] = useState<StudentSubTab>('grammar');
  const [teacherTab, setTeacherTab] = useState<TeacherSubTab>('topics');
  const [selectedLevel, setSelectedLevel] = useState<EnglishLevel>('Beginner');

  // Curriculum & learning data state
  const [topics, setTopics] = useState<GrammarTopic[]>(initial.topics);
  const [mediaLessons, setMediaLessons] = useState<MediaLesson[]>(initial.mediaLessons);
  const [wordPairs, setWordPairs] = useState<WordPair[]>(initial.wordPairs);
  const [sentenceTasks, setSentenceTasks] = useState<SentenceTask[]>(initial.sentenceTasks);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>(initial.quizQuestions);
  const [homeworks, setHomeworks] = useState<HomeworkItem[]>(initial.homeworks);
  const [submissions, setSubmissions] = useState<HomeworkSubmission[]>(initial.submissions);
  const [students, setStudents] = useState<StudentProfile[]>(initial.students);

  // Active student selection for personal room & individual tests
  const [activeStudentId, setActiveStudentId] = useState<string>(initial.students[0]?.id || 'stu-1');

  // Status feedback banner (never uses alert/confirm)
  const [banner, setBanner] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null);
  const pushBanner = (type: 'ok' | 'warn', text: string) => {
    setBanner({ type, text });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 3200);
  };

  // Persist changes to localStorage automatically
  useEffect(() => {
    try {
      const payload: PersistedAppState = {
        topics,
        mediaLessons,
        wordPairs,
        sentenceTasks,
        quizQuestions,
        homeworks,
        submissions,
        students,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [topics, mediaLessons, wordPairs, sentenceTasks, quizQuestions, homeworks, submissions, students]);

  // --------------------------------------------------------------------------
  // Student Interactive Game State (Word Match, Sentence Builder, Quiz)
  // --------------------------------------------------------------------------
  const [gameMode, setGameMode] = useState<GameMode>('match');
  const [selectedEngPairId, setSelectedEngPairId] = useState<string | null>(null);
  const [matchedPairIds, setMatchedPairIds] = useState<string[]>([]);
  const [matchMistakes, setMatchMistakes] = useState<number>(0);

  const [sentenceIdx, setSentenceIdx] = useState<number>(0);
  const [pickedWords, setPickedWords] = useState<string[]>([]);
  const [sentenceFeedback, setSentenceFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  const [quizIdx, setQuizIdx] = useState<number>(0);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState<{ right: number; wrong: number }>({ right: 0, wrong: 0 });

  // Homework submission form state
  const [hwAnswerDraft, setHwAnswerDraft] = useState<string>('');

  // Individual test taking state for active student
  const [testAnswers, setTestAnswers] = useState<Record<string, number>>({});

  // --------------------------------------------------------------------------
  // Teacher / Admin Form States
  // --------------------------------------------------------------------------
  const [newTopicTitle, setNewTopicTitle] = useState('');
  const [newTopicLevel, setNewTopicLevel] = useState<EnglishLevel>('Beginner');
  const [newRuleEn, setNewRuleEn] = useState('');
  const [newRuleTm, setNewRuleTm] = useState('');
  const [newWordEn, setNewWordEn] = useState('');
  const [newWordTm, setNewWordTm] = useState('');

  const [newMediaTitle, setNewMediaTitle] = useState('');
  const [newMediaLevel, setNewMediaLevel] = useState<EnglishLevel>('Beginner');
  const [newMediaVideoUrl, setNewMediaVideoUrl] = useState('');
  const [newMediaImageUrl, setNewMediaImageUrl] = useState(
    'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80'
  );
  const [newMediaNoteTm, setNewMediaNoteTm] = useState('');

  const [newHwTitle, setNewHwTitle] = useState('');
  const [newHwLevel, setNewHwLevel] = useState<EnglishLevel>('Beginner');
  const [newHwPromptTm, setNewHwPromptTm] = useState('');
  const [newHwDueDate, setNewHwDueDate] = useState('2026-12-15');

  const [newQuizQ, setNewQuizQ] = useState('');
  const [newQuizOpt0, setNewQuizOpt0] = useState('');
  const [newQuizOpt1, setNewQuizOpt1] = useState('');
  const [newQuizCorrect, setNewQuizCorrect] = useState<number>(0);
  const [newQuizExpTm, setNewQuizExpTm] = useState('');

  const [gradeDrafts, setGradeDrafts] = useState<Record<string, { grade: string; comment: string }>>(
    {}
  );

  // Teacher individual test builder state
  const [targetStudentId, setTargetStudentId] = useState<string>(initial.students[0]?.id || 'stu-1');
  const [customTestTitle, setCustomTestTitle] = useState<string>('Custom Grammar & Vocabulary Test');
  const [customQText, setCustomQText] = useState<string>('');
  const [customQOptA, setCustomQOptA] = useState<string>('');
  const [customQOptB, setCustomQOptB] = useState<string>('');
  const [customQCorrect, setCustomQCorrect] = useState<number>(0);
  const [customQExpTm, setCustomQExpTm] = useState<string>('');

  // Derived collections
  const activeStudent = useMemo(
    () => students.find((s) => s.id === activeStudentId) || students[0],
    [students, activeStudentId]
  );

  const levelTopics = useMemo(
    () =>
      topics
        .filter((t) => t.level === selectedLevel)
        .sort((a, b) => a.order - b.order),
    [topics, selectedLevel]
  );

  const levelMedia = useMemo(
    () => mediaLessons.filter((m) => m.level === selectedLevel),
    [mediaLessons, selectedLevel]
  );

  const levelHomeworks = useMemo(
    () => homeworks.filter((h) => h.level === selectedLevel),
    [homeworks, selectedLevel]
  );

  const currentSentence = sentenceTasks[sentenceIdx % Math.max(1, sentenceTasks.length)];
  const currentQuiz = quizQuestions[quizIdx % Math.max(1, quizQuestions.length)];

  // Award points to active student
  const awardStudentPoints = (points: number) => {
    setStudents((prev) =>
      prev.map((st) =>
        st.id === activeStudent?.id
          ? {
              ...st,
              gamePoints: st.gamePoints + points,
              gameAttempts: st.gameAttempts + 1,
            }
          : st
      )
    );
  };

  // Toggle completed topic for active student
  const handleToggleCompleteTopic = (topicId: string) => {
    if (!activeStudent) return;
    const exists = activeStudent.completedTopics.includes(topicId);
    setStudents((prev) =>
      prev.map((st) => {
        if (st.id !== activeStudent.id) return st;
        return {
          ...st,
          completedTopics: exists
            ? st.completedTopics.filter((id) => id !== topicId)
            : [...st.completedTopics, topicId],
          gamePoints: exists ? Math.max(0, st.gamePoints - 15) : st.gamePoints + 15,
        };
      })
    );
    pushBanner(
      'ok',
      exists ? 'Sapak tamamlananlardan aýryldy.' : 'Sapak tamamlandy! +15 bal goşuldy.'
    );
  };

  // Word Match handlers
  const handleSelectEnglishWord = (id: string) => {
    if (matchedPairIds.includes(id)) return;
    setSelectedEngPairId(id);
  };

  const handleSelectTurkmenMeaning = (id: string) => {
    if (!selectedEngPairId || matchedPairIds.includes(id)) return;
    if (selectedEngPairId === id) {
      const nextMatched = [...matchedPairIds, id];
      setMatchedPairIds(nextMatched);
      setSelectedEngPairId(null);
      if (nextMatched.length === wordPairs.length) {
        awardStudentPoints(40);
        pushBanner('ok', 'Ähli sözler dogry gabatlaşdyryldy! +40 bal.');
      }
    } else {
      setMatchMistakes((m) => m + 1);
      setSelectedEngPairId(null);
      pushBanner('warn', 'Ýalňyş gabat gelme — täzeden synanyşyň.');
    }
  };

  const resetWordMatch = () => {
    setSelectedEngPairId(null);
    setMatchedPairIds([]);
    setMatchMistakes(0);
  };

  // Sentence Builder handlers
  const handleCheckSentence = () => {
    if (!currentSentence) return;
    const built = pickedWords.join(' ').trim();
    if (built.toLowerCase() === currentSentence.answer.toLowerCase()) {
      setSentenceFeedback({
        ok: true,
        msg: `Dogry! "${currentSentence.answer}" (+25 bal)`,
      });
      awardStudentPoints(25);
    } else {
      setSentenceFeedback({
        ok: false,
        msg: `Dogry jogap: "${currentSentence.answer}"`,
      });
    }
  };

  // Quiz handlers
  const handlePickQuizOption = (idx: number) => {
    if (selectedQuizOption !== null || !currentQuiz) return;
    setSelectedQuizOption(idx);
    if (idx === currentQuiz.correctIndex) {
      setQuizScore((s) => ({ ...s, right: s.right + 1 }));
      awardStudentPoints(20);
    } else {
      setQuizScore((s) => ({ ...s, wrong: s.wrong + 1 }));
    }
  };

  // Homework submission handler
  const handleSubmitHomework = (hw: HomeworkItem) => {
    if (!activeStudent) return;
    const cleanText = hwAnswerDraft.trim();
    if (!cleanText) {
      pushBanner('warn', 'Öý işiniň jogabyny ýazyň.');
      return;
    }
    const record: HomeworkSubmission = {
      homeworkId: hw.id,
      studentName: activeStudent.name,
      answerText: cleanText,
      submittedAt: new Date().toISOString().slice(0, 10),
    };
    setSubmissions((prev) => [
      record,
      ...prev.filter((s) => !(s.homeworkId === hw.id && s.studentName === activeStudent.name)),
    ]);
    setHwAnswerDraft('');
    pushBanner('ok', `"${hw.title}" boýunça öý işi iberildi!`);
  };

  // Individual Student Test automatic grading & mistake analysis
  const handleSubmitIndividualTest = () => {
    if (!activeStudent) return;
    const qs = activeStudent.assignedTestQuestions;
    if (!qs.length) return;

    let correct = 0;
    const mistakes: {
      question: string;
      chosen: string;
      rightAnswer: string;
      explanationTm: string;
    }[] = [];

    qs.forEach((q) => {
      const picked = testAnswers[q.id];
      const chosenLabel = picked !== undefined ? q.options[picked] : 'Jogap berilmedik';
      const rightLabel = q.options[q.correctIndex] || '';
      if (picked === q.correctIndex) {
        correct += 1;
      } else {
        mistakes.push({
          question: q.question,
          chosen: chosenLabel,
          rightAnswer: rightLabel,
          explanationTm: q.explanationTm,
        });
      }
    });

    const percent = Math.round((correct / qs.length) * 100);
    setStudents((prev) =>
      prev.map((st) =>
        st.id === activeStudent.id
          ? {
              ...st,
              gamePoints: st.gamePoints + correct * 15,
              lastTestScore: { correct, total: qs.length, percent, mistakes },
            }
          : st
      )
    );
    pushBanner('ok', `Test tamamlandy: ${correct}/${qs.length} (${percent}%).`);
  };

  // Teacher: Add Grammar & Vocabulary Topic
  const handleAddTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTopicTitle.trim() || !newRuleTm.trim()) {
      pushBanner('warn', 'Tema adyny we türkmençe grammatika düşündirişini ýazyň.');
      return;
    }
    const created: GrammarTopic = {
      id: `top-${Date.now()}`,
      level: newTopicLevel,
      order: topics.length + 1,
      title: newTopicTitle.trim(),
      grammarRuleEn: newRuleEn.trim() || newTopicTitle.trim(),
      grammarRuleTm: newRuleTm.trim(),
      examples: [newRuleEn.trim() || `${newTopicTitle.trim()} — example sentence.`],
      vocabulary: newWordEn.trim()
        ? [
            {
              id: `voc-${Date.now()}`,
              word: newWordEn.trim(),
              phonetic: '/ˈwɜːd/',
              turkmen: newWordTm.trim() || 'Täze söz',
              example: `We use "${newWordEn.trim()}" in class.`,
            },
          ]
        : [],
    };
    setTopics((prev) => [...prev, created]);
    setNewTopicTitle('');
    setNewRuleEn('');
    setNewRuleTm('');
    setNewWordEn('');
    setNewWordTm('');
    setSelectedLevel(newTopicLevel);
    pushBanner('ok', `"${created.title}" temasy okuwça sahypasyna goşuldy!`);
  };

  // Teacher: Move Topic Order Up / Down
  const handleMoveTopic = (topicId: string, direction: -1 | 1) => {
    const sorted = [...topics].sort((a, b) => a.order - b.order);
    const idx = sorted.findIndex((t) => t.id === topicId);
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= sorted.length) return;
    const tempOrder = sorted[idx].order;
    sorted[idx] = { ...sorted[idx], order: sorted[swapIdx].order };
    sorted[swapIdx] = { ...sorted[swapIdx], order: tempOrder };
    setTopics(sorted);
  };

  // Teacher: Upload / Attach Image & Video Lesson
  const handleAddMediaLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaTitle.trim()) {
      pushBanner('warn', 'Wideo/suratly sapagyň adyny ýazyň.');
      return;
    }
    const created: MediaLesson = {
      id: `med-${Date.now()}`,
      level: newMediaLevel,
      topicId: topics[0]?.id || 'top-beg-1',
      title: newMediaTitle.trim(),
      videoUrl: newMediaVideoUrl.trim(),
      imageUrl:
        newMediaImageUrl.trim() ||
        'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=900&q=80',
      visualNoteTm:
        newMediaNoteTm.trim() || 'Mugallym tarapyndan ýüklenen suratly we wideo material.',
    };
    setMediaLessons((prev) => [created, ...prev]);
    setNewMediaTitle('');
    setNewMediaVideoUrl('');
    setNewMediaNoteTm('');
    setSelectedLevel(newMediaLevel);
    pushBanner('ok', 'Media sapak okuwçy bölümine goşuldy!');
  };

  // Teacher: Handle local file upload preview (Data URL for image/video)
  const handleLocalMediaFile = (e: React.ChangeEvent<HTMLInputElement>, kind: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        if (kind === 'image') setNewMediaImageUrl(reader.result);
        else setNewMediaVideoUrl(reader.result);
        pushBanner('ok', `${file.name} faýly saýlandy.`);
      }
    };
    reader.readAsDataURL(file);
  };

  // Teacher: Create Homework
  const handleCreateHomework = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHwTitle.trim() || !newHwPromptTm.trim()) {
      pushBanner('warn', 'Öý işiniň adyny we tabşyrygyny ýazyň.');
      return;
    }
    const created: HomeworkItem = {
      id: `hw-${Date.now()}`,
      level: newHwLevel,
      title: newHwTitle.trim(),
      promptTm: newHwPromptTm.trim(),
      dueDate: newHwDueDate || '2026-12-20',
    };
    setHomeworks((prev) => [created, ...prev]);
    setNewHwTitle('');
    setNewHwPromptTm('');
    pushBanner('ok', 'Täze öý işi okuwçylar üçin döredildi!');
  };

  // Teacher: Create Custom Quiz Question
  const handleCreateQuizQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQuizQ.trim() || !newQuizOpt0.trim() || !newQuizOpt1.trim()) {
      pushBanner('warn', 'Wiktorina soragyny we azyndan 2 jogap wariantyny ýazyň.');
      return;
    }
    const created: QuizQuestion = {
      id: `qz-${Date.now()}`,
      level: newHwLevel,
      question: newQuizQ.trim(),
      options: [newQuizOpt0.trim(), newQuizOpt1.trim()],
      correctIndex: newQuizCorrect === 1 ? 1 : 0,
      explanationTm: newQuizExpTm.trim() || 'Dogry jogap saýlandy.',
    };
    setQuizQuestions((prev) => [created, ...prev]);
    setNewQuizQ('');
    setNewQuizOpt0('');
    setNewQuizOpt1('');
    setNewQuizExpTm('');
    pushBanner('ok', 'Täze wiktorina soragy oýun bölümine goşuldy!');
  };

  // Teacher: Save Grade & Comment for Homework Submission
  const handleSaveGrade = (sub: HomeworkSubmission) => {
    const key = `${sub.homeworkId}__${sub.studentName}`;
    const draft = gradeDrafts[key] || { grade: sub.grade || '100 / 100', comment: sub.teacherComment || '' };
    setSubmissions((prev) =>
      prev.map((item) =>
        item.homeworkId === sub.homeworkId && item.studentName === sub.studentName
          ? { ...item, grade: draft.grade, teacherComment: draft.comment }
          : item
      )
    );
    pushBanner('ok', `${sub.studentName} üçin baha we bellik ýatda saklandy.`);
  };

  // Teacher: Add Custom Question to Individual Student Test
  const handleAssignCustomTestQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQText.trim() || !customQOptA.trim() || !customQOptB.trim()) {
      pushBanner('warn', 'Aýratyn test soragyny we wariantlaryny dolduryň.');
      return;
    }
    const newQ: CustomTestQuestion = {
      id: `ctq-${Date.now()}`,
      question: customQText.trim(),
      options: [customQOptA.trim(), customQOptB.trim()],
      correctIndex: customQCorrect === 1 ? 1 : 0,
      explanationTm: customQExpTm.trim() || 'Mugallym tarapyndan bellenen sorag.',
    };

    setStudents((prev) =>
      prev.map((st) =>
        st.id === targetStudentId
          ? {
              ...st,
              assignedTestTitle: customTestTitle.trim() || st.assignedTestTitle,
              assignedTestQuestions: [...st.assignedTestQuestions, newQ],
            }
          : st
      )
    );
    setCustomQText('');
    setCustomQOptA('');
    setCustomQOptB('');
    setCustomQExpTm('');
    pushBanner('ok', 'Aýratyn test soragy saýlanan okuwça bellenildi!');
  };

  // Reset demo data to initial seed state
  const handleResetDemoData = () => {
    window.localStorage.removeItem(STORAGE_KEY);
    setTopics(INITIAL_TOPICS);
    setMediaLessons(INITIAL_MEDIA);
    setWordPairs(INITIAL_WORD_PAIRS);
    setSentenceTasks(INITIAL_SENTENCE_TASKS);
    setQuizQuestions(INITIAL_QUIZ_QUESTIONS);
    setHomeworks(INITIAL_HOMEWORKS);
    setSubmissions(INITIAL_SUBMISSIONS);
    setStudents(INITIAL_STUDENTS);
    resetWordMatch();
    setQuizScore({ right: 0, wrong: 0 });
    pushBanner('ok', 'Başlangyç okuw maglumatlary dikeldildi.');
  };

  return (
    <div className="min-h-screen bg-[#06080E] text-white flex flex-col selection:bg-amber-400 selection:text-black">
      {/* Dark/Black aesthetic with Blue, Green, White, and Gold/Yellow highlights */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-20 -left-20 h-72 w-72 rounded-full bg-blue-600/15 blur-3xl" />
        <div className="absolute top-1/3 -right-20 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-amber-400/10 blur-3xl" />
      </div>

      {/* ==================================================================== */}
      {/* Top Header with Ejegul Teachers & Prominent "Alpy" Brand Badge        */}
      {/* ==================================================================== */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070A12]/90 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl px-3.5 py-3 sm:px-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 via-emerald-400 to-amber-300 p-[1.5px]">
                  <div className="flex h-full w-full items-center justify-center rounded-[14px] bg-[#090D18]">
                    <GraduationCap className="h-6 w-6 text-amber-300" />
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white truncate">
                      Ejegul Teachers
                    </h1>
                    <span
                      className="inline-flex items-center gap-1 rounded-full border border-amber-300/60 bg-gradient-to-r from-amber-400/25 via-yellow-300/20 to-emerald-400/20 px-2.5 py-0.5 text-xs font-extrabold text-amber-300 shadow-sm shadow-amber-400/15"
                    >
                      <Sparkles className="h-3 w-3 text-amber-300" />
                      Alpy
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-slate-300 truncate">
                    Iňlis Dili Okuw Programmasi we Mugallym Paneli
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleResetDemoData}
                title="Reset sample data"
                className="inline-flex sm:hidden items-center justify-center rounded-xl border border-white/10 bg-white/5 p-2.5 text-slate-300 hover:text-amber-300 min-h-[42px] min-w-[42px]"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Portal Mode Switcher: Okuwçy (Student) vs Mugallym (Teacher/Admin) */}
            <div className="flex items-center gap-2">
              <div
                role="tablist"
                aria-label="Portal Mode"
                className="grid grid-cols-2 w-full sm:w-auto rounded-2xl border border-white/10 bg-[#101626] p-1"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={portalMode === 'student'}
                  onClick={() => setPortalMode('student')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition min-h-[44px] ${
                    portalMode === 'student'
                      ? 'bg-gradient-to-r from-blue-600 to-sky-500 text-white shadow-md shadow-blue-600/30'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <BookOpen className="h-4 w-4" />
                  <span>Okuwçy (Student)</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={portalMode === 'teacher'}
                  onClick={() => setPortalMode('teacher')}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-bold transition min-h-[44px] ${
                    portalMode === 'teacher'
                      ? 'bg-gradient-to-r from-emerald-500 to-green-600 text-slate-950 shadow-md shadow-emerald-500/30'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span>Mugallym (Admin)</span>
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetDemoData}
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:border-amber-300/40 hover:text-amber-300 min-h-[44px]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Feedback Banner */}
      {banner && (
        <div className="mx-auto w-full max-w-6xl px-3.5 pt-3 sm:px-6">
          <div
            role="status"
            className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-xs sm:text-sm font-semibold ${
              banner.type === 'ok'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : 'border-amber-300/40 bg-amber-400/15 text-amber-200'
            }`}
          >
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-amber-300" />
              {banner.text}
            </span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-xs uppercase tracking-wider opacity-75 hover:opacity-100 px-2 py-1"
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* Main Content Area                                                    */}
      {/* ==================================================================== */}
      <main className="relative z-10 mx-auto w-full max-w-6xl flex-1 px-3.5 py-4 sm:px-6 sm:py-6 space-y-5">
        {/* Level Bar & Active Student Switcher */}
        <section className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="rounded-full border border-blue-400/35 bg-blue-500/15 px-2.5 py-0.5 text-[11px] font-bold text-blue-300">
                  Alpy • Ejegul Teachers
                </span>
                <span className="text-xs text-slate-400">
                  Dereje (Level): <strong className="text-amber-300">{selectedLevel}</strong>
                </span>
              </div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-white">
                {portalMode === 'student'
                  ? '1. Kurs Bölümleri — Okuwçy Interfeýsi'
                  : '2. Mugallym Paneli — Dolandyryş we Synag Otagy'}
              </h2>
            </div>

            {/* Active Student Selector (For Personal Room, Homework & Individual Test) */}
            <div className="flex items-center gap-2 bg-[#070B14] border border-white/10 rounded-2xl p-2">
              <Users className="h-4 w-4 text-emerald-400 shrink-0 ml-1" />
              <span className="text-xs text-slate-400 shrink-0">Okuwçy:</span>
              <select
                aria-label="Select Student"
                value={activeStudentId}
                onChange={(e) => {
                  setActiveStudentId(e.target.value);
                  setTestAnswers({});
                }}
                className="bg-transparent text-xs sm:text-sm font-bold text-white focus:outline-none pr-2 min-h-[36px]"
              >
                {students.map((st) => (
                  <option key={st.id} value={st.id} className="bg-[#0B101C] text-white">
                    {st.name} ({st.level}) — {st.gamePoints} pts
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4-Level Selector (Beginner, Elementary, Intermediate, Advanced) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {LEVELS.map((lvl) => {
              const active = selectedLevel === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setSelectedLevel(lvl)}
                  className={`rounded-2xl border px-3 py-2.5 text-xs sm:text-sm font-extrabold transition min-h-[44px] ${
                    active
                      ? 'border-amber-300 bg-gradient-to-r from-blue-600/40 via-emerald-600/35 to-amber-400/30 text-amber-200 shadow-md shadow-amber-400/10'
                      : 'border-white/10 bg-[#080C16] text-slate-300 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {lvl}
                </button>
              );
            })}
          </div>
        </section>

        {/* ================================================================== */}
        {/* STUDENT PORTAL (1.1 Grammar & Vocab, 1.2 Media, 1.3 Games, 1.4 HW)  */}
        {/* ================================================================== */}
        {portalMode === 'student' && (
          <div className="space-y-5">
            {/* Student Sub-Navigation Tabs */}
            <nav
              aria-label="Student Modules"
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              <button
                type="button"
                onClick={() => setStudentTab('grammar')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold transition min-h-[46px] ${
                  studentTab === 'grammar'
                    ? 'border-blue-400 bg-blue-600/25 text-sky-200'
                    : 'border-white/10 bg-[#0D1321] text-slate-300 hover:text-white'
                }`}
              >
                <BookOpen className="h-4 w-4 text-sky-400" />
                <span>1.1 Grammatika &amp; Sözlük</span>
              </button>

              <button
                type="button"
                onClick={() => setStudentTab('media')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold transition min-h-[46px] ${
                  studentTab === 'media'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/10 bg-[#0D1321] text-slate-300 hover:text-white'
                }`}
              >
                <Video className="h-4 w-4 text-emerald-400" />
                <span>1.2 Wideo &amp; Surat</span>
              </button>

              <button
                type="button"
                onClick={() => setStudentTab('games')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold transition min-h-[46px] ${
                  studentTab === 'games'
                    ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                    : 'border-white/10 bg-[#0D1321] text-slate-300 hover:text-white'
                }`}
              >
                <Gamepad2 className="h-4 w-4 text-amber-300" />
                <span>1.3 Interaktiw Oýunlar</span>
              </button>

              <button
                type="button"
                onClick={() => setStudentTab('homework')}
                className={`flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold transition min-h-[46px] ${
                  studentTab === 'homework'
                    ? 'border-white/40 bg-white/15 text-white'
                    : 'border-white/10 bg-[#0D1321] text-slate-300 hover:text-white'
                }`}
              >
                <ClipboardCheck className="h-4 w-4 text-amber-300" />
                <span>1.4 Öý Işi &amp; Şahsy Otag</span>
              </button>
            </nav>

            {/* 1.1 Grammar & Vocabulary Cards with SpeechSynthesis */}
            {studentTab === 'grammar' && (
              <section className="space-y-4">
                {levelTopics.length === 0 ? (
                  <div className="rounded-3xl border border-white/10 bg-[#0D1321] p-6 text-center text-sm text-slate-300">
                    {selectedLevel} derejesi üçin häzirlikçe tema ýok. Mugallym panelinden goşup bilersiňiz.
                  </div>
                ) : (
                  levelTopics.map((topic) => {
                    const isDone = activeStudent?.completedTopics.includes(topic.id);
                    return (
                      <article
                        key={topic.id}
                        className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-6 space-y-4"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3.5">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="rounded-full bg-blue-500/20 border border-blue-400/35 px-2.5 py-0.5 text-xs font-bold text-sky-300">
                                {topic.level}
                              </span>
                              <span className="text-xs text-amber-300 font-semibold">
                                Tertip #{topic.order}
                              </span>
                            </div>
                            <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-white">
                              {topic.title}
                            </h3>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleToggleCompleteTopic(topic.id)}
                            className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border px-4 py-2.5 text-xs sm:text-sm font-bold transition min-h-[44px] ${
                              isDone
                                ? 'border-emerald-400 bg-emerald-500/25 text-emerald-200'
                                : 'border-white/15 bg-white/5 text-slate-200 hover:border-amber-300/50'
                            }`}
                          >
                            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                            <span>{isDone ? 'Tamamlandy ✓' : 'Sapagy Tamamla'}</span>
                          </button>
                        </div>

                        {/* Grammar Explanation (English + Turkmen) */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <div className="rounded-2xl border border-blue-400/25 bg-[#080D18] p-4">
                            <div className="text-xs font-bold uppercase tracking-wider text-sky-400 mb-1">
                              Grammar Rule (English)
                            </div>
                            <p className="text-sm text-white leading-relaxed">{topic.grammarRuleEn}</p>
                          </div>
                          <div className="rounded-2xl border border-emerald-400/25 bg-[#080D18] p-4">
                            <div className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-1">
                              Türkmençe Düşündiriş
                            </div>
                            <p className="text-sm text-slate-200 leading-relaxed">{topic.grammarRuleTm}</p>
                          </div>
                        </div>

                        {/* Example Sentences */}
                        <div className="rounded-2xl border border-white/10 bg-[#090E1A] p-4 space-y-2">
                          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">
                            Mysallar (Examples)
                          </div>
                          <ul className="space-y-1.5">
                            {topic.examples.map((ex, i) => (
                              <li key={i} className="flex items-center justify-between gap-2 text-sm text-white">
                                <span>• {ex}</span>
                                <button
                                  type="button"
                                  onClick={() => speakEnglishWord(ex)}
                                  aria-label={`Listen to example ${i + 1}`}
                                  className="shrink-0 rounded-xl border border-white/10 bg-white/5 p-2 text-sky-300 hover:border-sky-400 min-h-[38px] min-w-[38px] flex items-center justify-center"
                                >
                                  <Volume2 className="h-4 w-4" />
                                </button>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* Interactive Vocabulary Cards with Audio Pronunciation */}
                        {topic.vocabulary.length > 0 && (
                          <div className="space-y-2.5">
                            <div className="text-xs font-bold uppercase tracking-wider text-slate-300">
                              Sesli Sözlük Kartlary (Audio Vocabulary)
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                              {topic.vocabulary.map((card) => (
                                <div
                                  key={card.id}
                                  className="rounded-2xl border border-white/10 bg-[#070B14] p-4 flex flex-col justify-between gap-3"
                                >
                                  <div>
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-base font-extrabold text-amber-300">
                                        {card.word}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => speakEnglishWord(card.word)}
                                        className="inline-flex items-center gap-1 rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-bold text-emerald-200 hover:bg-emerald-500/25 min-h-[38px]"
                                      >
                                        <Volume2 className="h-3.5 w-3.5" />
                                        <span>Audio</span>
                                      </button>
                                    </div>
                                    <div className="text-xs text-slate-400 mt-0.5">{card.phonetic}</div>
                                    <div className="mt-2 text-sm font-bold text-white">
                                      {card.turkmen}
                                    </div>
                                  </div>
                                  <p className="text-xs text-slate-300 border-t border-white/5 pt-2">
                                    "{card.example}"
                                  </p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </article>
                    );
                  })
                )}
              </section>
            )}

            {/* 1.2 Video & Illustrated Lessons */}
            {studentTab === 'media' && (
              <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {levelMedia.length === 0 ? (
                  <div className="md:col-span-2 rounded-3xl border border-white/10 bg-[#0D1321] p-6 text-center text-sm text-slate-300">
                    {selectedLevel} derejesi üçin wideo ýa-da suratly sapak ýok.
                  </div>
                ) : (
                  levelMedia.map((item) => (
                    <article
                      key={item.id}
                      className="rounded-3xl border border-white/10 bg-[#0D1321] overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {item.videoUrl ? (
                          isYouTubeUrl(item.videoUrl) ? (
                            <div className="aspect-video w-full bg-black">
                              <iframe
                                src={toYouTubeEmbedUrl(item.videoUrl)}
                                title={item.title}
                                className="h-full w-full"
                                allowFullScreen
                              />
                            </div>
                          ) : (
                            <video
                              controls
                              poster={item.imageUrl}
                              className="aspect-video w-full object-cover bg-black"
                              src={item.videoUrl}
                            />
                          )
                        ) : (
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="aspect-video w-full object-cover bg-black"
                          />
                        )}

                        <div className="p-4 sm:p-5 space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-xs font-bold text-emerald-300">
                              {item.level}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                              <Film className="h-3.5 w-3.5 text-amber-300" />
                              Wideo &amp; Surat
                            </span>
                          </div>
                          <h3 className="text-base sm:text-lg font-extrabold text-white">
                            {item.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                            {item.visualNoteTm}
                          </p>
                        </div>
                      </div>
                    </article>
                  ))
                )}
              </section>
            )}

            {/* 1.3 Interactive Games (Word Match, Sentence Builder, Quiz) */}
            {studentTab === 'games' && (
              <section className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
                      <Gamepad2 className="h-5 w-5 text-amber-300" />
                      <span>Interaktiw Oýunlar (Interactive Games)</span>
                    </h3>
                    <p className="text-xs text-slate-300 mt-0.5">
                      Okuwçy: <strong className="text-amber-300">{activeStudent?.name}</strong> • Jemi bal:{' '}
                      <strong className="text-emerald-300">{activeStudent?.gamePoints}</strong>
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#080C16] p-1">
                    <button
                      type="button"
                      onClick={() => setGameMode('match')}
                      className={`rounded-xl px-3 py-2 text-xs font-bold min-h-[40px] ${
                        gameMode === 'match'
                          ? 'bg-amber-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Söz tapmaca
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameMode('sentence')}
                      className={`rounded-xl px-3 py-2 text-xs font-bold min-h-[40px] ${
                        gameMode === 'sentence'
                          ? 'bg-emerald-400 text-slate-950'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Cümle düzmek
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameMode('quiz')}
                      className={`rounded-xl px-3 py-2 text-xs font-bold min-h-[40px] ${
                        gameMode === 'quiz'
                          ? 'bg-blue-500 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      Wiktorina
                    </button>
                  </div>
                </div>

                {/* Mode A: Word Match */}
                {gameMode === 'match' && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="text-slate-300">
                        Gabaplaşdyrylan: <strong className="text-emerald-300">{matchedPairIds.length}/{wordPairs.length}</strong> • Ýalňyş: <strong className="text-amber-300">{matchMistakes}</strong>
                      </span>
                      <button
                        type="button"
                        onClick={resetWordMatch}
                        className="rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white hover:border-amber-300 min-h-[38px]"
                      >
                        Täzeden başla
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="text-xs font-bold uppercase text-sky-400">English Words</div>
                        {wordPairs.map((pair) => {
                          const matched = matchedPairIds.includes(pair.id);
                          const selected = selectedEngPairId === pair.id;
                          return (
                            <button
                              key={pair.id}
                              type="button"
                              disabled={matched}
                              onClick={() => handleSelectEnglishWord(pair.id)}
                              className={`w-full rounded-2xl border px-4 py-3 text-left text-sm font-bold transition min-h-[46px] ${
                                matched
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 opacity-70'
                                  : selected
                                  ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                                  : 'border-white/10 bg-[#080C16] text-white hover:border-sky-400/50'
                              }`}
                            >
                              {pair.english} {matched && '✓'}
                            </button>
                          );
                        })}
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold uppercase text-emerald-400">Türkmençe Manysy</div>
                        {wordPairs.map((pair) => {
                          const matched = matchedPairIds.includes(pair.id);
                          return (
                            <button
                              key={pair.id}
                              type="button"
                              disabled={matched}
                              onClick={() => handleSelectTurkmenMeaning(pair.id)}
                              className={`w-full rounded-2xl border px-4 py-3 text-left text-sm font-bold transition min-h-[46px] ${
                                matched
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 opacity-70'
                                  : 'border-white/10 bg-[#080C16] text-white hover:border-emerald-400/50'
                              }`}
                            >
                              {pair.turkmen} {matched && '✓'}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Mode B: Sentence Builder */}
                {gameMode === 'sentence' && currentSentence && (
                  <div className="space-y-4">
                    <div className="rounded-2xl border border-white/10 bg-[#080C16] p-4">
                      <div className="text-xs font-bold text-amber-300 mb-1">
                        {currentSentence.level} • Cümle Düzmek
                      </div>
                      <p className="text-sm font-semibold text-white">{currentSentence.promptTm}</p>
                    </div>

                    <div className="min-h-[54px] rounded-2xl border border-dashed border-sky-400/40 bg-[#070B14] p-3 flex flex-wrap gap-2">
                      {pickedWords.length === 0 ? (
                        <span className="text-xs text-slate-400 self-center">
                          Aşakdaky sözlere basyp iňlisçe sözlemi düzüň...
                        </span>
                      ) : (
                        pickedWords.map((w, idx) => (
                          <button
                            key={`${w}-${idx}`}
                            type="button"
                            onClick={() =>
                              setPickedWords((prev) => prev.filter((_, i) => i !== idx))
                            }
                            className="rounded-xl border border-sky-400/40 bg-sky-500/20 px-3 py-1.5 text-sm font-bold text-sky-200 min-h-[40px]"
                          >
                            {w} ×
                          </button>
                        ))
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {currentSentence.words.map((w, idx) => (
                        <button
                          key={`${w}-${idx}`}
                          type="button"
                          onClick={() => setPickedWords((prev) => [...prev, w])}
                          className="rounded-xl border border-white/15 bg-[#101729] px-3.5 py-2 text-sm font-bold text-white hover:border-amber-300 min-h-[42px]"
                        >
                          {w}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCheckSentence}
                        className="rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 min-h-[44px]"
                      >
                        Jogaby Barla
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPickedWords([]);
                          setSentenceFeedback(null);
                        }}
                        className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-200 min-h-[44px]"
                      >
                        Arassala
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSentenceIdx((i) => i + 1);
                          setPickedWords([]);
                          setSentenceFeedback(null);
                        }}
                        className="rounded-2xl border border-amber-300/40 bg-amber-400/15 px-4 py-2.5 text-xs sm:text-sm font-bold text-amber-200 min-h-[44px]"
                      >
                        Indiki Sözlem →
                      </button>
                    </div>

                    {sentenceFeedback && (
                      <div
                        className={`rounded-2xl border px-4 py-3 text-sm font-semibold ${
                          sentenceFeedback.ok
                            ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                            : 'border-amber-300/40 bg-amber-400/15 text-amber-200'
                        }`}
                      >
                        {sentenceFeedback.msg}
                      </div>
                    )}
                  </div>
                )}

                {/* Mode C: Quiz (Wiktorina) */}
                {gameMode === 'quiz' && currentQuiz && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <span className="rounded-full bg-blue-500/20 border border-blue-400/35 px-3 py-1 font-bold text-sky-300">
                        {currentQuiz.level} Wiktorina
                      </span>
                      <span className="text-slate-300 font-semibold">
                        Dogry: <strong className="text-emerald-400">{quizScore.right}</strong> • Ýalňyş:{' '}
                        <strong className="text-amber-300">{quizScore.wrong}</strong>
                      </span>
                    </div>

                    <h4 className="text-base sm:text-lg font-extrabold text-white">
                      {currentQuiz.question}
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentQuiz.options.map((opt, idx) => {
                        const isChosen = selectedQuizOption === idx;
                        const isRight = idx === currentQuiz.correctIndex;
                        let style = 'border-white/10 bg-[#080C16] text-white hover:border-sky-400/50';
                        if (selectedQuizOption !== null) {
                          if (isRight) {
                            style = 'border-emerald-400 bg-emerald-500/20 text-emerald-200';
                          } else if (isChosen) {
                            style = 'border-rose-400 bg-rose-500/20 text-rose-200';
                          }
                        }
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={selectedQuizOption !== null}
                            onClick={() => handlePickQuizOption(idx)}
                            className={`rounded-2xl border px-4 py-3 text-left text-sm font-bold transition min-h-[46px] ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {selectedQuizOption !== null && (
                      <div className="rounded-2xl border border-white/10 bg-[#080C16] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="text-xs sm:text-sm text-slate-200">
                          <strong className="text-amber-300">Düşündiriş:</strong>{' '}
                          {currentQuiz.explanationTm}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedQuizOption(null);
                            setQuizIdx((i) => i + 1);
                          }}
                          className="shrink-0 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 min-h-[40px]"
                        >
                          Indiki Sorag →
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* 1.4 Homework, Personal Progress Room & Assigned Individual Test */}
            {studentTab === 'homework' && activeStudent && (
              <section className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {/* Left: Homework Submission & Teacher Grades */}
                <div className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-4">
                  <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                    <ClipboardCheck className="h-5 w-5 text-emerald-400" />
                    <span>Öý Işleri we Tabşyryklar</span>
                  </h3>

                  {(levelHomeworks.length ? levelHomeworks : homeworks).map((hw) => {
                    const existingSub = submissions.find(
                      (s) => s.homeworkId === hw.id && s.studentName === activeStudent.name
                    );
                    return (
                      <div
                        key={hw.id}
                        className="rounded-2xl border border-white/10 bg-[#080C16] p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-sky-400">{hw.level}</span>
                          <span className="text-xs text-slate-400">Möhleti: {hw.dueDate}</span>
                        </div>
                        <h4 className="text-sm sm:text-base font-bold text-white">{hw.title}</h4>
                        <p className="text-xs sm:text-sm text-slate-300">{hw.promptTm}</p>

                        <textarea
                          rows={2}
                          value={hwAnswerDraft}
                          onChange={(e) => setHwAnswerDraft(e.target.value)}
                          placeholder="Iňlisçe jogabyňyzy şu ýere ýazyň..."
                          className="w-full rounded-xl border border-white/15 bg-[#05080F] p-3 text-sm text-white placeholder-slate-500 focus:border-amber-300 focus:outline-none"
                        />

                        <button
                          type="button"
                          onClick={() => handleSubmitHomework(hw)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-sky-500 px-4 py-2.5 text-xs font-extrabold text-white min-h-[42px]"
                        >
                          <Send className="h-3.5 w-3.5" />
                          <span>Öý Işini Iber</span>
                        </button>

                        {existingSub && (
                          <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3 text-xs space-y-1">
                            <div className="font-bold text-emerald-300">
                              Tabşyrylan jogap ({existingSub.submittedAt}):
                            </div>
                            <p className="text-white">{existingSub.answerText}</p>
                            {existingSub.grade && (
                              <p className="text-amber-300 font-bold">
                                Mugallym bahasy: {existingSub.grade}{' '}
                                {existingSub.teacherComment ? `— "${existingSub.teacherComment}"` : ''}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Right: Student Personal Room & Assigned Individual Test */}
                <div className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-base sm:text-lg font-extrabold text-white">
                        Şahsy Otag — {activeStudent.name}
                      </h3>
                      <p className="text-xs text-slate-400">
                        Tamamlanan sapaklar: {activeStudent.completedTopics.length} • Bal:{' '}
                        <span className="text-amber-300 font-bold">{activeStudent.gamePoints}</span>
                      </p>
                    </div>
                    <Star className="h-5 w-5 text-amber-300" />
                  </div>

                  {/* Assigned Individual Test from Teacher */}
                  <div className="rounded-2xl border border-amber-300/30 bg-[#080C16] p-4 space-y-3">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
                      Aýratyn Test: {activeStudent.assignedTestTitle}
                    </div>

                    {activeStudent.assignedTestQuestions.map((q, qIdx) => (
                      <div key={q.id} className="space-y-1.5 border-t border-white/5 pt-2.5">
                        <p className="text-xs sm:text-sm font-bold text-white">
                          {qIdx + 1}. {q.question}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {q.options.map((opt, oIdx) => {
                            const picked = testAnswers[q.id] === oIdx;
                            return (
                              <button
                                key={oIdx}
                                type="button"
                                onClick={() =>
                                  setTestAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                                }
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold min-h-[38px] ${
                                  picked
                                    ? 'border-sky-400 bg-sky-500/25 text-sky-200'
                                    : 'border-white/10 bg-[#0D1321] text-slate-300'
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={handleSubmitIndividualTest}
                      className="w-full rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-300 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 min-h-[44px]"
                    >
                      Testi Tabşyr we Awtomatiki Bahala
                    </button>

                    {activeStudent.lastTestScore && (
                      <div className="rounded-2xl border border-white/10 bg-[#0C1220] p-3.5 space-y-2 text-xs">
                        <div className="flex items-center justify-between font-extrabold">
                          <span className="text-emerald-300">
                            Netije: {activeStudent.lastTestScore.correct}/
                            {activeStudent.lastTestScore.total} ({activeStudent.lastTestScore.percent}%)
                          </span>
                          <span className="text-amber-300">Awtomatiki barlandy</span>
                        </div>

                        {activeStudent.lastTestScore.mistakes.length > 0 && (
                          <div className="space-y-1.5 pt-1 border-t border-white/10">
                            <div className="font-bold text-amber-300 flex items-center gap-1">
                              <AlertTriangle className="h-3.5 w-3.5" />
                              <span>Ýalňyş seljermesi:</span>
                            </div>
                            {activeStudent.lastTestScore.mistakes.map((m, i) => (
                              <div key={i} className="text-slate-300">
                                • {m.question} — Siziňki: <span className="text-rose-300">{m.chosen}</span>, Dogry:{' '}
                                <span className="text-emerald-300">{m.rightAnswer}</span> ({m.explanationTm})
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </section>
            )}
          </div>
        )}

        {/* ================================================================== */}
        {/* TEACHER / ADMIN PANEL (2.1 Topics, 2.2 Media, 2.3 Builders, 2.4 Tests)*/}
        {/* ================================================================== */}
        {portalMode === 'teacher' && (
          <div className="space-y-5">
            <nav aria-label="Teacher Modules" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setTeacherTab('topics')}
                className={`rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold min-h-[46px] ${
                  teacherTab === 'topics'
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : 'border-white/10 bg-[#0D1321] text-slate-300'
                }`}
              >
                2.1 Tema &amp; Material
              </button>
              <button
                type="button"
                onClick={() => setTeacherTab('media')}
                className={`rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold min-h-[46px] ${
                  teacherTab === 'media'
                    ? 'border-sky-400 bg-sky-500/20 text-sky-200'
                    : 'border-white/10 bg-[#0D1321] text-slate-300'
                }`}
              >
                2.2 Surat &amp; Wideo
              </button>
              <button
                type="button"
                onClick={() => setTeacherTab('builders')}
                className={`rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold min-h-[46px] ${
                  teacherTab === 'builders'
                    ? 'border-amber-300 bg-amber-400/20 text-amber-200'
                    : 'border-white/10 bg-[#0D1321] text-slate-300'
                }`}
              >
                2.3 Öý Işi &amp; Oýun
              </button>
              <button
                type="button"
                onClick={() => setTeacherTab('tests')}
                className={`rounded-2xl border px-3 py-3 text-xs sm:text-sm font-bold min-h-[46px] ${
                  teacherTab === 'tests'
                    ? 'border-white/40 bg-white/15 text-white'
                    : 'border-white/10 bg-[#0D1321] text-slate-300'
                }`}
              >
                2.4 Aýratyn Test &amp; Bal
              </button>
            </nav>

            {/* 2.1 Add Topic, Grammar, Vocabulary & Course Ordering */}
            {teacherTab === 'topics' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <form
                  onSubmit={handleAddTopic}
                  className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-3.5"
                >
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    Täze Tema we Material Goşmak
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newTopicTitle}
                      onChange={(e) => setNewTopicTitle(e.target.value)}
                      placeholder="Temanyň ady (e.g. Past Simple)"
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <select
                      value={newTopicLevel}
                      onChange={(e) => setNewTopicLevel(e.target.value as EnglishLevel)}
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    >
                      {LEVELS.map((l) => (
                        <option key={l} value={l} className="bg-[#080C16]">
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={newRuleEn}
                    onChange={(e) => setNewRuleEn(e.target.value)}
                    placeholder="English grammar explanation / example"
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                  <textarea
                    rows={2}
                    value={newRuleTm}
                    onChange={(e) => setNewRuleTm(e.target.value)}
                    placeholder="Türkmençe düşündiriş..."
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] p-3 text-sm text-white"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newWordEn}
                      onChange={(e) => setNewWordEn(e.target.value)}
                      placeholder="Sözlük sözi (EN)"
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <input
                      type="text"
                      value={newWordTm}
                      onChange={(e) => setNewWordTm(e.target.value)}
                      placeholder="Manysy (TM)"
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3 py-2.5 text-sm text-white min-h-[44px]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 py-3 text-sm font-extrabold text-slate-950 min-h-[46px]"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Temany Goş</span>
                  </button>
                </form>

                <div className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    Kurs Tertibi (Course Ordering)
                  </h3>
                  {[...topics]
                    .sort((a, b) => a.order - b.order)
                    .map((t, idx, arr) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between gap-2 rounded-2xl border border-white/10 bg-[#080C16] px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <div className="text-xs text-amber-300 font-bold">
                            #{t.order} • {t.level}
                          </div>
                          <div className="text-sm font-bold text-white truncate">{t.title}</div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveTopic(t.id, -1)}
                            className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35 min-h-[36px]"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === arr.length - 1}
                            onClick={() => handleMoveTopic(t.id, 1)}
                            className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1.5 text-xs font-bold disabled:opacity-35 min-h-[36px]"
                          >
                            ↓
                          </button>
                          <button
                            type="button"
                            onClick={() => setTopics((prev) => prev.filter((x) => x.id !== t.id))}
                            className="rounded-lg border border-rose-400/30 bg-rose-500/15 p-2 text-rose-300 min-h-[36px]"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* 2.2 Upload Images & Videos to Media Gallery */}
            {teacherTab === 'media' && (
              <form
                onSubmit={handleAddMediaLesson}
                className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-6 space-y-4"
              >
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <ImageIcon className="h-5 w-5 text-sky-400" />
                  <span>Surat we Wideo Ýüklemek (Media Gallery)</span>
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    value={newMediaTitle}
                    onChange={(e) => setNewMediaTitle(e.target.value)}
                    placeholder="Sapagyň ady"
                    className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                  <select
                    value={newMediaLevel}
                    onChange={(e) => setNewMediaLevel(e.target.value as EnglishLevel)}
                    className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  >
                    {LEVELS.map((l) => (
                      <option key={l} value={l} className="bg-[#080C16]">
                        {l}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newMediaVideoUrl}
                    onChange={(e) => setNewMediaVideoUrl(e.target.value)}
                    placeholder="Wideo URL (YouTube ýa-da .mp4)"
                    className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                  <input
                    type="text"
                    value={newMediaImageUrl}
                    onChange={(e) => setNewMediaImageUrl(e.target.value)}
                    placeholder="Surat URL"
                    className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                  <label className="rounded-xl border border-dashed border-white/20 bg-[#070B14] p-3 cursor-pointer">
                    Surat faýlyny saýla:
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleLocalMediaFile(e, 'image')}
                      className="mt-1 block w-full text-xs"
                    />
                  </label>
                  <label className="rounded-xl border border-dashed border-white/20 bg-[#070B14] p-3 cursor-pointer">
                    Wideo faýlyny saýla:
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => handleLocalMediaFile(e, 'video')}
                      className="mt-1 block w-full text-xs"
                    />
                  </label>
                </div>

                <textarea
                  rows={2}
                  value={newMediaNoteTm}
                  onChange={(e) => setNewMediaNoteTm(e.target.value)}
                  placeholder="Surat / wideo boýunça türkmençe bellik..."
                  className="w-full rounded-xl border border-white/15 bg-[#070B14] p-3 text-sm text-white"
                />

                <button
                  type="submit"
                  className="rounded-2xl bg-gradient-to-r from-blue-600 to-sky-500 px-6 py-3 text-sm font-extrabold text-white min-h-[46px]"
                >
                  Media Sapagy Ýükle
                </button>
              </form>
            )}

            {/* 2.3 Create Homework & Custom Quiz Game Question */}
            {teacherTab === 'builders' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                <form
                  onSubmit={handleCreateHomework}
                  className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-3"
                >
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    Öý Işi Konstruktory
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newHwTitle}
                      onChange={(e) => setNewHwTitle(e.target.value)}
                      placeholder="Öý işiniň ady"
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <select
                      value={newHwLevel}
                      onChange={(e) => setNewHwLevel(e.target.value as EnglishLevel)}
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    >
                      {LEVELS.map((l) => (
                        <option key={l} value={l} className="bg-[#080C16]">
                          {l}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="date"
                    value={newHwDueDate}
                    onChange={(e) => setNewHwDueDate(e.target.value)}
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                  <textarea
                    rows={3}
                    value={newHwPromptTm}
                    onChange={(e) => setNewHwPromptTm(e.target.value)}
                    placeholder="Öý işiniň ýerine ýetiriliş düzgüni..."
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] p-3 text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-emerald-500 py-3 text-sm font-extrabold text-slate-950 min-h-[44px]"
                  >
                    Öý Işini Belle
                  </button>
                </form>

                <form
                  onSubmit={handleCreateQuizQuestion}
                  className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-3"
                >
                  <h3 className="text-base sm:text-lg font-extrabold text-white">
                    Oýun / Wiktorina Soragyny Döretmek
                  </h3>
                  <input
                    type="text"
                    value={newQuizQ}
                    onChange={(e) => setNewQuizQ(e.target.value)}
                    placeholder="Wiktorina soragy"
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newQuizOpt0}
                      onChange={(e) => setNewQuizOpt0(e.target.value)}
                      placeholder="Wariant 1 (Index 0)"
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <input
                      type="text"
                      value={newQuizOpt1}
                      onChange={(e) => setNewQuizOpt1(e.target.value)}
                      placeholder="Wariant 2 (Index 1)"
                      className="rounded-xl border border-white/15 bg-[#070B14] px-3 py-2.5 text-sm text-white min-h-[44px]"
                    />
                  </div>
                  <select
                    value={newQuizCorrect}
                    onChange={(e) => setNewQuizCorrect(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  >
                    <option value={0} className="bg-[#080C16]">Dogry jogap: Wariant 1</option>
                    <option value={1} className="bg-[#080C16]">Dogry jogap: Wariant 2</option>
                  </select>
                  <input
                    type="text"
                    value={newQuizExpTm}
                    onChange={(e) => setNewQuizExpTm(e.target.value)}
                    placeholder="Türkmençe düşündiriş"
                    className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                  />
                  <button
                    type="submit"
                    className="w-full rounded-2xl bg-amber-400 py-3 text-sm font-extrabold text-slate-950 min-h-[44px]"
                  >
                    Wiktorina Soragyny Goş
                  </button>
                </form>
              </div>
            )}

            {/* 2.4 Individual Student Tests, Grade Submissions & Score Roster */}
            {teacherTab === 'tests' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  {/* Assign Individual Test Question */}
                  <form
                    onSubmit={handleAssignCustomTestQuestion}
                    className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-3"
                  >
                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                      Okuwçylar bilen Aýratyn Test Bellemek
                    </h3>
                    <select
                      value={targetStudentId}
                      onChange={(e) => setTargetStudentId(e.target.value)}
                      className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    >
                      {students.map((st) => (
                        <option key={st.id} value={st.id} className="bg-[#080C16]">
                          {st.name} ({st.level})
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={customTestTitle}
                      onChange={(e) => setCustomTestTitle(e.target.value)}
                      placeholder="Testiň ady"
                      className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <input
                      type="text"
                      value={customQText}
                      onChange={(e) => setCustomQText(e.target.value)}
                      placeholder="Aýratyn test soragy"
                      className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="text"
                        value={customQOptA}
                        onChange={(e) => setCustomQOptA(e.target.value)}
                        placeholder="Jogap A"
                        className="rounded-xl border border-white/15 bg-[#070B14] px-3 py-2.5 text-sm text-white min-h-[44px]"
                      />
                      <input
                        type="text"
                        value={customQOptB}
                        onChange={(e) => setCustomQOptB(e.target.value)}
                        placeholder="Jogap B"
                        className="rounded-xl border border-white/15 bg-[#070B14] px-3 py-2.5 text-sm text-white min-h-[44px]"
                      />
                    </div>
                    <select
                      value={customQCorrect}
                      onChange={(e) => setCustomQCorrect(Number(e.target.value))}
                      className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    >
                      <option value={0} className="bg-[#080C16]">Dogry: Jogap A</option>
                      <option value={1} className="bg-[#080C16]">Dogry: Jogap B</option>
                    </select>
                    <input
                      type="text"
                      value={customQExpTm}
                      onChange={(e) => setCustomQExpTm(e.target.value)}
                      placeholder="Ýalňyşlyk üçin türkmençe düşündiriş"
                      className="w-full rounded-xl border border-white/15 bg-[#070B14] px-3.5 py-2.5 text-sm text-white min-h-[44px]"
                    />
                    <button
                      type="submit"
                      className="w-full rounded-2xl bg-gradient-to-r from-emerald-500 to-green-600 py-3 text-sm font-extrabold text-slate-950 min-h-[44px]"
                    >
                      Aýratyn Test Soragyny Iber
                    </button>
                  </form>

                  {/* Grade Submitted Homework */}
                  <div className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-5 space-y-3">
                    <h3 className="text-base sm:text-lg font-extrabold text-white">
                      Tabşyrylan Öý Işlerini Bahalamak
                    </h3>
                    {submissions.map((sub) => {
                      const key = `${sub.homeworkId}__${sub.studentName}`;
                      const draft = gradeDrafts[key] || {
                        grade: sub.grade || '90 / 100',
                        comment: sub.teacherComment || '',
                      };
                      return (
                        <div
                          key={key}
                          className="rounded-2xl border border-white/10 bg-[#080C16] p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <strong className="text-amber-300">{sub.studentName}</strong>
                            <span className="text-slate-400">{sub.submittedAt}</span>
                          </div>
                          <p className="text-xs sm:text-sm text-white">{sub.answerText}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={draft.grade}
                              onChange={(e) =>
                                setGradeDrafts((prev) => ({
                                  ...prev,
                                  [key]: { ...draft, grade: e.target.value },
                                }))
                              }
                              placeholder="Baha (e.g. 95/100)"
                              className="rounded-xl border border-white/15 bg-[#05080F] px-3 py-2 text-xs text-white min-h-[38px]"
                            />
                            <input
                              type="text"
                              value={draft.comment}
                              onChange={(e) =>
                                setGradeDrafts((prev) => ({
                                  ...prev,
                                  [key]: { ...draft, comment: e.target.value },
                                }))
                              }
                              placeholder="Mugallym belligi"
                              className="rounded-xl border border-white/15 bg-[#05080F] px-3 py-2 text-xs text-white min-h-[38px]"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSaveGrade(sub)}
                            className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-extrabold text-white min-h-[38px]"
                          >
                            Bahany Ýatda Sakla
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Student Roster & Score Table */}
                <div className="rounded-3xl border border-white/10 bg-[#0D1321] p-4 sm:p-6 space-y-3">
                  <h3 className="text-base sm:text-lg font-extrabold text-white flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-amber-300" />
                    <span>Okuwçy Sanawy we Bal Tablisasy (Student Roster &amp; Scores)</span>
                  </h3>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-xs sm:text-sm">
                      <thead>
                        <tr className="border-b border-white/10 text-slate-400">
                          <th className="py-2.5 pr-3">Okuwçy</th>
                          <th className="py-2.5 px-3">Dereje</th>
                          <th className="py-2.5 px-3">Sapaklar</th>
                          <th className="py-2.5 px-3">Oýun Baly</th>
                          <th className="py-2.5 pl-3">Soňky Test</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((st) => (
                          <tr key={st.id} className="border-b border-white/5 text-white">
                            <td className="py-3 pr-3 font-bold">{st.name}</td>
                            <td className="py-3 px-3 text-sky-300 font-semibold">{st.level}</td>
                            <td className="py-3 px-3">{st.completedTopics.length}</td>
                            <td className="py-3 px-3 text-amber-300 font-extrabold">
                              {st.gamePoints} pts
                            </td>
                            <td className="py-3 pl-3 text-emerald-300 font-bold">
                              {st.lastTestScore
                                ? `${st.lastTestScore.correct}/${st.lastTestScore.total} (${st.lastTestScore.percent}%)`
                                : 'Heniz ýok'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer with Alpy & Ejegul Teachers */}
      <footer className="relative z-10 border-t border-white/10 bg-[#07090F] px-4 py-4 text-center text-xs text-slate-400">
        <span className="font-bold text-white">Ejegul Teachers</span> •{' '}
        <span className="font-extrabold text-amber-300">Alpy</span> • React + TypeScript + Tailwind CSS
      </footer>
    </div>
  );
}

export default App;