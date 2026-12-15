/* =============================================================================
 * "Frontend dasturlash" kursining tomosha qilinadigan kontenti.
 * Bo'lim (Section) = modul, uning ichida video darslar (CourseLesson).
 * Video manzillari — Google'ning ochiq namuna videolari (demo uchun).
 * ========================================================================== */

export type CourseLessonSeed = {
  title: string;
  duration_minutes: number;
  video: string;
  materials?: { name: string; file: string; size: string }[];
};

export type CourseSectionSeed = {
  name: string;
  lessons: CourseLessonSeed[];
};

const V = (name: string) =>
  `https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/${name}.mp4`;

const sampleVideos = [
  'BigBuckBunny',
  'ElephantsDream',
  'ForBiggerBlazes',
  'ForBiggerEscapes',
  'ForBiggerFun',
  'ForBiggerJoyrides',
  'ForBiggerMeltdowns',
  'SubaruOutbackOnStreetAndDirt',
  'TearsOfSteel',
  'VolkswagenGTIReview',
];

// Dizayndagi ro'yxat: "Kirish" + 6 ta "React framework" moduli.
const reactTopics: [string, string][] = [
  ['JSX va komponentlar', 'Props va State'],
  ['Hooks: useState', 'Hooks: useEffect'],
  ["Ro'yxatlar va shartli render", 'Formalar bilan ishlash'],
  ['React Router', 'Context API'],
  ['API bilan ishlash', 'Custom hooklar'],
  ['Optimallashtirish', 'Loyihani deploy qilish'],
];

export const frontendCourseSections: CourseSectionSeed[] = [
  {
    name: 'Kirish',
    lessons: [
      {
        title: 'IT Live akademiyasi haqida',
        duration_minutes: 10,
        video: V('BigBuckBunny'),
        materials: [
          { name: 'Kurs rejasi.pdf', file: '#', size: '480 KB' },
          { name: "Dastur o'rnatish.pdf", file: '#', size: '1.2 MB' },
        ],
      },
      {
        title: 'Frontend dasturlash nima?',
        duration_minutes: 10,
        video: V('ElephantsDream'),
        materials: [{ name: 'Slaydlar.pdf', file: '#', size: '2.4 MB' }],
      },
      {
        title: 'Nimadan boshlash kerak?',
        duration_minutes: 10,
        video: V('ForBiggerBlazes'),
        materials: [{ name: 'roadmap.pdf', file: '#', size: '860 KB' }],
      },
    ],
  },
  ...reactTopics.map((titles, i) => ({
    name: 'React framework',
    lessons: titles.map((title, j) => ({
      title,
      duration_minutes: 70,
      video: V(sampleVideos[(i * 2 + j) % sampleVideos.length]),
    })),
  })),
];

export const lessonDescription =
  "Ushbu darsda mavzu amaliy misollar bilan bosqichma-bosqich tushuntiriladi. Videoni ko'rib chiqib, materiallar bo'limidagi fayllar bilan mustahkamlashingiz mumkin.";
