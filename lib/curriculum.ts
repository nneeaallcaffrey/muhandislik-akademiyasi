/**
 * O'quv dasturi — butun navigatsiyaning yagona manbasi.
 *
 * Yangi dars qo'shish tartibi:
 *   1. Shu yerda `published: true` qilinadi
 *   2. /content/uz/<fan-slug>/<dars-slug>.mdx fayli yaratiladi
 * Boshqa hech narsa o'zgartirilmaydi — navigatsiya o'zi yangilanadi.
 */

export type Topic = {
  slug: string;
  title: string;
  published: boolean;
  prerequisites?: string[];
};

export type Subject = {
  slug: string;
  title: string;
  short: string;
  description: string;
  topics: Topic[];
};

export const subjects: Subject[] = [
  {
    slug: "nazariy-mexanika",
    title: "Nazariy mexanika",
    short: "Statika va kinematika",
    description:
      "Kuchlar sistemasi, muvozanat shartlari va jismlar harakatining " +
      "geometriyasi. Barcha muhandislik yo'nalishlari uchun poydevor.",
    topics: [
      {
        slug: "boglanishlar-va-reaksiyalar",
        title: "Bog'lanishlar va ularning reaksiyalari; statika aksiomalari",
        published: false,
      },
      {
        slug: "kesishuvchi-kuchlar-muvozanati",
        title:
          "Bir nuqtada kesishuvchi kuchlar sistemasining muvozanati; uch kuch teoremasi",
        published: true,
        prerequisites: ["boglanishlar-va-reaksiyalar"],
      },
      {
        slug: "kuch-momenti",
        title: "Kuchning nuqtaga va o'qqa nisbatan momenti",
        published: false,
      },
      { slug: "juft-kuch", title: "Juft kuch; juft kuch momenti", published: false },
      {
        slug: "kuchlarni-bir-nuqtaga-keltirish",
        title:
          "Fazoda ixtiyoriy joylashgan kuchlarni bir nuqtaga keltirish; keltirish invariantlari",
        published: false,
      },
      {
        slug: "yassi-kuchlar-muvozanati",
        title: "Tekislikda joylashgan kuchlar sistemasining muvozanat shartlari",
        published: false,
      },
      {
        slug: "fazoviy-kuchlar-muvozanati",
        title: "Fazoviy kuchlar sistemasining muvozanat shartlari",
        published: false,
      },
      {
        slug: "ogirlik-markazi",
        title: "Parallel kuchlar markazi; og'irlik markazi",
        published: false,
      },
      {
        slug: "sirpanishdagi-ishqalanish",
        title: "Sirpanishdagi ishqalanish; Kulon qonuni",
        published: false,
      },
      {
        slug: "fermalar-hisobi",
        title: "Fermalar hisobi: tugun va Ritter usullari",
        published: false,
      },
      {
        slug: "nuqta-kinematikasi",
        title: "Nuqta kinematikasi; harakatning berilish usullari; traektoriya",
        published: false,
      },
      {
        slug: "tezlik-va-tezlanish",
        title: "Moddiy nuqtaning tezligi va tezlanishi",
        published: false,
      },
      {
        slug: "egri-chiziqli-koordinatalar",
        title: "Egri chiziqli koordinatalarda tezlik va tezlanish",
        published: false,
      },
      {
        slug: "qattiq-jism-kinematikasi",
        title: "Qattiq jism kinematikasi; ilgarilanma va aylanma harakat",
        published: false,
      },
      {
        slug: "tezliklar-oniy-markazi",
        title: "Tekis shakl nuqtalarining tezligi; tezliklarning oniy markazi",
        published: false,
      },
      {
        slug: "tezlanishlar-oniy-markazi",
        title: "Tekis shakl nuqtalarining tezlanishi; tezlanishlarning oniy markazi",
        published: false,
      },
      {
        slug: "qozgalmas-nuqta-atrofida-harakat",
        title:
          "Qattiq jismning qo'zg'almas nuqta atrofidagi harakati; Koriolis tezlanishi",
        published: false,
      },
    ],
  },
  {
    slug: "plastinalar-nazariyasi",
    title: "Plastinalar nazariyasi",
    short: "Egilish, tebranish, ustuvorlik",
    description:
      "Yupqa plastinalarning egilishi, tebranishi va ustuvorligi. " +
      "Qurilish, aerokosmik va mashinasozlik konstruksiyalari uchun asos.",
    topics: [
      {
        slug: "plastinalar-haqida-umumiy-malumot",
        title: "Plastinalar haqida umumiy ma'lumotlar; an'anaviy nazariya",
        published: false,
      },
      {
        slug: "izotrop-plastina-guk-qonuni",
        title:
          "Izotrop plastina uchun Guk qonuni; elastiklik moduli va Puasson koeffitsiyenti",
        published: false,
      },
      {
        slug: "deformatsiyalar-va-egilish-funksiyasi",
        title:
          "Egilishda deformatsiyalar va ularning egilish funksiyasi bilan bog'lanishi",
        published: false,
      },
      {
        slug: "ichki-momentlar-va-kesuvchi-kuchlar",
        title:
          "Ichki momentlar, zo'riqishlar va kesuvchi kuchlarni kuchlanishlar orqali aniqlash",
        published: false,
      },
      {
        slug: "sofi-jermen-tenglamasi",
        title:
          "Muvozanat tenglamalari; Sofi-Jermen tenglamasi; chegaraviy shartlar",
        published: false,
      },
      {
        slug: "plastinalar-tebranishi",
        title:
          "Plastinalar tebranishi; Dalamber prinsipi; boshlang'ich-chegaraviy shartlar",
        published: false,
      },
      {
        slug: "variatsion-tenglamalar",
        title:
          "Ostrogradskiy–Gauss formulalari; kinetik va potensial energiya; variatsion tenglamalar",
        published: false,
      },
      {
        slug: "navye-usuli",
        title: "Yoyilma kuchlar ta'sirida egilish masalasini Navye usulida yechish",
        published: false,
      },
      {
        slug: "levi-usuli",
        title: "Turli chegaraviy shartlarda egilish masalasini Levi usulida yechish",
        published: false,
      },
      {
        slug: "vlasov-kantorovich-usuli",
        title: "Egilish masalasini Vlasov–Kantorovich usulida yechish",
        published: false,
      },
      {
        slug: "bubnov-galyorkin-usuli",
        title: "Plastinalar egilishi uchun Bubnov–Galyorkin usuli",
        published: false,
      },
      {
        slug: "doiraviy-plastinalar",
        title:
          "Doiraviy plastinalar: Sofi-Jermen tenglamasi qutb koordinatalarida",
        published: false,
      },
      {
        slug: "dinamik-variatsion-tenglamalar",
        title:
          "Dinamik masalalarda variatsion tenglamalar; xos chastota va bazis funksiyalar",
        published: false,
      },
      {
        slug: "ritz-va-reley-ritz-usullari",
        title: "Dinamik Ritz usuli; xos chastotalar uchun Reley–Ritz usuli",
        published: false,
      },
      {
        slug: "plastinalar-ustuvorligi",
        title: "Plastinalar ustuvorligi; kritik siquvchi kuchlarni aniqlash",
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
