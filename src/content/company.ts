import type { ImageName } from './images'
import type { Fact, L, LList } from './types'
import type { TextBlock } from './services'

export type Figure = { value: L; label: L }

/** Not yet confirmed by Jinet. Change to verified: true one by one as they are. */
const unconfirmed = <T,>(value: T): Fact<T> => ({ value, verified: false })
const same = (text: string): L => ({ en: text, ar: text })

export const company = {
  contact: {
    address: {
      en: 'Industrial Zone, Lot 5, Sheraton Heliopolis Housing, Cairo, Egypt',
      ar: 'المنطقة الصناعية، قطعة 5، مساكن شيراتون هليوبوليس، القاهرة، مصر',
    },
    phone: '+202 2265 9000',
    fax: '+202 2678 5920',
    email: 'info@jinet.com',
    hours: { en: 'Sunday to Thursday, 9:00 to 17:00', ar: 'الأحد إلى الخميس، من 9:00 إلى 17:00' },
  },

  hero: {
    title: { en: 'A fully fledged operation across the Egyptian culture.', ar: 'عمليات زراعية متكاملة تمتد عبر أرض مصر وثقافتها.' },
    text: {
      en: 'We turn underused desert into fertile, productive farms for Egypt’s food security.',
      ar: 'نحوّل الأراضي غير المستغلة إلى مزارع خصبة منتجة تدعم الأمن الغذائي لمصر.',
    },
    image: 'zip-pivots-sunset' as ImageName,
  },

  figures: [
    unconfirmed<Figure>({ value: same('12,000+'), label: { en: 'feddans reclaimed', ar: 'فدان مستصلح' } }),
    unconfirmed<Figure>({ value: same('8'), label: { en: 'farms', ar: 'مزارع' } }),
    unconfirmed<Figure>({ value: same('150,000'), label: { en: 'tons produced a year', ar: 'طن إنتاج سنوي' } }),
    unconfirmed<Figure>({ value: same('20+'), label: { en: 'export markets', ar: 'سوقًا للتصدير' } }),
    unconfirmed<Figure>({ value: same('1,500+'), label: { en: 'employees', ar: 'موظف' } }),
  ],

  about: {
    title: { en: 'Growing Egypt’s future, one feddan at a time.', ar: 'نزرع مستقبل مصر، فدانًا بعد فدان.' },
    text: {
      en: 'Jinet Agriculture Corporation specialises in land reclamation: transforming underused land into fertile areas through soil enhancement and irrigation. Our work extends to food processing and to local and international distribution, supporting food security, economic growth and the environment.',
      ar: 'تتخصص جينيت – مؤسسة زراعية في استصلاح الأراضي وتحويل غير المستغل منها إلى مساحات خصبة عبر تحسين التربة وتطوير أنظمة الري. ويمتد عملنا ليشمل التصنيع الغذائي والتوزيع المحلي والدولي، بما يدعم الأمن الغذائي والنمو الاقتصادي والبيئة.',
    },
    image: 'zip-agronomist' as ImageName,
  },

  overview: {
    title: { en: 'Rooted in Egypt. Growing for the future.', ar: 'جذورنا في مصر. ونموّنا من أجل المستقبل.' },
    intro: {
      en: 'A Hassan Allam Holding company advancing sustainable agriculture and innovative land management in Egypt.',
      ar: 'إحدى شركات مجموعة حسن علام القابضة، تطوّر الزراعة المستدامة والإدارة المبتكرة للأراضي في مصر.',
    },
    body: {
      en: [
        'Jinet Agriculture Corporation is committed to advancing sustainable agricultural practices and innovative land management. We specialise in land reclamation, transforming underutilised land into fertile areas through soil enhancement and irrigation development.',
        'Our approach covers the full value chain: land reclamation, soil enhancement and irrigation development, modern farming, food processing, and local and international distribution.',
        'Together, these capabilities contribute to food security, economic growth and environmental sustainability.',
      ],
      ar: [
        'تلتزم جينيت – مؤسسة زراعية بتطوير ممارسات زراعية مستدامة وأساليب مبتكرة لإدارة الأراضي. نتخصص في استصلاح الأراضي وتحويل غير المستغل منها إلى مساحات خصبة عبر تحسين التربة وتطوير أنظمة الري.',
        'يغطي نهجنا سلسلة القيمة بالكامل: استصلاح الأراضي، وتحسين التربة وتطوير الري، والزراعة الحديثة، والتصنيع الغذائي، والتوزيع المحلي والدولي.',
        'وتسهم هذه القدرات مجتمعة في الأمن الغذائي والنمو الاقتصادي والاستدامة البيئية.',
      ],
    } satisfies LList,
  },

  parent: {
    url: 'https://www.hassanallam.com',
    title: { en: 'Part of Hassan Allam Holding', ar: 'جزء من مجموعة حسن علام القابضة' },
    text: {
      en: 'Jinet is a subsidiary of Hassan Allam Holding, one of the leading engineering, construction and infrastructure groups in Egypt and the region. The Group’s engineering heritage, financial strength and long-term outlook give Jinet the foundation to build agriculture at scale.',
      ar: 'جينيت شركة تابعة لمجموعة حسن علام القابضة، إحدى المجموعات الرائدة في الهندسة والمقاولات والبنية التحتية في مصر والمنطقة. ويمنح الإرث الهندسي للمجموعة وقوتها المالية ورؤيتها طويلة الأمد جينيت الأساس لبناء زراعة واسعة النطاق.',
    },
  },

  vision: {
    en: 'To be Egypt’s benchmark for sustainable, large-scale agriculture, turning land into lasting value for the nation.',
    ar: 'أن نكون النموذج المرجعي في مصر للزراعة المستدامة واسعة النطاق، وأن نحوّل الأرض إلى قيمة دائمة للوطن.',
  },
  mission: {
    en: 'To transform land use and promote modern, efficient farming practices that strengthen food security, create jobs and protect natural resources.',
    ar: 'تطوير استخدام الأراضي ونشر ممارسات زراعية حديثة وفعالة تعزز الأمن الغذائي وتخلق فرص العمل وتحافظ على الموارد الطبيعية.',
  },
  values: [
    { title: { en: 'Sustainability', ar: 'الاستدامة' }, text: { en: 'We manage soil, water and communities for the long term.', ar: 'ندير التربة والمياه والمجتمعات برؤية طويلة الأمد.' } },
    { title: { en: 'Premium quality', ar: 'الجودة الفائقة' }, text: { en: 'Every product meets the standards we would want on our own table.', ar: 'كل منتج يرقى إلى المعايير التي نرتضيها لموائدنا.' } },
    { title: { en: 'Authenticity', ar: 'الأصالة' }, text: { en: 'Proudly Egyptian, transparent and true to our roots.', ar: 'مصريون بفخر، نعمل بشفافية ونبقى أوفياء لجذورنا.' } },
    { title: { en: 'Excellence', ar: 'التميّز' }, text: { en: 'Exemplifying excellence and superiority in every aspect.', ar: 'نموذج للتميّز والريادة في كل التفاصيل.' } },
    { title: { en: 'Innovation', ar: 'الابتكار' }, text: { en: 'Applying modern science and technology to age-old land.', ar: 'نطبق العلم والتكنولوجيا الحديثة على أرض عريقة.' } },
  ] satisfies TextBlock[],

  milestones: [
    { year: 2015, title: { en: 'Jinet is founded', ar: 'تأسيس جينيت' }, text: { en: 'Established as the agriculture arm of Hassan Allam Holding.', ar: 'تأسست ذراعًا زراعيًا لمجموعة حسن علام القابضة.' } },
    { year: 2018, title: { en: 'First reclamation project', ar: 'أول مشروع استصلاح' }, text: { en: 'Work begins on our first desert reclamation site.', ar: 'بدء العمل في أول موقع لاستصلاح الأراضي الصحراوية.' } },
    { year: 2020, title: { en: 'First export season', ar: 'أول موسم تصدير' }, text: { en: 'Citrus shipped to Gulf and European customers.', ar: 'شحن الموالح إلى عملاء في الخليج وأوروبا.' } },
    { year: 2022, title: { en: 'Processing and distribution', ar: 'التصنيع والتوزيع' }, text: { en: 'Pack-house and export hub come online.', ar: 'تشغيل محطة التعبئة ومركز التصدير.' } },
    { year: 2024, title: { en: 'New brand identity', ar: 'هوية مؤسسية جديدة' }, text: { en: 'Jinet introduces its new brand and Jinet Organics.', ar: 'إطلاق الهوية الجديدة وعلامة جينيت أورجانيكس.' } },
  ].map(unconfirmed),

  certifications: [
    { title: same('GlobalG.A.P.'), text: { en: 'Good agricultural practice', ar: 'الممارسات الزراعية الجيدة' } },
    { title: same('ISO 22000'), text: { en: 'Food-safety management', ar: 'إدارة سلامة الغذاء' } },
    { title: same('ISO 14001'), text: { en: 'Environmental management', ar: 'الإدارة البيئية' } },
    { title: same('HACCP'), text: { en: 'Hazard analysis in processing', ar: 'تحليل المخاطر في التصنيع' } },
  ].map(unconfirmed),

  journey: [
    { title: { en: 'Survey and soil analysis', ar: 'المسح وتحليل التربة' }, text: { en: 'Topography, soil and groundwater studies define the land’s potential.', ar: 'دراسات الطبوغرافيا والتربة والمياه الجوفية تحدد إمكانات الأرض.' } },
    { title: { en: 'Land preparation', ar: 'تجهيز الأرض' }, text: { en: 'Clearing, levelling and access roads make the site farm-ready.', ar: 'التطهير والتسوية وشق الطرق لتصبح الأرض جاهزة للزراعة.' } },
    { title: { en: 'Soil enhancement', ar: 'تحسين التربة' }, text: { en: 'Organic matter and amendments build lasting fertility.', ar: 'المادة العضوية والمحسّنات تبني خصوبة دائمة.' } },
    { title: { en: 'Irrigation systems', ar: 'أنظمة الري' }, text: { en: 'Wells, drip lines and pivots deliver water efficiently.', ar: 'آبار وخطوط تنقيط وري محوري توصل المياه بكفاءة.' } },
    { title: { en: 'Cultivation', ar: 'الزراعة' }, text: { en: 'Certified seed, precision agronomy and integrated pest management.', ar: 'تقاوٍ معتمدة وزراعة دقيقة ومكافحة متكاملة للآفات.' } },
    { title: { en: 'Harvest and processing', ar: 'الحصاد والتصنيع' }, text: { en: 'Picked at peak quality, graded and packed in our pack-houses.', ar: 'قطف في ذروة الجودة ثم تدريج وتعبئة في محطاتنا.' } },
    { title: { en: 'Distribution', ar: 'التوزيع' }, text: { en: 'Delivered to markets across Egypt and around the world.', ar: 'توصيل إلى الأسواق في مصر وحول العالم.' } },
  ] satisfies TextBlock[],

  sustainability: {
    intro: {
      en: 'Sustainable agriculture is not a programme at Jinet. It is how we farm.',
      ar: 'الزراعة المستدامة في جينيت ليست برنامجًا؛ إنها طريقتنا في الزراعة.',
    },
    commitment: {
      en: 'Every feddan we reclaim is managed for the long term: for the soil, the water and the people who depend on it.',
      ar: 'كل فدان نستصلحه نديره برؤية طويلة الأمد، من أجل التربة والمياه والناس الذين يعتمدون عليها.',
    },
    approach: {
      en: 'From efficient irrigation and soil enhancement to waste reduction in processing and fair, safe jobs, sustainability is built into every stage of our value chain.',
      ar: 'من الري الفعال وتحسين التربة إلى تقليل الفاقد في التصنيع وتوفير فرص عمل عادلة وآمنة، الاستدامة جزء أصيل من كل مرحلة في سلسلة القيمة لدينا.',
    },
    pillars: [
      { title: { en: 'Water efficiency', ar: 'كفاءة استخدام المياه' }, text: { en: 'Drip and pivot irrigation, soil-moisture sensing and scheduled watering save every possible drop.', ar: 'الري بالتنقيط والري المحوري واستشعار رطوبة التربة وجدولة الري توفّر كل قطرة ممكنة.' } },
      { title: { en: 'Soil health', ar: 'صحة التربة' }, text: { en: 'Organic matter, rotation and continuous testing build living, fertile soil.', ar: 'المادة العضوية والدورة الزراعية والتحاليل المستمرة تبني تربة حيّة وخصبة.' } },
      { title: { en: 'Food security', ar: 'الأمن الغذائي' }, text: { en: 'More productive land means more local food and less dependence on imports.', ar: 'أراضٍ منتجة أكثر تعني غذاءً محليًا أوفر واعتمادًا أقل على الاستيراد.' } },
      { title: { en: 'Community and jobs', ar: 'المجتمع وفرص العمل' }, text: { en: 'Our farms create skilled rural jobs and train the next generation of farmers.', ar: 'تخلق مزارعنا فرص عمل ماهرة في الريف وتدرّب الجيل القادم من المزارعين.' } },
    ] satisfies TextBlock[],
    figures: [
      unconfirmed<Figure>({ value: same('40%'), label: { en: 'less water than flood irrigation', ar: 'مياه أقل مقارنة بالري بالغمر' } }),
      unconfirmed<Figure>({ value: same('12,000+'), label: { en: 'feddans brought into production', ar: 'فدان دخل مرحلة الإنتاج' } }),
      unconfirmed<Figure>({ value: same('1,500+'), label: { en: 'jobs supported', ar: 'فرصة عمل' } }),
    ],
  },

  partnership: {
    title: { en: 'Let’s grow together', ar: 'لننمو معًا' },
    text: {
      en: 'Partner with Jinet on land reclamation, cultivation, processing or export supply. We bring the land, the know-how and the scale.',
      ar: 'شارك جينيت في استصلاح الأراضي أو الزراعة أو التصنيع أو التوريد للتصدير؛ نحن نوفّر الأرض والخبرة والقدرة على التوسع.',
    },
  },

  careers: {
    title: { en: 'Grow with us.', ar: 'انمُ معنا.' },
    intro: {
      en: 'Join agronomists, engineers, operators and business teams building the future of Egyptian agriculture.',
      ar: 'انضم إلى مهندسين زراعيين ومهندسين وفنيين وفرق أعمال يصنعون مستقبل الزراعة المصرية.',
    },
    why: {
      en: 'At Jinet, your work is visible in every field we reclaim and every harvest we ship. We offer meaningful careers across agronomy, engineering, operations, processing, logistics and corporate functions, with the training and stability of a Hassan Allam Holding company.',
      ar: 'في جينيت، يظهر أثر عملك في كل حقل نستصلحه وكل حصاد نشحنه. نوفر مسارات مهنية هادفة في الهندسة الزراعية والهندسة والعمليات والتصنيع والخدمات اللوجستية والإدارات المركزية، مع التدريب والاستقرار اللذين توفرهما شركات مجموعة حسن علام القابضة.',
    },
    reasons: [
      { title: { en: 'Purpose you can see', ar: 'أثر تراه بعينك' }, text: { en: 'Watch desert become farmland, and know you helped feed a nation.', ar: 'شاهد الصحراء تتحول إلى أرض زراعية، واعلم أنك أسهمت في إطعام وطن.' } },
      { title: { en: 'Learn in the field', ar: 'تعلّم في الميدان' }, text: { en: 'Hands-on training in modern irrigation, agronomy and food processing.', ar: 'تدريب عملي على الري الحديث وعلوم المحاصيل والتصنيع الغذائي.' } },
      { title: { en: 'Backed by a leader', ar: 'بدعم من رائد' }, text: { en: 'The stability and reach of Hassan Allam Holding.', ar: 'استقرار مجموعة حسن علام القابضة وانتشارها.' } },
      { title: { en: 'Grow your career', ar: 'طوّر مسيرتك المهنية' }, text: { en: 'Clear paths across farms, plants, logistics and corporate roles.', ar: 'مسارات واضحة عبر المزارع والمصانع والخدمات اللوجستية والإدارات المركزية.' } },
    ] satisfies TextBlock[],
  },
}
