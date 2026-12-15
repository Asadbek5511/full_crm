export type Lang = 'uz' | 'ru' | 'en'

export const languages: { code: Lang; badge: string; label: string }[] = [
  { code: 'uz', badge: 'O‘z', label: 'O‘zbek tili' },
  { code: 'ru', badge: 'Ру', label: 'Русский' },
  { code: 'en', badge: 'En', label: 'English' },
]

/**
 * Kalit — o'zbekcha matnning o'zi. Shu tufayli mavjud yorliqlarni qayta
 * nomlamasdan, ularni `t(...)` ichiga o'rash kifoya. Tarjimasi yo'q matn
 * o'zbekchaligicha qoladi.
 */
const dictionary: Record<string, { ru: string; en: string }> = {
  // --- Umumiy ---
  'Asosiy': { ru: 'Главная', en: 'Home' },
  'Boshqaruv paneli': { ru: 'Панель управления', en: 'Dashboard' },
  'O’quvchi paneli': { ru: 'Панель ученика', en: 'Student panel' },
  'Mentor paneli': { ru: 'Панель ментора', en: 'Mentor panel' },
  'Admin': { ru: 'Админ', en: 'Admin' },
  'Mentor': { ru: 'Ментор', en: 'Mentor' },
  'O‘quvchi': { ru: 'Ученик', en: 'Student' },
  'Chiqish': { ru: 'Выход', en: 'Log out' },
  'Saqlash': { ru: 'Сохранить', en: 'Save' },
  'Bekor qilish': { ru: 'Отмена', en: 'Cancel' },
  'Barchasi': { ru: 'Все', en: 'View all' },
  'Yuklanmoqda…': { ru: 'Загрузка…', en: 'Loading…' },
  'Qayta urinish': { ru: 'Повторить', en: 'Retry' },
  'Ma’lumot topilmadi': { ru: 'Данные не найдены', en: 'No data found' },

  // --- Admin sidebar ---
  'Foydalanuvchilar': { ru: 'Пользователи', en: 'Users' },
  'Administratorlar': { ru: 'Администраторы', en: 'Administrators' },
  'Mentorlar': { ru: 'Менторы', en: 'Mentors' },
  'Assistentlar': { ru: 'Ассистенты', en: 'Assistants' },
  'O’quvchilar': { ru: 'Ученики', en: 'Students' },
  'Materiallar': { ru: 'Материалы', en: 'Materials' },
  'Kurslar': { ru: 'Курсы', en: 'Courses' },
  'Barcha kurslar': { ru: 'Все курсы', en: 'All courses' },
  'Kategoriyalar': { ru: 'Категории', en: 'Categories' },
  'Kurs kategoriyalari': { ru: 'Категории курсов', en: 'Course categories' },
  'Bo’limlar': { ru: 'Разделы', en: 'Sections' },
  'Darslar': { ru: 'Уроки', en: 'Lessons' },
  'Natijalar': { ru: 'Результаты', en: 'Results' },
  'To’lovlar': { ru: 'Платежи', en: 'Payments' },
  'Izohlar': { ru: 'Отзывы', en: 'Comments' },
  'Guruhlar': { ru: 'Группы', en: 'Groups' },
  'Sertifikatlar': { ru: 'Сертификаты', en: 'Certificates' },
  'Hisobotlar': { ru: 'Отчёты', en: 'Reports' },
  'Sozlamalar': { ru: 'Настройки', en: 'Settings' },
  'Profil': { ru: 'Профиль', en: 'Profile' },

  // --- Mentor / o'quvchi sidebar ---
  'Mening guruhlarim': { ru: 'Мои группы', en: 'My groups' },
  'Davomat': { ru: 'Посещаемость', en: 'Attendance' },
  'Uy vazifalari': { ru: 'Домашние задания', en: 'Homework' },
  'Mening kurslarim': { ru: 'Мои курсы', en: 'My courses' },
  'Vazifalar': { ru: 'Задания', en: 'Assignments' },

  // --- Topbar / profil menyusi ---
  'Bildirishnomalar': { ru: 'Уведомления', en: 'Notifications' },
  'Saytga qaytish': { ru: 'Вернуться на сайт', en: 'Back to site' },
  'Profil ma’lumotlari': { ru: 'Данные профиля', en: 'Profile details' },
  'Profildan chiqish': { ru: 'Выйти из профиля', en: 'Sign out' },

  // --- Landing navbar ---
  'Biz haqimizda': { ru: 'О нас', en: 'About us' },
  'Bog’lanish': { ru: 'Контакты', en: 'Contact' },
  'Kirish / Ro’yxatdan o’tish': { ru: 'Вход / Регистрация', en: 'Sign in / Sign up' },
  'Kabinetga o’tish': { ru: 'В кабинет', en: 'Go to dashboard' },
  'Rasmni o’zgartirish': { ru: 'Изменить фото', en: 'Change photo' },

  // --- O'quvchi paneli ---
  'Faol kurslarim': { ru: 'Активные курсы', en: 'Active courses' },
  'Dars soatlari': { ru: 'Учебные часы', en: 'Study hours' },
  'Mentorlarim': { ru: 'Мои менторы', en: 'My mentors' },
  'Guruhlarim': { ru: 'Мои группы', en: 'My groups' },
  'O’qishni davom ettirish': { ru: 'Продолжить обучение', en: 'Continue learning' },
  'Dars jadvali': { ru: 'Расписание', en: 'Schedule' },
  'Kurslar bilan tanishish': { ru: 'Посмотреть курсы', en: 'Browse courses' },
  'Jadval belgilanmagan': { ru: 'Расписание не задано', en: 'Schedule not set' },
  'Kurs belgilanmagan': { ru: 'Курс не назначен', en: 'Course not assigned' },
  'soat': { ru: 'ч', en: 'h' },
  'Mentor belgilanmagan': { ru: 'Ментор не назначен', en: 'No mentor assigned' },
  'Siz hali biror guruhga biriktirilmagansiz': {
    ru: 'Вы пока не прикреплены ни к одной группе. После добавления администратором ваши курсы появятся здесь',
    en: 'You are not assigned to a group yet. Once an administrator adds you, your courses will appear here',
  },
  'Guruhga biriktirilgandan so’ng dars jadvalingiz shu yerda chiqadi': {
    ru: 'После прикрепления к группе здесь появится ваше расписание',
    en: 'Your schedule will appear here once you are assigned to a group',
  },

  // --- Kursni tomosha qilish ---
  'Sotib olingan': { ru: 'Куплено', en: 'Purchased' },
  'ta dars': { ru: 'уроков', en: 'lessons' },
  'ta bo‘lim': { ru: 'разделов', en: 'sections' },
  'Ko‘rishni boshlash': { ru: 'Начать просмотр', en: 'Start watching' },
  'Sizda hali sotib olingan kurs yo‘q': {
    ru: 'У вас пока нет купленных курсов',
    en: 'You have no purchased courses yet',
  },
  'Kurs topilmadi': { ru: 'Курс не найден', en: 'Course not found' },
  'Kurslarim': { ru: 'Мои курсы', en: 'My courses' },
  'modul': { ru: 'модуль', en: 'modules' },
  'dars': { ru: 'уроков', en: 'lessons' },
  'Dars': { ru: 'Урок', en: 'Lesson' },
  'Savollar': { ru: 'Вопросы', en: 'Questions' },
  'Dars haqida': { ru: 'Об уроке', en: 'About the lesson' },
  'Kursni baholang': { ru: 'Оцените курс', en: 'Rate the course' },
  'Yuklab olish': { ru: 'Скачать', en: 'Download' },
  'Bu dars uchun material yo‘q': {
    ru: 'Для этого урока нет материалов',
    en: 'No materials for this lesson',
  },
  'Ushbu dars bo‘yicha savolingizni yozing...': {
    ru: 'Напишите свой вопрос по этому уроку...',
    en: 'Write your question about this lesson...',
  },
  'Savol so‘rash': { ru: 'Задать вопрос', en: 'Ask a question' },
  'Siz': { ru: 'Вы', en: 'You' },
  'Hali savol berilmagan. Birinchi bo‘lib so‘rang!': {
    ru: 'Вопросов пока нет. Задайте первым!',
    en: 'No questions yet. Be the first to ask!',
  },
  'Imtihonlar': { ru: 'Экзамены', en: 'Exams' },
  'Savol va javoblar': { ru: 'Вопросы и ответы', en: 'Questions & answers' },
  'Barcha savollar': { ru: 'Все вопросы', en: 'All questions' },
  'ta': { ru: '', en: '' },
  'Javoblar': { ru: 'Ответы', en: 'Answers' },
  'Keyingi dars': { ru: 'Следующий урок', en: 'Next lesson' },
  'Darsni boholashni istaysizmi?': {
    ru: 'Хотите оценить урок?',
    en: 'Want to rate the lesson?',
  },
  'hozir': { ru: 'сейчас', en: 'just now' },
  'Yuborish': { ru: 'Отправить', en: 'Send' },
  'Muddat': { ru: 'Срок', en: 'Deadline' },
  'Topshirilgan': { ru: 'Сдано', en: 'Submitted' },
  'Tekshirilmoqda': { ru: 'На проверке', en: 'Reviewing' },
  'Bajarilmagan': { ru: 'Не выполнено', en: 'Not done' },
  'O‘tildi': { ru: 'Пройден', en: 'Passed' },
  'Kutilmoqda': { ru: 'Ожидается', en: 'Pending' },
  'daqiqa': { ru: 'мин', en: 'min' },
  'Saqlanmoqda': { ru: 'Сохраняется', en: 'Saving' },
  'Bahoyingiz saqlandi': { ru: 'Ваша оценка сохранена', en: 'Your rating is saved' },
  'Bu kurs sizda mavjud emas': {
    ru: 'У вас нет доступа к этому курсу',
    en: 'You do not have access to this course',
  },
  'Yoqdi': { ru: 'Нравится', en: 'Like' },
  'Yoqmadi': { ru: 'Не нравится', en: 'Dislike' },
  'Javob berish': { ru: 'Ответить', en: 'Reply' },
  'Javobingizni yozing...': {
    ru: 'Напишите свой ответ...',
    en: 'Write your reply...',
  },
  'Video': { ru: 'Видео', en: 'Video' },
}

export function translate(text: string, lang: Lang): string {
  if (lang === 'uz') return text
  return dictionary[text]?.[lang] ?? text
}
