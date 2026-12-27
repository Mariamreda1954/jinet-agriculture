import type { ImageName } from './images'
import type { Fact, L, LList } from './types'

export type TextBlock = { title: L; text: L }
export type Question = { question: L; answer: L }
export type Service = {
  slug: string
  title: L
  summary: L
  /** Longer line for the services list. */
  detail: L
  overview: LList
  /** Only where Jinet has supplied the reason; the section is left out otherwise. */
  why?: LList
  steps: TextBlock[]
  technologies: LList
  benefits: TextBlock[]
  faq: Question[]
  /** Questions whose answers Jinet must confirm. */
  claims?: Fact<Question>[]
  image: ImageName
  gallery: ImageName[]
}

export const services: Service[] = [
  {
    slug: 'land-reclamation',
    title: { en: 'Land Reclamation', ar: 'استصلاح الأراضي' },
    summary: {
      en: 'Transforming underutilised desert land into fertile, productive farmland.',
      ar: 'نحوّل الأراضي الصحراوية غير المستغلة إلى أراضٍ زراعية خصبة ومنتجة.',
    },
    detail: {
      en: 'Our core specialty: we survey, level, prepare and rehabilitate raw land so it can sustain profitable, long-term agriculture.',
      ar: 'تخصصنا الأساسي: نمسح الأرض ونسوّيها ونجهّزها ونعيد تأهيلها لتصبح قادرة على دعم زراعة مستدامة ومربحة.',
    },
    overview: {
      en: [
        'Land reclamation is where every Jinet farm begins. We take underutilised desert and marginal land and transform it into fertile, productive acreage through a disciplined programme of surveying, soil enhancement and irrigation development.',
        'Our teams manage the full cycle — from feasibility and soil analysis to land levelling, infrastructure and first planting — so that every reclaimed feddan is ready for sustainable, commercial agriculture.',
      ],
      ar: [
        'يبدأ كل مشروع لجينيت باستصلاح الأرض. نأخذ الأراضي الصحراوية والهامشية غير المستغلة ونحوّلها إلى مساحات خصبة منتجة عبر برنامج منضبط من المسح وتحسين التربة وتطوير الري.',
        'تدير فرقنا الدورة كاملة؛ من دراسات الجدوى وتحليل التربة إلى تسوية الأرض والبنية التحتية وأول زراعة، ليصبح كل فدان مستصلح جاهزًا لزراعة تجارية مستدامة.',
      ],
    },
    why: {
      en: [
        'Egypt’s cultivated area is a small fraction of its total land. Responsible reclamation expands the agricultural base, strengthens national food security and creates jobs in new rural communities.',
      ],
      ar: [
        'لا تمثل المساحة المزروعة في مصر سوى جزء صغير من إجمالي أراضيها. ويوسّع الاستصلاح المسؤول القاعدة الزراعية ويعزز الأمن الغذائي ويخلق فرص عمل في مجتمعات ريفية جديدة.',
      ],
    },
    steps: [
      {
        title: { en: 'Survey & soil analysis', ar: 'المسح وتحليل التربة' },
        text: {
          en: 'Topographic, soil and water studies define what the land can become.',
          ar: 'دراسات طبوغرافية وللتربة والمياه تحدد إمكانات الأرض.',
        },
      },
      {
        title: { en: 'Land preparation', ar: 'تجهيز الأرض' },
        text: {
          en: 'Clearing, levelling and access roads prepare the site for farming.',
          ar: 'التطهير والتسوية وشق الطرق لتهيئة الموقع للزراعة.',
        },
      },
      {
        title: { en: 'Soil enhancement', ar: 'تحسين التربة' },
        text: {
          en: 'Organic matter and amendments build fertility from the ground up.',
          ar: 'المادة العضوية والمحسّنات تبني الخصوبة من الأساس.',
        },
      },
      {
        title: { en: 'Irrigation systems', ar: 'أنظمة الري' },
        text: {
          en: 'Wells, pipelines and drip or pivot networks bring water efficiently.',
          ar: 'آبار وخطوط وشبكات تنقيط أو ري محوري توصل المياه بكفاءة.',
        },
      },
      {
        title: { en: 'First cultivation', ar: 'الزراعة الأولى' },
        text: { en: 'Pioneer crops stabilise the soil and start production.', ar: 'محاصيل رائدة تثبّت التربة وتبدأ الإنتاج.' },
      },
    ],
    technologies: {
      en: ['GPS laser land levelling', 'Satellite & drone surveys', 'Soil and water laboratory analysis', 'Groundwater studies'],
      ar: [
        'تسوية الأراضي بالليزر وGPS',
        'المسح بالأقمار الصناعية والطائرات المسيّرة',
        'التحليل المعملي للتربة والمياه',
        'دراسات المياه الجوفية',
      ],
    },
    benefits: [
      {
        title: { en: 'More productive land', ar: 'أراضٍ أكثر إنتاجًا' },
        text: {
          en: 'Each project adds new cultivated area to Egypt’s agricultural base.',
          ar: 'يضيف كل مشروع مساحة مزروعة جديدة إلى القاعدة الزراعية لمصر.',
        },
      },
      {
        title: { en: 'Long-term fertility', ar: 'خصوبة طويلة الأمد' },
        text: { en: 'Soil is managed for decades of production, not one season.', ar: 'ندير التربة لعقود من الإنتاج لا لموسم واحد.' },
      },
      {
        title: { en: 'New communities', ar: 'مجتمعات جديدة' },
        text: { en: 'Reclaimed land creates rural jobs and services.', ar: 'تخلق الأراضي المستصلحة وظائف وخدمات في الريف.' },
      },
    ],
    faq: [
      {
        question: { en: 'What size of land do you work with?', ar: 'ما حجم الأراضي التي تعملون عليها؟' },
        answer: { en: 'From a few hundred to several thousand feddans.', ar: 'من بضع مئات إلى عدة آلاف من الأفدنة.' },
      },
      {
        question: { en: 'How long does reclamation take?', ar: 'كم يستغرق الاستصلاح؟' },
        answer: {
          en: 'Typically 12–24 months from survey to first harvest, depending on soil and water.',
          ar: 'عادةً من 12 إلى 24 شهرًا من المسح حتى أول حصاد بحسب التربة والمياه.',
        },
      },
      {
        question: { en: 'Do you partner with landowners?', ar: 'هل تتشاركون مع ملاك الأراضي؟' },
        answer: {
          en: 'Yes — we offer partnership and management models. Contact us to discuss.',
          ar: 'نعم، نقدم نماذج للشراكة والإدارة. تواصل معنا للنقاش.',
        },
      },
    ],
    image: 'tractor-plough',
    gallery: ['farm-mint-field-wide', 'farm-pivot-sunrise-field', 'farm-mint-field-rows', 'desert'],
  },
  {
    slug: 'soil-enhancement',
    title: { en: 'Soil Enhancement', ar: 'تحسين التربة' },
    summary: {
      en: 'Building living, fertile soil through science-led amendment and testing.',
      ar: 'نبني تربة حيّة وخصبة عبر محسّنات واختبارات قائمة على العلم.',
    },
    detail: {
      en: 'Continuous soil testing, organic matter and tailored amendments turn sandy, saline soils into a healthy growing medium.',
      ar: 'التحليل المستمر للتربة والمادة العضوية والمحسّنات المصممة خصيصًا تحوّل التربة الرملية والملحية إلى وسط زراعي صحي.',
    },
    overview: {
      en: [
        'Healthy soil is the foundation of premium produce. Our agronomists analyse every block for texture, salinity, pH and nutrients, then design an enhancement plan that builds fertility year after year.',
        'We combine compost and organic matter, gypsum and mineral amendments, green manures and crop rotation to improve structure and water-holding capacity.',
      ],
      ar: [
        'التربة الصحية هي أساس المنتجات الفاخرة. يحلل مهندسونا الزراعيون كل قطعة من حيث القوام والملوحة ودرجة الحموضة والعناصر الغذائية، ثم يضعون خطة تحسين تبني الخصوبة عامًا بعد عام.',
        'نجمع بين السماد العضوي والمادة العضوية والجبس والمحسّنات المعدنية والسماد الأخضر والدورة الزراعية لتحسين بنية التربة وقدرتها على الاحتفاظ بالمياه.',
      ],
    },
    steps: [
      {
        title: { en: 'Sampling', ar: 'أخذ العينات' },
        text: { en: 'Grid-based soil sampling across every block.', ar: 'عينات شبكية من كل قطعة أرض.' },
      },
      {
        title: { en: 'Laboratory analysis', ar: 'التحليل المعملي' },
        text: { en: 'Texture, salinity, pH, organic matter and nutrients.', ar: 'القوام والملوحة والحموضة والمادة العضوية والعناصر.' },
      },
      {
        title: { en: 'Amendment plan', ar: 'خطة التحسين' },
        text: { en: 'Tailored compost, gypsum and mineral inputs.', ar: 'سماد عضوي وجبس ومدخلات معدنية مصممة خصيصًا.' },
      },
      {
        title: { en: 'Monitoring', ar: 'المتابعة' },
        text: { en: 'Seasonal re-testing to track progress.', ar: 'إعادة التحليل كل موسم لقياس التقدم.' },
      },
    ],
    technologies: {
      en: ['Soil laboratory testing', 'Compost production', 'Green manure & cover crops', 'Salinity management'],
      ar: ['تحاليل معملية للتربة', 'إنتاج السماد العضوي', 'السماد الأخضر ومحاصيل التغطية', 'إدارة الملوحة'],
    },
    benefits: [
      {
        title: { en: 'Higher yields', ar: 'إنتاجية أعلى' },
        text: { en: 'Fertile soil produces more and better produce.', ar: 'التربة الخصبة تنتج أكثر وأفضل.' },
      },
      {
        title: { en: 'Water savings', ar: 'توفير المياه' },
        text: { en: 'Improved structure holds moisture longer.', ar: 'البنية المحسّنة تحتفظ بالرطوبة لفترة أطول.' },
      },
      {
        title: { en: 'Resilience', ar: 'قدرة على الصمود' },
        text: { en: 'Living soil resists stress and disease.', ar: 'التربة الحيّة تقاوم الإجهاد والأمراض.' },
      },
    ],
    faq: [
      {
        question: { en: 'Can saline soils be improved?', ar: 'هل يمكن تحسين التربة الملحية؟' },
        answer: { en: 'Yes — through leaching, gypsum and good drainage design.', ar: 'نعم، عبر الغسيل والجبس وتصميم صرف جيد.' },
      },
      {
        question: { en: 'Do you use organic inputs?', ar: 'هل تستخدمون مدخلات عضوية؟' },
        answer: { en: 'Wherever possible, alongside precise mineral nutrition.', ar: 'كلما أمكن، إلى جانب تغذية معدنية دقيقة.' },
      },
    ],
    image: 'soil-handful',
    gallery: ['soil-seedling', 'soil-planting', 'soil-garden', 'drip-seedling'],
  },
  {
    slug: 'irrigation-development',
    title: { en: 'Irrigation Development', ar: 'تطوير أنظمة الري' },
    summary: {
      en: 'Efficient drip and pivot systems that make every drop count.',
      ar: 'أنظمة ري بالتنقيط ومحورية عالية الكفاءة تجعل لكل قطرة قيمة.',
    },
    detail: {
      en: 'We design, build and operate modern irrigation networks — from wells and reservoirs to drip lines, pivots and smart scheduling.',
      ar: 'نصمم شبكات ري حديثة وننفذها ونشغّلها؛ من الآبار والخزانات إلى خطوط التنقيط والري المحوري والجدولة الذكية.',
    },
    overview: {
      en: [
        'Water is the most precious input on reclaimed land. We engineer irrigation systems that deliver exactly what each crop needs — no more, no less.',
        'From groundwater studies and well drilling to reservoirs, filtration, drip networks and centre pivots, our engineers deliver complete, efficient systems backed by sensor-driven scheduling.',
      ],
      ar: [
        'المياه هي أثمن المدخلات في الأراضي المستصلحة. نصمم أنظمة ري توفر لكل محصول ما يحتاجه بالضبط، دون زيادة أو نقصان.',
        'من دراسات المياه الجوفية وحفر الآبار إلى الخزانات والفلترة وشبكات التنقيط والري المحوري، يقدّم مهندسونا أنظمة متكاملة وفعالة مدعومة بجدولة تعتمد على أجهزة الاستشعار.',
      ],
    },
    steps: [
      {
        title: { en: 'Water study', ar: 'دراسة المياه' },
        text: { en: 'Groundwater and water-quality assessment.', ar: 'تقييم المياه الجوفية وجودتها.' },
      },
      {
        title: { en: 'System design', ar: 'تصميم النظام' },
        text: { en: 'Hydraulic design matched to crops and soil.', ar: 'تصميم هيدروليكي يناسب المحاصيل والتربة.' },
      },
      {
        title: { en: 'Installation', ar: 'التركيب' },
        text: { en: 'Wells, pumps, filtration, drip lines and pivots.', ar: 'آبار ومضخات وفلاتر وخطوط تنقيط وري محوري.' },
      },
      {
        title: { en: 'Smart operation', ar: 'التشغيل الذكي' },
        text: { en: 'Sensors and scheduling to optimise every cycle.', ar: 'أجهزة استشعار وجدولة لتحسين كل دورة ري.' },
      },
    ],
    technologies: {
      en: ['Drip irrigation', 'Centre-pivot irrigation', 'Soil-moisture sensors', 'Fertigation', 'Solar-powered pumping'],
      ar: ['الري بالتنقيط', 'الري المحوري', 'حساسات رطوبة التربة', 'التسميد مع الري', 'الضخ بالطاقة الشمسية'],
    },
    benefits: [
      {
        title: { en: 'Water savings', ar: 'توفير المياه' },
        text: { en: 'Compared with flood irrigation.', ar: 'مقارنة بالري بالغمر.' },
      },
      {
        title: { en: 'Uniform crops', ar: 'محاصيل متجانسة' },
        text: { en: 'Precise delivery means consistent quality.', ar: 'التوصيل الدقيق يعني جودة ثابتة.' },
      },
      {
        title: { en: 'Lower costs', ar: 'تكاليف أقل' },
        text: { en: 'Efficient energy and fertiliser use.', ar: 'استخدام فعال للطاقة والأسمدة.' },
      },
    ],
    faq: [
      {
        question: { en: 'Do you use solar pumping?', ar: 'هل تستخدمون الضخ بالطاقة الشمسية؟' },
        answer: { en: 'Yes, where it makes economic sense.', ar: 'نعم، حيثما كان مجديًا اقتصاديًا.' },
      },
      {
        question: { en: 'Can you upgrade existing farms?', ar: 'هل يمكنكم تطوير مزارع قائمة؟' },
        answer: {
          en: 'Yes — we retrofit flood-irrigated land with modern systems.',
          ar: 'نعم، نحوّل الأراضي المروية بالغمر إلى أنظمة حديثة.',
        },
      },
    ],
    image: 'farm-pivot-tower',
    gallery: ['farm-pivot-sunrise-wide', 'farm-pivot-tower', 'farm-pivot-wheel', 'farm-drip-line-real', 'farm-pivot-sunrise-rows'],
  },
  {
    slug: 'modern-farming',
    title: { en: 'Modern Farming & Cultivation', ar: 'الزراعة الحديثة' },
    summary: {
      en: 'Precision cultivation of fruits, vegetables and field crops at scale.',
      ar: 'زراعة دقيقة للفواكه والخضروات والمحاصيل الحقلية على نطاق واسع.',
    },
    detail: {
      en: 'Modern, efficient farming practices — certified seed, integrated pest management and precision agronomy — for consistent premium yields.',
      ar: 'ممارسات زراعية حديثة وفعالة؛ تقاوٍ معتمدة ومكافحة متكاملة للآفات وزراعة دقيقة لمحاصيل فاخرة ثابتة الجودة.',
    },
    overview: {
      en: [
        'Our farms combine experienced Egyptian growers with modern agronomy. We plan crops for each soil and climate zone, use certified seed and seedlings, and apply integrated pest management to protect quality and the environment.',
        'Traceability from field to pack-house ensures every product meets the standards of local retailers and international buyers.',
      ],
      ar: [
        'تجمع مزارعنا بين خبرة المزارع المصري وعلوم الزراعة الحديثة. نخطط المحاصيل لكل نطاق من التربة والمناخ، ونستخدم تقاوي وشتلات معتمدة، ونطبق المكافحة المتكاملة للآفات لحماية الجودة والبيئة.',
        'ويضمن التتبع من الحقل إلى محطة التعبئة أن كل منتج يستوفي معايير تجار التجزئة المحليين والمشترين الدوليين.',
      ],
    },
    steps: [
      {
        title: { en: 'Crop planning', ar: 'تخطيط المحاصيل' },
        text: { en: 'Varieties chosen for soil, climate and market.', ar: 'أصناف مختارة وفق التربة والمناخ والسوق.' },
      },
      {
        title: { en: 'Planting', ar: 'الزراعة' },
        text: { en: 'Certified seed and nursery-raised seedlings.', ar: 'تقاوٍ معتمدة وشتلات من مشاتلنا.' },
      },
      {
        title: { en: 'Crop care', ar: 'رعاية المحصول' },
        text: { en: 'Precision nutrition and integrated pest management.', ar: 'تغذية دقيقة ومكافحة متكاملة للآفات.' },
      },
      {
        title: { en: 'Harvest', ar: 'الحصاد' },
        text: { en: 'Picked at peak quality and moved fast to the pack-house.', ar: 'قطف في ذروة الجودة ونقل سريع إلى محطة التعبئة.' },
      },
    ],
    technologies: {
      en: ['Precision agronomy', 'Integrated pest management', 'Nursery & seedling production', 'Field traceability'],
      ar: ['الزراعة الدقيقة', 'المكافحة المتكاملة للآفات', 'إنتاج المشاتل والشتلات', 'التتبع في الحقل'],
    },
    benefits: [
      {
        title: { en: 'Premium quality', ar: 'جودة فاخرة' },
        text: { en: 'Consistent size, taste and shelf life.', ar: 'حجم وطعم وعمر تخزيني ثابت.' },
      },
      {
        title: { en: 'Safe produce', ar: 'منتجات آمنة' },
        text: { en: 'Residue-controlled, traceable farming.', ar: 'زراعة قابلة للتتبع مع ضبط المتبقيات.' },
      },
      {
        title: { en: 'Sustainable yields', ar: 'إنتاجية مستدامة' },
        text: { en: 'Productivity without depleting the land.', ar: 'إنتاج دون استنزاف الأرض.' },
      },
    ],
    faq: [
      {
        question: { en: 'Which crops do you grow?', ar: 'ما المحاصيل التي تزرعونها؟' },
        answer: { en: 'Citrus, vegetables, potatoes and field crops.', ar: 'الموالح والخضروات والبطاطس والمحاصيل الحقلية.' },
      },
    ],
    claims: [
      {
        verified: false,
        value: {
          question: { en: 'Are your farms certified?', ar: 'هل مزارعكم معتمدة؟' },
          answer: { en: 'We follow GlobalG.A.P.-aligned practices.', ar: 'نتبع ممارسات متوافقة مع GlobalG.A.P.' },
        },
      },
    ],
    image: 'farm-mint-field-rows',
    gallery: ['farm-mint-field-2', 'farm-mint-field-wide', 'farm-mint-leaves-dew', 'farm-mint-leaves-1'],
  },
  {
    slug: 'food-processing',
    title: { en: 'Food Processing', ar: 'التصنيع الغذائي' },
    summary: {
      en: 'Adding value from farm to pack-house to finished product.',
      ar: 'نضيف القيمة من المزرعة إلى محطة التعبئة وحتى المنتج النهائي.',
    },
    detail: {
      en: 'Sorting, grading, packing, cold-chain and processing facilities that turn harvests into market-ready products.',
      ar: 'مرافق للفرز والتدريج والتعبئة وسلاسل التبريد والتصنيع تحوّل المحاصيل إلى منتجات جاهزة للأسواق.',
    },
    overview: {
      en: [
        'Our comprehensive approach goes beyond the field. Jinet’s pack-houses and processing lines sort, grade, wash, pack and process produce under strict hygiene and food-safety controls.',
        'By adding value close to the farm, we reduce waste, extend shelf life and capture more value for the Egyptian economy.',
      ],
      ar: [
        'يتجاوز نهجنا المتكامل حدود الحقل؛ إذ تقوم محطات التعبئة وخطوط التصنيع في جينيت بفرز المنتجات وتدريجها وغسلها وتعبئتها وتصنيعها وفق ضوابط صارمة للنظافة وسلامة الغذاء.',
        'وبإضافة القيمة بالقرب من المزرعة، نقلل الفاقد ونطيل العمر التخزيني ونحقق قيمة أكبر للاقتصاد المصري.',
      ],
    },
    steps: [
      {
        title: { en: 'Receiving', ar: 'الاستلام' },
        text: { en: 'Fast intake and pre-cooling after harvest.', ar: 'استلام سريع وتبريد مبدئي بعد الحصاد.' },
      },
      {
        title: { en: 'Sorting & grading', ar: 'الفرز والتدريج' },
        text: { en: 'Optical and manual grading by size and quality.', ar: 'تدريج بصري ويدوي حسب الحجم والجودة.' },
      },
      {
        title: { en: 'Packing & processing', ar: 'التعبئة والتصنيع' },
        text: { en: 'Retail, wholesale and processed formats.', ar: 'عبوات للتجزئة والجملة ومنتجات مصنّعة.' },
      },
      {
        title: { en: 'Cold chain', ar: 'سلسلة التبريد' },
        text: { en: 'Temperature-controlled storage and dispatch.', ar: 'تخزين وشحن بدرجات حرارة مضبوطة.' },
      },
    ],
    technologies: {
      en: ['Optical sorting', 'Pre-cooling & cold storage', 'Food-safety systems', 'Private-label packing'],
      ar: ['الفرز البصري', 'التبريد المبدئي والتخزين المبرد', 'أنظمة سلامة الغذاء', 'التعبئة بعلامات العملاء الخاصة'],
    },
    benefits: [
      {
        title: { en: 'Less waste', ar: 'فاقد أقل' },
        text: { en: 'Fast handling protects every harvest.', ar: 'التداول السريع يحمي كل محصول.' },
      },
      {
        title: { en: 'Longer shelf life', ar: 'عمر تخزيني أطول' },
        text: { en: 'Cold chain from field to truck.', ar: 'سلسلة تبريد من الحقل إلى الشاحنة.' },
      },
      {
        title: { en: 'Market-ready', ar: 'جاهزية للأسواق' },
        text: { en: 'Formats for retail, food service and export.', ar: 'عبوات للتجزئة وخدمات الطعام والتصدير.' },
      },
    ],
    faq: [
      {
        question: { en: 'Do you offer private-label packing?', ar: 'هل تقدمون التعبئة بعلامات خاصة؟' },
        answer: { en: 'Yes, for retail and export customers.', ar: 'نعم، لعملاء التجزئة والتصدير.' },
      },
    ],
    claims: [
      {
        verified: false,
        value: {
          question: { en: 'Which certifications apply?', ar: 'ما الشهادات المطبقة؟' },
          answer: { en: 'ISO 22000 and HACCP.', ar: 'شهادتا ISO 22000 وHACCP.' },
        },
      },
    ],
    image: 'punnets',
    gallery: ['crate-veg', 'crate-peppers', 'crates-market', 'citrus-leaves'],
  },
  {
    slug: 'distribution',
    title: { en: 'Local & International Distribution', ar: 'التوزيع المحلي والدولي' },
    summary: { en: 'Reliable supply to Egyptian and international markets.', ar: 'توريد موثوق للأسواق المصرية والدولية.' },
    detail: {
      en: 'Local distribution to retailers and wholesalers, and export programmes to international importers — contributing to food security and economic growth.',
      ar: 'توزيع محلي لتجار التجزئة والجملة، وبرامج تصدير للمستوردين الدوليين، بما يسهم في الأمن الغذائي والنمو الاقتصادي.',
    },
    overview: {
      en: [
        'Jinet connects Egyptian fields with tables at home and abroad. Our commercial team manages local distribution to retailers, wholesalers and food-service partners, alongside export programmes for international importers.',
        'Consistent quality, documentation and on-time logistics make Jinet a dependable supply partner season after season.',
      ],
      ar: [
        'تربط جينيت الحقول المصرية بالموائد في الداخل والخارج. يدير فريقنا التجاري التوزيع المحلي لتجار التجزئة والجملة وشركاء خدمات الطعام، إلى جانب برامج التصدير للمستوردين الدوليين.',
        'وتجعل الجودة الثابتة والوثائق الدقيقة والخدمات اللوجستية المنضبطة من جينيت شريك توريد يُعتمد عليه موسمًا بعد موسم.',
      ],
    },
    steps: [
      {
        title: { en: 'Programme planning', ar: 'تخطيط البرامج' },
        text: { en: 'Volumes and varieties agreed per season.', ar: 'الاتفاق على الكميات والأصناف لكل موسم.' },
      },
      {
        title: { en: 'Quality control', ar: 'مراقبة الجودة' },
        text: { en: 'Pre-shipment inspection and documentation.', ar: 'فحص ما قبل الشحن والوثائق.' },
      },
      {
        title: { en: 'Logistics', ar: 'الخدمات اللوجستية' },
        text: { en: 'Reefer trucks and containers, by land, sea and air.', ar: 'شاحنات وحاويات مبردة برًا وبحرًا وجوًا.' },
      },
      {
        title: { en: 'After-sales', ar: 'خدمة ما بعد البيع' },
        text: { en: 'Feedback loops with every customer.', ar: 'متابعة مستمرة مع كل عميل.' },
      },
    ],
    technologies: {
      en: ['Reefer logistics', 'Export documentation & phytosanitary compliance', 'Traceability codes', 'Demand planning'],
      ar: ['لوجستيات التبريد', 'وثائق التصدير والالتزام بالحجر الزراعي', 'أكواد التتبع', 'تخطيط الطلب'],
    },
    benefits: [
      {
        title: { en: 'Dependable supply', ar: 'توريد موثوق' },
        text: { en: 'Planned programmes, not one-off shipments.', ar: 'برامج مخططة لا شحنات منفردة.' },
      },
      {
        title: { en: 'Full traceability', ar: 'تتبع كامل' },
        text: { en: 'From field block to pallet.', ar: 'من قطعة الأرض إلى المنصة.' },
      },
      {
        title: { en: 'Global reach', ar: 'انتشار عالمي' },
        text: { en: 'Supplying customers in Egypt and abroad.', ar: 'نورّد إلى عملاء في مصر وخارجها.' },
      },
    ],
    faq: [
      {
        question: { en: 'What is the minimum order?', ar: 'ما الحد الأدنى للطلب؟' },
        answer: { en: 'Contact our commercial team for programme terms.', ar: 'تواصل مع فريقنا التجاري لمعرفة شروط البرامج.' },
      },
    ],
    claims: [
      {
        verified: false,
        value: {
          question: { en: 'Which markets do you export to?', ar: 'إلى أي أسواق تصدّرون؟' },
          answer: { en: 'Gulf, Europe and Africa.', ar: 'الخليج وأوروبا وأفريقيا.' },
        },
      },
    ],
    image: 'port-ship',
    gallery: ['port-containers', 'port-aerial', 'crates-market', 'citrus-basket'],
  },
]
