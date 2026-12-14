import type { TopicMaterial } from '../types/study';

export const SAMPLE_TOPIC: TopicMaterial = {
  id: 'sample_mitoxondriya_atf',
  title: 'Hujayra energiyasi: Mitoxondriya va ATF sintezi',
  sourceLabel: 'Namuna ma’ruza · Biologiya',
  createdAt: '2026-12-14T08:00:00.000Z',
  isSample: true,
  summary:
    "Eukariot hujayralarning barcha hayotiy jarayonlari — mushaklar qisqarishi, nerv impulslari o'tishi va moddalar almashinuvi — kimyoviy energiya hisobiga amalga oshadi. Bu energiyaning asosiy tashuvchisi adenozintrifosfat (ATF) molekulasi bo'lib, uning asosiy qismi mitoxondriya organellasida ishlab chiqariladi.\n\nMitoxondriya ikki qavat membranaga ega: silliq tashqi membrana va kristalar deb ataladigan burmalar hosil qiluvchi ichki membrana. Burmalar sirt maydonini kengaytirib, elektron transport zanjiri va ATF-sintaza fermentlari uchun keng joy yaratadi. Ichki bo'shliq — matriksda esa Krebs sikli fermentlari, xalqasimon DNK va ribosomalar joylashgan.",
  keyPoints: [
    "Glikoliz sitoplazmada kislorodsiz kechadi va 1 glyukoza molekulasidan 2 ta piruvat hamda 2 ta sof ATF beradi.",
    "Krebs sikli (limon kislota sikli) mitoxondriya matriksida boradi va NADH hamda FADH2 energiya tashuvchilarini hosil qiladi.",
    "Elektron transport zanjiri ichki membranada proton (H+) gradientini yaratadi.",
    "Oksidlovchi fosforlanish jarayonida ATF-sintaza protonlar oqimi hisobiga 30–32 ta ATF sintezlaydi.",
  ],
  terms: [
    {
      term: 'ATF (Adenozintrifosfat)',
      definition:
        "Hujayraning universal energiya valyutasi. Uning uchinchi fosfat bog'i uzilganda katta miqdorda energiya ajraladi.",
    },
    {
      term: 'Kristalar',
      definition:
        'Mitoxondriya ichki membranasining ichkariga bukilgan burmalari. Ular nafas olish zanjiri uchun yuzani bir necha baravar oshiradi.',
    },
    {
      term: 'Matriks',
      definition:
        "Mitoxondriyaning ichki suyuq muhiti. Bu yerda piruvat oksidlanishi va Krebs sikli reaksiyalari sodir bo'ladi.",
    },
    {
      term: 'Glikoliz',
      definition:
        "Glyukozaning 6 uglerodli molekulasini sitoplazmada ikki dona 3 uglerodli piruvatga parchalovchi dastlabki bosqich.",
    },
    {
      term: 'Proton gradienti',
      definition:
        "Mitoxondriya membranalararo bo'shlig'i va matriks o'rtasida H+ ionlari konsentratsiyasi farqi natijasida yuzaga keladigan elektrokimyoviy kuch.",
    },
    {
      term: 'ATF-sintaza',
      definition:
        "Protonlar oqimi energiyasidan foydalanib ADF va noorganik fosfatdan ATF hosil qiluvchi membrana fermenti.",
    },
  ],
  flashcards: [
    {
      id: 'fc_1',
      front: 'Mitoxondriyaning nechta membranasi bor va ular qanday farq qiladi?',
      back: "Ikki membranasi bor: tashqi membrana silliq va o'tkazuvchan; ichki membrana esa burmalar (kristalar) hosil qiladi va protonlar uchun o'tkazmaydi.",
    },
    {
      id: 'fc_2',
      front: 'Glikoliz hujayraning qaysi qismida sodir bo‘ladi?',
      back: 'Sitoplazmada (sitozolda) sodir bo‘ladi va kislorod ishtirokini talab qilmaydi.',
    },
    {
      id: 'fc_3',
      front: 'Krebs siklining asosiy natijasi nima?',
      back: "U karbonat angidrid (CO2) ajratadi hamda keyingi bosqich uchun NADH va FADH2 kofermentlarini elektronlar bilan to'ldiradi.",
    },
    {
      id: 'fc_4',
      front: 'Elektron transport zanjirida oxirgi elektron qabul qiluvchi modda nima?',
      back: 'Kislorod (O2). U elektronlar va protonlar bilan birikib suv (H2O) hosil qiladi.',
    },
    {
      id: 'fc_5',
      front: 'Kristalar nima uchun kerak?',
      back: "Ichki membrana yuzasini kengaytirib, bir vaqtning o'zida ko'proq elektron transport zanjiri va ATF-sintaza komplekslarini joylashtirish uchun.",
    },
    {
      id: 'fc_6',
      front: 'Mitoxondriya nega yarim avtonom organella hisoblanadi?',
      back: "Chunki uning matriksida o'zining xalqasimon DNKsi va 70S tipidagi ribosomalari mavjud.",
    },
    {
      id: 'fc_7',
      front: 'Kislorod yetishmasa hujayra energiyani qanday oladi?',
      back: "Anaerob sharoitda piruvat sut kislotasi (laktat) yoki etanolga aylanadi (achish), natijada atigi 2 ta ATF hosil bo'ladi.",
    },
    {
      id: 'fc_8',
      front: 'Xemiosmos nima?',
      back: "Membrana orqali H+ ionlari gradienti bo'ylab harakatlanib, ATF-sintaza yordamida ATF sintezlanish mexanizmi.",
    },
  ],
  questions: [
    {
      id: 'q_1',
      subtopic: 'Mitoxondriya tuzilishi',
      question:
        'Mitoxondriya ichki membranasining burmalari qanday nomlanadi va ularning vazifasi nima?',
      options: [
        "Tilakoidlar — yorug'lik energiyasini yutish",
        'Kristalar — ATF sintezi uchun sirt maydonini kengaytirish',
        'Sternalar — oqsillarni qadoqlash',
        'Mikronaychalar — hujayra shaklini saqlash',
      ],
      correctIndex: 1,
      explanation:
        "Mitoxondriya ichki membranasi kristalar deb ataluvchi burmalar hosil qiladi. Bu burmalar nafas olish zanjiri va ATF-sintaza joylashadigan yuzani kengaytiradi.",
    },
    {
      id: 'q_2',
      subtopic: 'Mitoxondriya tuzilishi',
      question:
        "Nima uchun mitoxondriya o'z oqsillarining bir qismini mustaqil sintez qila oladi?",
      options: [
        'Yadro membranasiga bevosita ulangani uchun',
        'Sitoplazmadan tayyor ATF olgani uchun',
        "Matriksida o'zining DNKsi va ribosomalari bo'lgani uchun",
        'Tashqi membranasi qalin bo‘lgani uchun',
      ],
      correctIndex: 2,
      explanation:
        "Mitoxondriya matriksida xalqasimon DNK va ribosomalar mavjud bo'lib, ular organellaga zarur bo'lgan ba'zi oqsillarni mustaqil sintezlash imkonini beradi.",
    },
    {
      id: 'q_3',
      subtopic: 'Glikoliz va Krebs sikli',
      question: 'Glikoliz jarayoni hujayraning qaysi qismida amalga oshadi?',
      options: [
        'Mitoxondriya matriksida',
        'Yadro ichida',
        'Sitoplazmada',
        'Golji apparatida',
      ],
      correctIndex: 2,
      explanation:
        "Glikoliz mitoxondriyadan tashqarida — hujayra sitoplazmasida sodir bo'ladi va kislorod ishtirokisiz kechadi.",
    },
    {
      id: 'q_4',
      subtopic: 'Glikoliz va Krebs sikli',
      question:
        'Bir dona glyukoza molekulasi glikolizda parchalanganda nechta piruvat molekulasi hosil bo‘ladi?',
      options: ['1 ta', '2 ta', '4 ta', '6 ta'],
      correctIndex: 1,
      explanation:
        '6 uglerodli bitta glyukoza molekulasi glikoliz oxirida ikki dona 3 uglerodli piruvat (piroüzum kislotasi) molekulasiga bo‘linadi.',
    },
    {
      id: 'q_5',
      subtopic: 'Glikoliz va Krebs sikli',
      question:
        'Krebs sikli davomida hosil bo‘ladigan NADH va FADH2 molekulalarining asosiy vazifasi nima?',
      options: [
        'Hujayra membranasini mustahkamlash',
        'Yuqori energiyali elektronlarni elektron transport zanjiriga yetkazish',
        'Glyukozani qayta tiklash',
        "Azotli asoslarni parchalash",
      ],
      correctIndex: 1,
      explanation:
        'NADH va FADH2 elektron tashuvchilari Krebs siklidan olgan elektronlarni ichki membranadagi elektron transport zanjiriga olib boradi.',
    },
    {
      id: 'q_6',
      subtopic: 'Elektron transport zanjiri',
      question:
        'Elektron transport zanjirining oxirida elektronlarni qaysi molekula qabul qiladi?',
      options: [
        'Karbonat angidrid (CO2)',
        'Piruvat',
        'Kislorod (O2)',
        'Sut kislotasi',
      ],
      correctIndex: 2,
      explanation:
        "Kislorod oxirgi elektron akseptori hisoblanadi. Agar kislorod bo'lmasa, elektron transport zanjiri to'xtab qoladi.",
    },
    {
      id: 'q_7',
      subtopic: 'Elektron transport zanjiri',
      question:
        "Elektron transport zanjiri ishlashi natijasida H+ protonlari qayerga to'planadi?",
      options: [
        "Mitoxondriyaning membranalararo bo'shlig'iga",
        'Sitoplazma chetiga',
        'Yadro qobig‘iga',
        'Lizosoma ichiga',
      ],
      correctIndex: 0,
      explanation:
        "Elektronlar harakati energiyasi protonlarni matriksdan membranalararo bo'shliqqa haydab, proton gradientini hosil qiladi.",
    },
    {
      id: 'q_8',
      subtopic: 'ATF sintaza va energiya',
      question:
        'ATF molekulasi tarkibidagi energiya asosan qayerda saqlanadi va qanday ajraladi?',
      options: [
        "Azotli asosning halqasi parchalanganda",
        'Fosfat guruhlari orasidagi makroergik bog‘ uzilganda',
        'Ribozaning shakli o‘zgarganda',
        'Suv molekulalari bug‘langanda',
      ],
      correctIndex: 1,
      explanation:
        'ATF dagi uchta fosfat guruhi orasidagi bog‘lar (ayniqsa oxirgi bog‘) gidroliz orqali uzilganda hujayra uchun tayyor energiya ajraladi.',
    },
    {
      id: 'q_9',
      subtopic: 'ATF sintaza va energiya',
      question:
        'ATF-sintaza fermenti ATF hosil qilish uchun qaysi kuchdan foydalanadi?',
      options: [
        "Yorug'lik fotonlaridan",
        'Protonlar (H+) elektrokimyoviy gradienti oqimidan',
        'Tashqi harorat ko‘tarilishidan',
        'Osmotik suv bosimidan',
      ],
      correctIndex: 1,
      explanation:
        "Membranalararo bo'shliqda to'plangan protonlar ATF-sintaza kanali orqali matriksga qaytganda ferment turbinasi aylanib, ADF dan ATF sintezlaydi.",
    },
    {
      id: 'q_10',
      subtopic: 'ATF sintaza va energiya',
      question:
        'Kislorodsiz (anaerob) sharoitda bitta glyukozadan jami nechta sof ATF hosil bo‘ladi?',
      options: ['Atigi 2 ta ATF', '18 ta ATF', '32 ta ATF', '38 ta ATF'],
      correctIndex: 0,
      explanation:
        'Kislorod bo‘lmaganda faqat glikoliz va achish bosqichlari ishlaydi, shuning uchun hujayra bor-yo‘g‘i 2 ta sof ATF oladi (aerob nafasda esa 30–32 ta).',
    },
  ],
  sourceContext:
    "Mavzu: Hujayra energiyasi: Mitoxondriya va ATF sintezi.\n1. Mitoxondriya eukariot hujayraning energiya stansiyasi bo'lib, ikki membranadan iborat: silliq tashqi membrana va kristalar (burmalar) hosil qiluvchi ichki membrana. Matriksda xalqasimon DNK, 70S ribosomalar va Krebs sikli fermentlari joylashgan.\n2. Hujayra nafas olishining 3 asosiy bosqichi: a) Glikoliz (sitoplazmada, kislorodsiz, 1 glyukozadan 2 piruvat va 2 sof ATF); b) Krebs sikli (matriksda, CO2 ajraladi, NADH va FADH2 hosil bo'ladi); c) Elektron transport zanjiri va oksidlovchi fosforlanish (ichki membranada, proton H+ gradienti membranalararo bo'shliqda hosil bo'ladi, oxirgi akseptor kislorod O2 bo'lib H2O hosil qiladi, ATF-sintaza xemiosmos orqali 30-32 ta ATF sintezlaydi). Anaerob sharoitda faqat 2 ta ATF olinadi.",
  suggestedQuestions: [
    "Kristalar bo'lmasa mitoxondriya ishiga qanday ta'sir qiladi?",
    'Glikoliz va Krebs siklining asosiy farqi nimada?',
    'Nima uchun kislorod yetishmasa odam tez charchaydi?',
  ],
};
