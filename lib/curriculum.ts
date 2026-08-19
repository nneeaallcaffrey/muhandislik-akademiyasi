/**
 * O'quv dasturi — butun navigatsiyaning yagona manbasi.
 *
 * Yangi dars qo'shish tartibi:
 *   1. Shu yerda `published: true` qilinadi
 *   2. /content/<til>/<fan-slug>/<dars-slug>.mdx fayli yaratiladi
 * Navigatsiya, sanoqlar va oldingi/keyingi havolalar o'zi yangilanadi.
 *
 * Slug'lar uch tilda ham BIR XIL qoladi — bu URL'larni barqaror
 * saqlaydi va tilni almashtirganda joriy mavzuda qolish imkonini beradi.
 */

export type Locale = "uz" | "ru" | "en";

type Text = Record<Locale, string>;

export type Topic = {
  slug: string;
  title: Text;
  published: boolean;
  prerequisites?: string[];
};

export type Subject = {
  slug: string;
  title: Text;
  short: Text;
  description: Text;
  topics: Topic[];
};

export const subjects: Subject[] = [
  {
    slug: "nazariy-mexanika",
    title: {
      uz: "Nazariy mexanika",
      ru: "Теоретическая механика",
      en: "Theoretical mechanics",
    },
    short: {
      uz: "Statika va kinematika",
      ru: "Статика и кинематика",
      en: "Statics and kinematics",
    },
    description: {
      uz:
        "Kuchlar sistemasi, muvozanat shartlari va jismlar harakatining " +
        "geometriyasi. Barcha muhandislik yo'nalishlari uchun poydevor.",
      ru:
        "Системы сил, условия равновесия и геометрия движения тел. " +
        "Основа для всех инженерных направлений.",
      en:
        "Force systems, equilibrium conditions and the geometry of motion. " +
        "The foundation for every engineering discipline.",
    },
    topics: [
      {
        slug: "boglanishlar-va-reaksiyalar",
        title: {
          uz: "Bog'lanishlar va ularning reaksiyalari; statika aksiomalari",
          ru: "Связи и их реакции; аксиомы статики",
          en: "Constraints and their reactions; axioms of statics",
        },
        published: false,
      },
      {
        slug: "kesishuvchi-kuchlar-muvozanati",
        title: {
          uz: "Bir nuqtada kesishuvchi kuchlar sistemasining muvozanati; uch kuch teoremasi",
          ru: "Равновесие системы сходящихся сил; теорема о трёх силах",
          en: "Equilibrium of a concurrent force system; the three-force theorem",
        },
        published: true,
        prerequisites: ["boglanishlar-va-reaksiyalar"],
      },
      {
        slug: "kesishuvchi-kuchlar-muvozanati-v2",
        title: {
          uz: "TM-02 — yangi variant (solishtirish uchun)",
          ru: "TM-02 — новый вариант",
          en: "TM-02 — new version",
        },
        published: true,
      },
      {
        slug: "kesishuvchi-kuchlar-muvozanati-v3",
        title: {
          uz: "TM-02 — yangi variant (solishtirish uchun)",
          ru: "TM-02 — новый вариант",
          en: "TM-02 — new version",
        },
        published: true,
      },
      {
        slug: "kuch-momenti",
        title: {
          uz: "Kuchning nuqtaga va o'qqa nisbatan momenti",
          ru: "Момент силы относительно точки и оси",
          en: "Moment of a force about a point and an axis",
        },
        published: false,
      },
      {
        slug: "juft-kuch",
        title: {
          uz: "Juft kuch. juft kuch momenti",
          ru: "Пара сил; момент пары сил",
          en: "Couple; moment of a couple",
        },
        published: false,
      },
      {
        slug: "kuchlarni-bir-nuqtaga-keltirish",
        title: {
          uz: "Fazoda ixtiyoriy joylashgan kuchlarni bir nuqtaga keltirish; keltirish invariantlari",
          ru: "Приведение произвольной пространственной системы сил к точке; инварианты приведения",
          en: "Reduction of an arbitrary spatial force system to a point; invariants of reduction",
        },
        published: false,
      },
      {
        slug: "yassi-kuchlar-muvozanati",
        title: {
          uz: "Tekislikda joylashgan kuchlar sistemasining muvozanat shartlari",
          ru: "Условия равновесия плоской системы сил",
          en: "Equilibrium conditions for a coplanar force system",
        },
        published: false,
      },
      {
        slug: "fazoviy-kuchlar-muvozanati",
        title: {
          uz: "Fazoviy kuchlar sistemasining muvozanat shartlari",
          ru: "Условия равновесия пространственной системы сил",
          en: "Equilibrium conditions for a spatial force system",
        },
        published: false,
      },
      {
        slug: "ogirlik-markazi",
        title: {
          uz: "Parallel kuchlar markazi: og'irlik markazi",
          ru: "Центр параллельных сил; центр тяжести",
          en: "Centre of parallel forces; centre of gravity",
        },
        published: false,
      },
      {
        slug: "sirpanishdagi-ishqalanish",
        title: {
          uz: "Sirpanishdagi ishqalanish: Kulon qonuni",
          ru: "Трение скольжения; закон Кулона",
          en: "Sliding friction; Coulomb's law",
        },
        published: false,
      },
      {
        slug: "fermalar-hisobi",
        title: {
          uz: "Fermalar hisobi: tugun va Ritter usullari",
          ru: "Расчёт ферм: методы вырезания узлов и Риттера",
          en: "Analysis of trusses: method of joints and Ritter's method",
        },
        published: false,
      },
      {
        slug: "nuqta-kinematikasi",
        title: {
          uz: "Nuqta kinematikasi: harakatning berilish usullari va traektoriya",
          ru: "Кинематика точки; способы задания движения; траектория",
          en: "Kinematics of a particle; methods of describing motion; trajectory",
        },
        published: false,
      },
      {
        slug: "tezlik-va-tezlanish",
        title: {
          uz: "Moddiy nuqtaning tezligi va tezlanishi",
          ru: "Скорость и ускорение материальной точки",
          en: "Velocity and acceleration of a particle",
        },
        published: false,
      },
      {
        slug: "egri-chiziqli-koordinatalar",
        title: {
          uz: "Egri chiziqli koordinatalarda tezlik va tezlanish",
          ru: "Скорость и ускорение в криволинейных координатах",
          en: "Velocity and acceleration in curvilinear coordinates",
        },
        published: false,
      },
      {
        slug: "qattiq-jism-kinematikasi",
        title: {
          uz: "Qattiq jism kinematikasi; ilgarilanma va aylanma harakat",
          ru: "Кинематика твёрдого тела; поступательное и вращательное движение",
          en: "Kinematics of a rigid body; translation and rotation",
        },
        published: false,
      },
      {
        slug: "tezliklar-oniy-markazi",
        title: {
          uz: "Tekis shakl nuqtalarining tezligi; tezliklarning oniy markazi",
          ru: "Скорости точек плоской фигуры; мгновенный центр скоростей",
          en: "Velocities in plane motion; instantaneous centre of velocity",
        },
        published: false,
      },
      {
        slug: "tezlanishlar-oniy-markazi",
        title: {
          uz: "Tekis shakl nuqtalarining tezlanishi; tezlanishlarning oniy markazi",
          ru: "Ускорения точек плоской фигуры; мгновенный центр ускорений",
          en: "Accelerations in plane motion; instantaneous centre of acceleration",
        },
        published: false,
      },
      {
        slug: "qozgalmas-nuqta-atrofida-harakat",
        title: {
          uz: "Qattiq jismning qo'zg'almas nuqta atrofidagi harakati; Koriolis tezlanishi",
          ru: "Движение твёрдого тела вокруг неподвижной точки; ускорение Кориолиса",
          en: "Motion of a rigid body about a fixed point; Coriolis acceleration",
        },
        published: false,
      },
    ],
  },
  {
    slug: "plastinalar-nazariyasi",
    title: {
      uz: "Plastinalar nazariyasi",
      ru: "Теория пластин",
      en: "Theory of plates",
    },
    short: {
      uz: "Egilish, tebranish, ustuvorlik",
      ru: "Изгиб, колебания, устойчивость",
      en: "Bending, vibration, stability",
    },
    description: {
      uz:
        "Yupqa plastinalarning egilishi, tebranishi va ustuvorligi. " +
        "Qurilish, aerokosmik va mashinasozlik konstruksiyalari uchun asos.",
      ru:
        "Изгиб, колебания и устойчивость тонких пластин. Основа для " +
        "строительных, аэрокосмических и машиностроительных конструкций.",
      en:
        "Bending, vibration and stability of thin plates. The basis for " +
        "civil, aerospace and mechanical structures.",
    },
    topics: [
      {
        slug: "plastinalar-haqida-umumiy-malumot",
        title: {
          uz: "Plastinalar haqida umumiy ma'lumotlar; an'anaviy nazariya",
          ru: "Общие сведения о пластинах; классическая теория",
          en: "Introduction to plates; the classical theory",
        },
        published: false,
      },
      {
        slug: "izotrop-plastina-guk-qonuni",
        title: {
          uz: "Izotrop plastina uchun Guk qonuni; elastiklik moduli va Puasson koeffitsiyenti",
          ru: "Закон Гука для изотропной пластины; модуль упругости и коэффициент Пуассона",
          en: "Hooke's law for an isotropic plate; Young's modulus and Poisson's ratio",
        },
        published: false,
      },
      {
        slug: "deformatsiyalar-va-egilish-funksiyasi",
        title: {
          uz: "Egilishda deformatsiyalar va ularning egilish funksiyasi bilan bog'lanishi",
          ru: "Деформации при изгибе и их связь с функцией прогиба",
          en: "Strains in bending and their relation to the deflection function",
        },
        published: false,
      },
      {
        slug: "ichki-momentlar-va-kesuvchi-kuchlar",
        title: {
          uz: "Ichki momentlar, zo'riqishlar va kesuvchi kuchlarni kuchlanishlar orqali aniqlash",
          ru: "Определение внутренних моментов, усилий и перерезывающих сил через напряжения",
          en: "Internal moments, stress resultants and shear forces expressed through stresses",
        },
        published: false,
      },
      {
        slug: "sofi-jermen-tenglamasi",
        title: {
          uz: "Muvozanat tenglamalari; Sofi-Jermen tenglamasi; chegaraviy shartlar",
          ru: "Уравнения равновесия; уравнение Софи Жермен; граничные условия",
          en: "Equilibrium equations; the Sophie Germain equation; boundary conditions",
        },
        published: false,
      },
      {
        slug: "plastinalar-tebranishi",
        title: {
          uz: "Plastinalar tebranishi; Dalamber prinsipi; boshlang'ich-chegaraviy shartlar",
          ru: "Колебания пластин; принцип Даламбера; начально-краевые условия",
          en: "Vibration of plates; d'Alembert's principle; initial and boundary conditions",
        },
        published: false,
      },
      {
        slug: "variatsion-tenglamalar",
        title: {
          uz: "Ostrogradskiy–Gauss formulalari; kinetik va potensial energiya; variatsion tenglamalar",
          ru: "Формулы Остроградского–Гаусса; кинетическая и потенциальная энергия; вариационные уравнения",
          en: "Ostrogradsky–Gauss formulas; kinetic and potential energy; variational equations",
        },
        published: false,
      },
      {
        slug: "navye-usuli",
        title: {
          uz: "Yoyilma kuchlar ta'sirida egilish masalasini Navye usulida yechish",
          ru: "Решение задачи изгиба при распределённой нагрузке методом Навье",
          en: "Solving the bending problem under distributed load by Navier's method",
        },
        published: false,
      },
      {
        slug: "levi-usuli",
        title: {
          uz: "Turli chegaraviy shartlarda egilish masalasini Levi usulida yechish",
          ru: "Решение задачи изгиба при различных граничных условиях методом Леви",
          en: "Solving the bending problem under various boundary conditions by Lévy's method",
        },
        published: false,
      },
      {
        slug: "vlasov-kantorovich-usuli",
        title: {
          uz: "Egilish masalasini Vlasov–Kantorovich usulida yechish",
          ru: "Решение задачи изгиба методом Власова–Канторовича",
          en: "Solving the bending problem by the Vlasov–Kantorovich method",
        },
        published: false,
      },
      {
        slug: "bubnov-galyorkin-usuli",
        title: {
          uz: "Plastinalar egilishi uchun Bubnov–Galyorkin usuli",
          ru: "Метод Бубнова–Галёркина для изгиба пластин",
          en: "The Bubnov–Galerkin method for plate bending",
        },
        published: false,
      },
      {
        slug: "doiraviy-plastinalar",
        title: {
          uz: "Doiraviy plastinalar: Sofi-Jermen tenglamasi qutb koordinatalarida",
          ru: "Круглые пластины: уравнение Софи Жермен в полярных координатах",
          en: "Circular plates: the Sophie Germain equation in polar coordinates",
        },
        published: false,
      },
      {
        slug: "dinamik-variatsion-tenglamalar",
        title: {
          uz: "Dinamik masalalarda variatsion tenglamalar; xos chastota va bazis funksiyalar",
          ru: "Вариационные уравнения в динамических задачах; собственные частоты и базисные функции",
          en: "Variational equations in dynamic problems; natural frequencies and basis functions",
        },
        published: false,
      },
      {
        slug: "ritz-va-reley-ritz-usullari",
        title: {
          uz: "Dinamik Ritz usuli; xos chastotalar uchun Reley–Ritz usuli",
          ru: "Динамический метод Ритца; метод Рэлея–Ритца для собственных частот",
          en: "The dynamic Ritz method; the Rayleigh–Ritz method for natural frequencies",
        },
        published: false,
      },
      {
        slug: "plastinalar-ustuvorligi",
        title: {
          uz: "Plastinalar ustuvorligi; kritik siquvchi kuchlarni aniqlash",
          ru: "Устойчивость пластин; определение критических сжимающих сил",
          en: "Stability of plates; determination of critical compressive forces",
        },
        published: false,
      },
    ],
  },
];

/* ---------- yordamchi funksiyalar ---------- */

export function getSubject(slug: string): Subject | undefined {
  return subjects.find((s) => s.slug === slug);
}

export function getTopic(subjectSlug: string, topicSlug: string) {
  const subject = getSubject(subjectSlug);
  if (!subject) return undefined;
  const index = subject.topics.findIndex((t) => t.slug === topicSlug);
  if (index === -1) return undefined;
  return {
    subject,
    topic: subject.topics[index],
    index,
    prev: index > 0 ? subject.topics[index - 1] : undefined,
    next:
      index < subject.topics.length - 1 ? subject.topics[index + 1] : undefined,
  };
}

/** Faqat kontenti tayyor darslar — SSG uchun */
export function publishedParams() {
  return subjects.flatMap((s) =>
    s.topics
      .filter((t) => t.published)
      .map((t) => ({ subject: s.slug, topic: t.slug }))
  );
}

export function countPublished(subject: Subject) {
  return subject.topics.filter((t) => t.published).length;
}
