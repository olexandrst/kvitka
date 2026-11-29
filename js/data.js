/* Вигадані дані: університет, студент, предмети, книги, меню, події */
(function (K) {
  'use strict';

  K.UNI = {
    name: 'Університет «Квітка»',
    full: 'Київський університет технологій і мистецтв «Квітка»',
    motto: 'Знання, що розквітають',
  };

  K.STUDENT = {
    first: 'Остап', last: 'Вишневський', middle: 'Андрійович',
    initials: 'ОВ',
    id: 'КВ-24-03117',
    faculty: 'Факультет штучного інтелекту та робототехніки',
    specialty: '122 Комп’ютерні науки',
    program: 'Інтелектуальні системи та робототехніка',
    group: 'ШІ-31', course: 3, semester: 5,
    form: 'Денна, бюджет',
    email: 'o.vyshnevskyi@kvitka-uni.example',
    phone: '+380 00 000 31 17',
    birthday: '14 квітня 2006',
    curator: 'доц. Ірина Соловей',
    dorm: 'Гуртожиток №3, кімната 412',
    stipend: 2410,
    rank: 4, groupSize: 27,
    enrolled: 2024, graduate: 2028,
  };

  K.DATA = {
    subjects: [
      { id: 'ml', name: 'Машинне навчання', short: 'ML', teacher: 'доц. Ірина Соловей', credits: 6, control: 'Екзамен', color: '#5b4ee6',
        parts: [{ name: 'Модуль 1', max: 20, score: 18 }, { name: 'Модуль 2', max: 20, score: 17 }, { name: 'Лабораторні', max: 20, score: 19 }, { name: 'Екзамен', max: 40, score: null }] },
      { id: 'cv', name: "Комп'ютерний зір", short: 'CV', teacher: 'проф. Богдан Лисенко', credits: 5, control: 'Екзамен', color: '#0ea5a4',
        parts: [{ name: 'Модуль 1', max: 20, score: 16 }, { name: 'Модуль 2', max: 20, score: 18 }, { name: 'Лабораторні', max: 20, score: 17 }, { name: 'Екзамен', max: 40, score: null }] },
      { id: 'db', name: 'Бази даних і SQL', short: 'БД', teacher: 'ст. викл. Олена Терещенко', credits: 5, control: 'Екзамен', color: '#f59e0b',
        parts: [{ name: 'Модуль 1', max: 20, score: 19 }, { name: 'Модуль 2', max: 20, score: 20 }, { name: 'Практичні', max: 20, score: 18 }, { name: 'Екзамен', max: 40, score: null }] },
      { id: 'nlp', name: 'Обробка природної мови', short: 'NLP', teacher: 'доц. Андрій Мельник', credits: 5, control: 'Екзамен', color: '#ec4899',
        parts: [{ name: 'Модуль 1', max: 20, score: 17 }, { name: 'Модуль 2', max: 20, score: null }, { name: 'Проєкт', max: 20, score: 18 }, { name: 'Екзамен', max: 40, score: null }] },
      { id: 'rob', name: 'Робототехніка та ROS', short: 'ROS', teacher: 'проф. Віктор Гнатюк', credits: 4, control: 'Екзамен', color: '#3b82f6',
        parts: [{ name: 'Модуль 1', max: 20, score: 15 }, { name: 'Модуль 2', max: 20, score: 16 }, { name: 'Лабораторні', max: 20, score: 14 }, { name: 'Екзамен', max: 40, score: null }] },
      { id: 'eng', name: 'Англійська для ІТ', short: 'ENG', teacher: 'викл. Sarah Collins', credits: 3, control: 'Залік', color: '#22c55e',
        parts: [{ name: 'Speaking', max: 30, score: 27 }, { name: 'Writing', max: 30, score: 25 }, { name: 'Tests', max: 40, score: null }] },
      { id: 'phil', name: 'Філософія технологій', short: 'ФІЛ', teacher: 'доц. Надія Бойко', credits: 3, control: 'Залік', color: '#a855f7',
        parts: [{ name: 'Семінари', max: 40, score: 34 }, { name: 'Есе', max: 30, score: null }, { name: 'Тест', max: 30, score: 26 }] },
      { id: 'pe', name: 'Фізичне виховання', short: 'ФВ', teacher: 'викл. Максим Дорошенко', credits: 0, control: 'Залік', color: '#ef4444',
        parts: [] },
    ],

    // day: 1=Пн..5=Пт; week: all | odd (чисельник) | even (знаменник)
    schedule: [
      { day: 1, slot: 1, subj: 'ml', type: 'Лекція', room: 'ауд. 301', week: 'all' },
      { day: 1, slot: 2, subj: 'ml', type: 'Лабораторна', room: 'лаб. 214', week: 'odd' },
      { day: 1, slot: 2, subj: 'db', type: 'Лабораторна', room: 'лаб. 210', week: 'even' },
      { day: 1, slot: 3, subj: 'eng', type: 'Практика', room: 'ауд. 105', week: 'all' },
      { day: 2, slot: 2, subj: 'cv', type: 'Лекція', room: 'ауд. 302', week: 'all' },
      { day: 2, slot: 3, subj: 'cv', type: 'Лабораторна', room: 'лаб. 214', week: 'all' },
      { day: 2, slot: 4, subj: 'phil', type: 'Лекція', room: 'Актова зала', week: 'all' },
      { day: 3, slot: 1, subj: 'db', type: 'Лекція', room: 'ауд. 301', week: 'all' },
      { day: 3, slot: 2, subj: 'nlp', type: 'Лекція', room: 'ауд. 303', week: 'all' },
      { day: 3, slot: 3, subj: 'nlp', type: 'Практика', room: 'лаб. 216', week: 'all' },
      { day: 3, slot: 5, subj: 'pe', type: 'Практика', room: 'Спорткомплекс', week: 'all' },
      { day: 4, slot: 2, subj: 'rob', type: 'Лекція', room: 'ауд. 401', week: 'all' },
      { day: 4, slot: 3, subj: 'rob', type: 'Лабораторна', room: 'Робо-лаб', week: 'all' },
      { day: 4, slot: 4, subj: 'ml', type: 'Практика', room: 'лаб. 214', week: 'even' },
      { day: 5, slot: 1, subj: 'eng', type: 'Практика', room: 'ауд. 105', week: 'all' },
      { day: 5, slot: 2, subj: 'db', type: 'Практика', room: 'лаб. 210', week: 'all' },
      { day: 5, slot: 3, subj: 'phil', type: 'Семінар', room: 'ауд. 118', week: 'odd' },
      { day: 5, slot: 4, subj: 'cv', type: 'Практика', room: 'лаб. 214', week: 'even' },
    ],

    history: [
      { sem: 1, label: '1 семестр', subjects: [
        { name: 'Математичний аналіз', score: 88, credits: 6 }, { name: 'Дискретна математика', score: 92, credits: 5 },
        { name: 'Програмування (Python)', score: 97, credits: 6 }, { name: 'Історія України', score: 85, credits: 3 },
        { name: 'Англійська мова', score: 90, credits: 3 } ] },
      { sem: 2, label: '2 семестр', subjects: [
        { name: 'Лінійна алгебра', score: 81, credits: 5 }, { name: 'Алгоритми і структури даних', score: 94, credits: 6 },
        { name: 'ООП (Java)', score: 91, credits: 5 }, { name: 'Фізика', score: 76, credits: 4 },
        { name: 'Англійська мова', score: 89, credits: 3 } ] },
      { sem: 3, label: '3 семестр', subjects: [
        { name: 'Теорія ймовірностей', score: 83, credits: 5 }, { name: "Архітектура комп'ютерів", score: 87, credits: 4 },
        { name: 'Веб-технології', score: 98, credits: 5 }, { name: 'Операційні системи', score: 90, credits: 5 },
        { name: 'Економіка ІТ', score: 79, credits: 3 } ] },
      { sem: 4, label: '4 семестр', subjects: [
        { name: 'Математична статистика', score: 86, credits: 5 }, { name: "Комп'ютерні мережі", score: 88, credits: 5 },
        { name: 'Чисельні методи', score: 80, credits: 4 }, { name: 'Основи штучного інтелекту', score: 96, credits: 6 },
        { name: 'Проєктний практикум', score: 99, credits: 4 } ] },
    ],

    bookCats: ['ШІ та дані', 'Програмування', 'Робототехніка', 'Бази даних', 'Українська література', 'Світова література', 'Нон-фікшн'],
    books: [
      { id: 'dl', title: 'Deep Learning', author: 'I. Goodfellow, Y. Bengio, A. Courville', year: 2016, cat: 'ШІ та дані', pages: 775, rating: 4.8, copies: 3 },
      { id: 'homl', title: 'Hands-On Machine Learning', author: 'Aurélien Géron', year: 2022, cat: 'ШІ та дані', pages: 864, rating: 4.9, copies: 0 },
      { id: 'prml', title: 'Pattern Recognition and Machine Learning', author: 'Christopher Bishop', year: 2006, cat: 'ШІ та дані', pages: 738, rating: 4.6, copies: 2 },
      { id: 'slp', title: 'Speech and Language Processing', author: 'D. Jurafsky, J. Martin', year: 2024, cat: 'ШІ та дані', pages: 600, rating: 4.7, copies: 4 },
      { id: 'aima', title: 'Artificial Intelligence: A Modern Approach', author: 'S. Russell, P. Norvig', year: 2020, cat: 'ШІ та дані', pages: 1136, rating: 4.7, copies: 5 },
      { id: 'cvaa', title: 'Computer Vision: Algorithms and Applications', author: 'Richard Szeliski', year: 2022, cat: 'ШІ та дані', pages: 925, rating: 4.5, copies: 2 },
      { id: 'probrob', title: 'Probabilistic Robotics', author: 'S. Thrun, W. Burgard, D. Fox', year: 2005, cat: 'Робототехніка', pages: 672, rating: 4.6, copies: 1 },
      { id: 'mr', title: 'Modern Robotics', author: 'K. Lynch, F. Park', year: 2017, cat: 'Робототехніка', pages: 528, rating: 4.5, copies: 3 },
      { id: 'dbsc', title: 'Database System Concepts', author: 'A. Silberschatz et al.', year: 2019, cat: 'Бази даних', pages: 1376, rating: 4.4, copies: 6 },
      { id: 'ddia', title: 'Designing Data-Intensive Applications', author: 'Martin Kleppmann', year: 2017, cat: 'Бази даних', pages: 616, rating: 4.9, copies: 1 },
      { id: 'clean', title: 'Clean Code', author: 'Robert C. Martin', year: 2008, cat: 'Програмування', pages: 464, rating: 4.4, copies: 4 },
      { id: 'prag', title: 'The Pragmatic Programmer', author: 'D. Thomas, A. Hunt', year: 2019, cat: 'Програмування', pages: 352, rating: 4.7, copies: 2 },
      { id: 'clrs', title: 'Introduction to Algorithms', author: 'T. Cormen et al.', year: 2022, cat: 'Програмування', pages: 1312, rating: 4.6, copies: 7 },
      { id: 'sicp', title: 'Structure and Interpretation of Computer Programs', author: 'H. Abelson, G. Sussman', year: 1996, cat: 'Програмування', pages: 657, rating: 4.7, copies: 1 },
      { id: 'kobzar', title: 'Кобзар', author: 'Тарас Шевченко', year: 1840, cat: 'Українська література', pages: 704, rating: 5.0, copies: 8 },
      { id: 'tygr', title: 'Тигролови', author: 'Іван Багряний', year: 1944, cat: 'Українська література', pages: 320, rating: 4.8, copies: 3 },
      { id: 'misto', title: 'Місто', author: 'Валер’ян Підмогильний', year: 1928, cat: 'Українська література', pages: 288, rating: 4.7, copies: 2 },
      { id: 'tini', title: 'Тіні забутих предків', author: 'Михайло Коцюбинський', year: 1911, cat: 'Українська література', pages: 160, rating: 4.8, copies: 4 },
      { id: 'lis', title: 'Лісова пісня', author: 'Леся Українка', year: 1911, cat: 'Українська література', pages: 192, rating: 4.9, copies: 5 },
      { id: 'vor', title: 'Ворошиловград', author: 'Сергій Жадан', year: 2010, cat: 'Українська література', pages: 448, rating: 4.6, copies: 0 },
      { id: 'dune', title: 'Дюна', author: 'Френк Герберт', year: 1965, cat: 'Світова література', pages: 704, rating: 4.8, copies: 2 },
      { id: '1984', title: '1984', author: 'Джордж Орвелл', year: 1949, cat: 'Світова література', pages: 352, rating: 4.7, copies: 3 },
      { id: 'kahn', title: 'Мислення швидке й повільне', author: 'Деніел Канеман', year: 2011, cat: 'Нон-фікшн', pages: 512, rating: 4.6, copies: 2 },
      { id: 'sapiens', title: 'Sapiens. Людина розумна', author: 'Юваль Ной Харарі', year: 2011, cat: 'Нон-фікшн', pages: 480, rating: 4.5, copies: 3 },
      { id: 'atomic', title: 'Атомні звички', author: 'Джеймс Клір', year: 2018, cat: 'Нон-фікшн', pages: 320, rating: 4.6, copies: 1 },
    ],

    menuCats: ['Перші страви', 'Основні', 'Салати', 'Десерти', 'Напої'],
    menu: [
      { id: 'borsch', name: 'Борщ український з пампушками', cat: 'Перші страви', price: 58, kcal: 320, emoji: '🍲', tags: ['хіт'] },
      { id: 'pumpkin', name: 'Крем-суп гарбузовий', cat: 'Перші страви', price: 52, kcal: 210, emoji: '🎃', tags: ['веган'] },
      { id: 'broth', name: 'Курячий бульйон з локшиною', cat: 'Перші страви', price: 45, kcal: 180, emoji: '🍜', tags: [] },
      { id: 'varenyky', name: 'Вареники з картоплею та грибами', cat: 'Основні', price: 64, kcal: 410, emoji: '🥟', tags: ['веган', 'хіт'] },
      { id: 'kyiv', name: 'Котлета по-київськи з пюре', cat: 'Основні', price: 98, kcal: 640, emoji: '🍗', tags: ['хіт'] },
      { id: 'deruny', name: 'Деруни зі сметаною', cat: 'Основні', price: 62, kcal: 450, emoji: '🥔', tags: [] },
      { id: 'plov', name: 'Плов з курятиною', cat: 'Основні', price: 79, kcal: 520, emoji: '🍛', tags: [] },
      { id: 'pasta', name: 'Паста болоньєзе', cat: 'Основні', price: 85, kcal: 590, emoji: '🍝', tags: [] },
      { id: 'bowl', name: 'Боул з кіноа та тофу', cat: 'Основні', price: 92, kcal: 430, emoji: '🥗', tags: ['веган'] },
      { id: 'steak', name: 'Стейк зі свинини на грилі', cat: 'Основні', price: 129, kcal: 610, emoji: '🥩', tags: ['гостре'] },
      { id: 'caesar', name: 'Цезар з куркою', cat: 'Салати', price: 74, kcal: 360, emoji: '🥬', tags: [] },
      { id: 'vinegret', name: 'Вінегрет', cat: 'Салати', price: 38, kcal: 160, emoji: '🥕', tags: ['веган'] },
      { id: 'greek', name: 'Грецький салат', cat: 'Салати', price: 59, kcal: 230, emoji: '🫒', tags: [] },
      { id: 'syrnyky', name: 'Сирники зі сметаною', cat: 'Десерти', price: 55, kcal: 380, emoji: '🥞', tags: ['хіт'] },
      { id: 'medivnyk', name: 'Медівник', cat: 'Десерти', price: 42, kcal: 340, emoji: '🍯', tags: [] },
      { id: 'cheesecake', name: 'Чізкейк Нью-Йорк', cat: 'Десерти', price: 65, kcal: 410, emoji: '🍰', tags: [] },
      { id: 'uzvar', name: 'Узвар', cat: 'Напої', price: 18, kcal: 90, emoji: '🫖', tags: ['веган'] },
      { id: 'cappuccino', name: 'Капучино', cat: 'Напої', price: 45, kcal: 120, emoji: '☕', tags: [] },
      { id: 'flatwhite', name: 'Флет вайт', cat: 'Напої', price: 52, kcal: 110, emoji: '☕', tags: [] },
      { id: 'matcha', name: 'Матча латте', cat: 'Напої', price: 62, kcal: 140, emoji: '🍵', tags: [] },
      { id: 'lemonade', name: "Лимонад м'ята-лайм", cat: 'Напої', price: 39, kcal: 95, emoji: '🍋', tags: ['веган'] },
    ],

    quotes: [
      ['Освіта — це не наповнення відра, а запалення вогню.', 'Вільям Батлер Єйтс'],
      ['Борітеся — поборете!', 'Тарас Шевченко'],
      ['Найкращий спосіб передбачити майбутнє — створити його.', 'Алан Кей'],
      ['Хто не йде вперед, той іде назад.', 'Йоганн Вольфганг Ґете'],
      ['Спершу розв’яжи задачу. Потім пиши код.', 'Джон Джонсон'],
      ['Без надії сподіваюсь!', 'Леся Українка'],
      ['Простота — необхідна умова надійності.', 'Едсгер Дейкстра'],
    ],

    diaryPrompts: [
      'Що сьогодні вийшло найкраще?',
      'Чого нового я навчився цього тижня?',
      'Що мене сьогодні здивувало?',
      'За що я вдячний сьогодні?',
      'Яка одна річ зробить завтра кращим?',
      'Що мене турбує і як я можу на це вплинути?',
    ],
  };

  /* ---------- Початковий (змінюваний) стан ---------- */
  K.initialState = () => {
    const r = K.rel;
    const moodLog = {};
    const moods = [4, 3, 4, 5, 3, 2, 4, 4, 5, 3, 4, 3, 5, 4, 2, 3, 4, 4, 5, 4, 3, 4, 5, 5, 4, 3];
    moods.forEach((m, i) => { moodLog[r(-(i + 1))] = m; });

    const focusLog = [];
    [[-1, 'ml', 75], [-1, 'db', 50], [-2, 'cv', 100], [-3, 'nlp', 50], [-4, 'ml', 125], [-5, 'rob', 25], [-6, 'phil', 50], [-6, 'eng', 25]]
      .forEach(([d, s, m]) => focusLog.push({ date: r(d), subj: s, minutes: m }));

    return {
      v: 1,
      created: K.todayIso(),
      balance: 412.5,
      tasks: [
        { id: 't1', title: 'Лабораторна №6: Random Forest vs XGBoost', subj: 'ml', due: r(2), priority: 'high', status: 'progress', note: 'Порівняти на датасеті Titanic, побудувати ROC-криві.' },
        { id: 't2', title: 'Нормалізація БД бібліотеки до 3НФ', subj: 'db', due: r(1), priority: 'high', status: 'progress', note: 'ER-діаграма + SQL-скрипт міграції.' },
        { id: 't3', title: 'Курсова: детекція облич на YOLOv8', subj: 'cv', due: r(18), priority: 'high', status: 'todo', note: 'Зібрати датасет, fine-tune, звіт 30+ сторінок.' },
        { id: 't4', title: 'Есе «Етика автономних систем»', subj: 'phil', due: r(5), priority: 'medium', status: 'todo', note: '2500–3000 слів, мінімум 5 джерел.' },
        { id: 't5', title: 'Презентація: токенізація в LLM', subj: 'nlp', due: r(7), priority: 'medium', status: 'todo', note: 'BPE, WordPiece, SentencePiece — порівняння.' },
        { id: 't6', title: 'Симуляція маніпулятора в Gazebo', subj: 'rob', due: r(10), priority: 'medium', status: 'todo', note: '' },
        { id: 't7', title: 'Vocabulary test, Unit 7', subj: 'eng', due: r(3), priority: 'low', status: 'todo', note: '' },
        { id: 't8', title: 'Здати довідку в деканат', subj: 'personal', due: r(4), priority: 'low', status: 'todo', note: 'Кабінет 204, до 16:00.' },
        { id: 't9', title: 'Оновити CV до ярмарку вакансій', subj: 'personal', due: r(8), priority: 'medium', status: 'todo', note: '' },
        { id: 't10', title: 'Лабораторна №5: SVM', subj: 'ml', due: r(-3), priority: 'high', status: 'done', note: '' },
        { id: 't11', title: 'Практична: SQL JOIN-и та підзапити', subj: 'db', due: r(-6), priority: 'medium', status: 'done', note: '' },
        { id: 't12', title: 'Модуль 1 з NLP — підготовка', subj: 'nlp', due: r(-12), priority: 'high', status: 'done', note: '' },
      ],
      events: [
        { id: 'e1', date: r(0), time: '19:30', title: 'Кіно з друзями', type: 'personal' },
        { id: 'e2', date: r(3), time: '18:00', title: 'Футзал: збірна ФШІР vs ФІТ', type: 'personal' },
        { id: 'e3', date: r(6), time: '10:00', title: 'Хакатон KvitkaHack (старт)', type: 'event' },
        { id: 'e4', date: r(8), time: '12:00', title: 'Ярмарок вакансій IT', type: 'event' },
        { id: 'e5', date: r(13), time: '14:00', title: 'Попередній захист курсових', type: 'deadline' },
        { id: 'e6', date: r(15), time: '', title: 'День народження Марти 🎂', type: 'personal' },
        { id: 'e7', date: r(21), time: '10:05', title: 'Залік: Англійська для ІТ', type: 'exam' },
        { id: 'e8', date: r(24), time: '11:40', title: 'Залік: Філософія технологій', type: 'exam' },
        { id: 'e9', date: r(28), time: '09:00', title: 'Екзамен: Машинне навчання', type: 'exam' },
        { id: 'e10', date: r(32), time: '09:00', title: "Екзамен: Комп'ютерний зір", type: 'exam' },
        { id: 'e11', date: r(35), time: '09:00', title: 'Екзамен: Бази даних і SQL', type: 'exam' },
        { id: 'e12', date: r(38), time: '09:00', title: 'Екзамен: Обробка природної мови', type: 'exam' },
        { id: 'e13', date: r(41), time: '09:00', title: 'Екзамен: Робототехніка та ROS', type: 'exam' },
        { id: 'e14', date: r(-2), time: '17:00', title: 'Засідання студради', type: 'event' },
      ],
      loans: [
        { bookId: 'aima', taken: r(-13), due: r(1), extended: false },
        { bookId: 'dl', taken: r(-5), due: r(9), extended: false },
      ],
      favorites: ['ddia', 'dune'],
      reservations: [],
      readCount: 7,
      cart: {},
      orders: [
        { id: 'o1', code: 117, items: [['borsch', 1], ['kyiv', 1], ['uzvar', 1]], total: 174, kcal: 1050, date: r(-1), status: 'done', createdAt: 0 },
        { id: 'o2', code: 86, items: [['syrnyky', 1], ['cappuccino', 1]], total: 100, kcal: 500, date: r(-2), status: 'done', createdAt: 0 },
      ],
      diary: [
        { id: 'd1', date: r(-1), mood: 4, title: 'Нарешті зрозумів бекпроп', text: 'Пані Соловей пояснила градієнти через аналогію з горами в тумані — і все склалося. Ввечері переписав MLP з нуля на NumPy, працює!', tags: ['навчання', 'ml'] },
        { id: 'd2', date: r(-3), mood: 5, title: 'Перемога у футзал!', text: 'Обіграли ФІТ 4:2, я забив другий. Потім усією командою пішли на піцу. Ноги болять, але воно того варте.', tags: ['спорт', 'друзі'] },
        { id: 'd3', date: r(-6), mood: 2, title: 'Важкий день', text: 'Не встиг здати лабу з роботехніки, Gazebo падав тричі. Треба менше прокрастинувати і раніше починати.', tags: ['навчання'] },
        { id: 'd4', date: r(-9), mood: 4, title: 'Подав заявку на хакатон', text: 'Команда: я, Марта, Ярема і Дмитро. Ідея — асистент для незрячих на базі CV. Думаю, маємо шанс.', tags: ['хакатон', 'ідеї'] },
        { id: 'd5', date: r(-12), mood: 3, title: 'Звичайний вівторок', text: 'Пари, бібліотека, гуртожиток. Почитав «Місто» Підмогильного — дуже сучасно звучить, хоч і 1928 рік.', tags: ['книги'] },
      ],
      moodLog,
      focusLog,
      news: { liked: ['n3'], read: ['n5', 'n6'] },
      settings: { dailySpecialDay: null },
    };
  };

  K.NEWS = (r) => [
    { id: 'n1', cat: 'Університет', pinned: true, date: r(-1), title: 'Розклад зимової сесії опубліковано', text: 'Деканат оприлюднив розклад заліків та екзаменів зимової сесії. Перевірте календар у своєму кабінеті — усі дати вже додано автоматично. Консультації проводяться за день до кожного екзамену.' },
    { id: 'n2', cat: 'Наука', date: r(-2), title: 'KvitkaHack 2026: 48 годин, 300 учасників', text: 'Найбільший студентський хакатон України повертається! Треки: AI for Good, Robotics, GreenTech. Призовий фонд — 150 000 грн, менторство від провідних IT-компаній. Реєстрація команд до 4 осіб відкрита до кінця тижня.' },
    { id: 'n3', cat: 'Спорт', date: r(-3), title: 'Збірна з футзалу — у фіналі Студентської ліги', text: 'Наша команда обіграла збірну Політехнічного коледжу 5:3 у півфіналі. Фінал відбудеться у спорткомплексі університету — вхід для студентів безкоштовний. Приходьте підтримати!' },
    { id: 'n4', cat: 'Наука', date: r(-5), title: 'Відкрито нову лабораторію робототехніки', text: 'У корпусі №4 запрацювала лабораторія з шістьма колаборативними маніпуляторами, лідарами та мобільними платформами. Доступ для студентів ФШІР — за записом через кафедру.' },
    { id: 'n5', cat: "Кар'єра", date: r(-7), title: 'Ярмарок вакансій: понад 40 компаній', text: 'Стажування, junior-позиції та програми для студентів 3–4 курсів. Візьміть із собою оновлене CV — кар’єрний центр безкоштовно перевірить його напередодні.' },
    { id: 'n6', cat: 'Студрада', date: r(-8), title: 'Благодійний ярмарок на підтримку захисників', text: 'Студрада збирає смаколики, хендмейд та книги для благодійного ярмарку. Усі кошти буде передано на потреби підрозділів, де служать наші випускники.' },
    { id: 'n7', cat: 'Університет', date: r(-10), title: 'Бібліотека працює до 22:00 під час сесії', text: 'З початку сесії читальні зали працюватимуть подовжено. У залі №2 — безкоштовний чай і тиша. Бронюйте місця через кабінет студента.' },
    { id: 'n8', cat: 'Університет', date: r(-14), title: 'Оновлено мапу укриттів кампусу', text: 'Усі укриття кампусу обладнано Wi-Fi, повербанками та запасом води. Актуальна мапа — на інформаційних стендах у кожному корпусі.' },
  ];
})(window.K);
