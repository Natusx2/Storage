export const temperaments = {
  sanguine: {
    name: 'Сангвінік',
    color: '#F1CE71',
    description: 'Тобі подобається спілкуватися, знайомитися з людьми й пробувати нове. Ти легко перемикаєшся, коли плани змінюються.',
  },
  melancholic: {
    name: 'Меланхолік',
    color: '#C1ABEB',
    description: 'Ти помічаєш деталі й любиш обдумувати свої рішення. Тобі до вподоби заняття, у які можна зануритися й попрацювати уважно.',
  },
  choleric: {
    name: 'Холерик',
    color: '#F3A68F',
    description: 'Ти охоче береш ініціативу й швидко переходиш до дій. Тебе мотивують складні завдання та можливість вплинути на результат.',
  },
  phlegmatic: {
    name: 'Флегматик',
    color: '#A9D7BC',
    description: 'Ти віддаєш перевагу спокійному темпу й послідовним діям. У напружених ситуаціях тобі допомагають терплячість і звичний порядок.',
  },
};

export const questions = [
  {
    prompt: 'Як ти поводишся в новій компанії?',
    answers: [
      { type: 'sanguine', text: 'Знайомлюся й охоче починаю розмову.' },
      { type: 'melancholic', text: 'Спочатку спостерігаю, а потім починаю спілкуватися.' },
      { type: 'choleric', text: 'Пропоную, чим усі разом можуть зайнятися.' },
      { type: 'phlegmatic', text: 'Долучаюся, коли розмова починається сама.' },
    ],
  },
  {
    prompt: 'Що ти робиш, коли плани раптово змінюються?',
    answers: [
      { type: 'phlegmatic', text: 'Спокійно підлаштовуюся під новий розклад.' },
      { type: 'choleric', text: 'Швидко вирішую, що робити далі.' },
      { type: 'sanguine', text: 'Сприймаю це як нагоду спробувати щось нове.' },
      { type: 'melancholic', text: 'Беру час, щоб обдумати нову ситуацію.' },
    ],
  },
  {
    prompt: 'Яка роль у спільному проєкті тобі ближча?',
    answers: [
      { type: 'melancholic', text: 'Перевіряти деталі й покращувати результат.' },
      { type: 'sanguine', text: 'Обмінюватися ідеями й залучати інших.' },
      { type: 'phlegmatic', text: 'Послідовно виконувати свою частину роботи.' },
      { type: 'choleric', text: 'Координувати дії й ухвалювати рішення.' },
    ],
  },
  {
    prompt: 'Як ти берешся за незнайоме завдання?',
    answers: [
      { type: 'choleric', text: 'Одразу роблю перший крок.' },
      { type: 'phlegmatic', text: 'Ділю завдання на прості кроки й виконую їх по черзі.' },
      { type: 'melancholic', text: 'Уважно вивчаю умови й можливі варіанти.' },
      { type: 'sanguine', text: 'Пробую кілька підходів, щоб знайти найцікавіший.' },
    ],
  },
  {
    prompt: 'Як ти любиш проводити вільний вечір?',
    answers: [
      { type: 'sanguine', text: 'Зустрітися з друзями або піти в нове місце.' },
      { type: 'phlegmatic', text: 'Відпочити вдома за звичним заняттям.' },
      { type: 'choleric', text: 'Зайнятися справою, у якій можна досягти мети.' },
      { type: 'melancholic', text: 'Зануритися у книжку, музику чи творчість.' },
    ],
  },
  {
    prompt: 'Як ти реагуєш на суперечку в команді?',
    answers: [
      { type: 'melancholic', text: 'Обдумую, чому виникла незгода.' },
      { type: 'choleric', text: 'Прямо озвучую свою думку й пропоную рішення.' },
      { type: 'sanguine', text: 'Намагаюся розрядити напругу й відновити розмову.' },
      { type: 'phlegmatic', text: 'Терпляче вислуховую кожного й шукаю компроміс.' },
    ],
  },
  {
    prompt: 'Що тобі найбільше подобається в улюбленій справі?',
    answers: [
      { type: 'phlegmatic', text: 'Можливість займатися нею у своєму темпі.' },
      { type: 'sanguine', text: 'Різноманіття й можливість поділитися враженнями.' },
      { type: 'melancholic', text: 'Можливість глибоко розібратися в деталях.' },
      { type: 'choleric', text: 'Виклик і відчуття, що рухаюся до мети.' },
    ],
  },
];

export const tieBreaker = {
  prompt: 'Що найчастіше допомагає тобі освоїтися в новій ситуації?',
  answers: [
    { type: 'sanguine', text: 'Можливість поговорити з людьми й обмінятися ідеями.' },
    { type: 'melancholic', text: 'Час на спостереження та роздуми.' },
    { type: 'choleric', text: 'Можливість одразу взятися до справи.' },
    { type: 'phlegmatic', text: 'Спокійний темп і зрозумілий порядок дій.' },
  ],
};

export function getLeadingTemperaments(answers) {
  const types = Object.keys(temperaments);
  const scores = Object.fromEntries(types.map((type) => [type, 0]));

  for (const answer of answers) {
    scores[answer] += 1;
  }

  const highestScore = Math.max(...Object.values(scores));
  return types.filter((type) => scores[type] === highestScore);
}
