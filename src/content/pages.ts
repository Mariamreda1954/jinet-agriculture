import type { ProduceKind } from '@/brand/Produce'
import type { L } from './types'

/** The wording of the public pages. The English of the five pages in docs/sources/mockup.html is taken from it word for word. */

type Step = { title: L; text: L }
/** The six links of the chain, on the home, services and projects pages. slug: its page under /services. */
export const chain: (Step & { slug: string })[] = [
  {
    slug: 'land-reclamation',
    title: { en: 'Land reclamation', ar: 'استصلاح الأراضي' },
    text: { en: 'Transforming underutilized land into fertile areas ready for farming.', ar: 'تحويل الأراضي غير المستغلة إلى مساحات خصبة جاهزة للزراعة.' },
  },
  {
    slug: 'soil-enhancement',
    title: { en: 'Soil enhancement', ar: 'تحسين التربة' },
    text: { en: 'Improving soil so that reclaimed land can support healthy, productive crops.', ar: 'تحسين التربة لتصبح الأرض المستصلحة قادرة على إنتاج محاصيل سليمة ووفيرة.' },
  },
  {
    slug: 'irrigation-development',
    title: { en: 'Irrigation development', ar: 'تطوير أنظمة الري' },
    text: { en: 'Designing and building irrigation that brings water where the land needs it.', ar: 'تصميم وتنفيذ أنظمة ري توصل المياه إلى حيث تحتاجها الأرض.' },
  },
  {
    slug: 'modern-farming',
    title: { en: 'Modern farming and cultivation', ar: 'الزراعة الحديثة' },
    text: { en: 'Growing crops with modern, efficient methods suited to each field.', ar: 'زراعة المحاصيل بأساليب حديثة وفعالة تناسب كل حقل.' },
  },
  {
    slug: 'food-processing',
    title: { en: 'Food processing', ar: 'التصنيع الغذائي' },
    text: { en: 'Preparing fresh produce for the market under controlled conditions.', ar: 'تجهيز المنتجات الطازجة للسوق في ظروف خاضعة للرقابة.' },
  },
  {
    slug: 'distribution',
    title: { en: 'Local and international distribution', ar: 'التوزيع المحلي والدولي' },
    text: { en: 'Delivering to customers in Egypt and abroad.', ar: 'التوصيل إلى العملاء في مصر وخارجها.' },
  },
]

export const home = {
  title: { en: 'A fully fledged operation across the Egyptian culture.', ar: 'عمليات زراعية متكاملة تمتد عبر أرض مصر وثقافتها.' },
  text: {
    en: 'Jinet Agriculture Corporation turns underutilized land into fertile, productive farmland through soil enhancement and irrigation development.',
    ar: 'تحوّل جينيت – مؤسسة زراعية الأراضي غير المستغلة إلى أراضٍ زراعية خصبة ومنتجة من خلال تحسين التربة وتطوير أنظمة الري.',
  },
  servicesLink: { en: 'Our services', ar: 'خدماتنا' },
  aboutLink: { en: 'About Jinet', ar: 'عن جينيت' },
  about: {
    label: { en: 'About Jinet', ar: 'عن جينيت' },
    title: { en: 'Making farmland where there was none', ar: 'نصنع أرضًا زراعية حيث لم تكن' },
    text: {
      en: [
        'Jinet Agriculture Corporation is committed to advancing sustainable agricultural practices and innovative land management.',
        'We specialize in land reclamation. Our approach also includes food processing and local and international distribution, contributing to food security, economic growth and environmental sustainability.',
      ],
      ar: [
        'تلتزم جينيت – مؤسسة زراعية بتطوير الممارسات الزراعية المستدامة والإدارة المبتكرة للأراضي.',
        'نتخصص في استصلاح الأراضي، ويشمل نهجنا أيضًا التصنيع الغذائي والتوزيع المحلي والدولي، بما يسهم في الأمن الغذائي والنمو الاقتصادي والاستدامة البيئية.',
      ],
    },
    link: { en: 'Read more', ar: 'اقرأ المزيد' },
    /** Only heard by screen readers and read by search engines. */
    linkTopic: { en: 'about Jinet', ar: 'عن جينيت' },
  },
}

export const panels = {
  committed: { en: 'Committed to Sustainability, Premium Quality, and Authenticity', ar: 'ملتزمون بالاستدامة والجودة الفائقة والأصالة' },
  operation: { en: 'A fully fledged operation across the Egyptian culture', ar: 'عمليات زراعية متكاملة تمتد عبر أرض مصر وثقافتها' },
  excellence: { en: 'Exemplifying excellence and superiority in every aspect', ar: 'نموذج للتميز والتفوق في كل جانب' },
}

export const cta = {
  label: { en: 'Get in touch', ar: 'تواصل معنا' },
  title: { en: 'Let’s talk about land, water and food.', ar: 'لنتحدث عن الأرض والمياه والغذاء.' },
  text: { en: 'Tell us about your project and our team will come back to you.', ar: 'حدثنا عن مشروعك وسيتواصل معك فريقنا.' },
  link: { en: 'Get in Touch', ar: 'تواصل معنا' },
}

export const about = {
  title: { en: 'About Us', ar: 'من نحن' },
  lead: {
    en: 'Working to modernise how Egypt uses its land.',
    ar: 'نعمل على تحديث طريقة استخدام الأراضي في مصر.',
  },
  who: {
    label: { en: 'Who we are', ar: 'تعرّف علينا' },
    title: { en: 'Land use, transformed', ar: 'نغيّر طريقة استخدام الأرض' },
    text: {
      en: [
        'Jinet Agriculture Corporation is committed to advancing sustainable agricultural practices and innovative land management.',
        'We specialize in land reclamation, transforming underutilized land into fertile areas through soil enhancement and irrigation development.',
        'Through our comprehensive approach, we aim to transform land use and promote modern, efficient farming practices.',
      ],
      ar: [
        'تلتزم جينيت – مؤسسة زراعية بتطوير الممارسات الزراعية المستدامة والإدارة المبتكرة للأراضي.',
        'نتخصص في استصلاح الأراضي، ونحوّل الأراضي غير المستغلة إلى مساحات خصبة من خلال تحسين التربة وتطوير أنظمة الري.',
        'ونسعى من خلال نهجنا الشامل إلى تغيير طريقة استخدام الأراضي ونشر ممارسات زراعية حديثة وفعالة.',
      ],
    },
  },
  values: {
    label: { en: 'What guides us', ar: 'ما يوجّهنا' },
    title: { en: 'Three commitments', ar: 'ثلاثة التزامات' },
    items: [
      {
        title: { en: 'Sustainability', ar: 'الاستدامة' },
        text: { en: 'Practices and land management that protect soil and water for the long term.', ar: 'ممارسات وإدارة للأراضي تحمي التربة والمياه على المدى الطويل.' },
      },
      {
        title: { en: 'Premium quality', ar: 'الجودة الفائقة' },
        text: { en: 'Care at every step, from reclaimed land to the product that reaches the customer.', ar: 'عناية في كل خطوة، من الأرض المستصلحة إلى المنتج الذي يصل إلى العميل.' },
      },
      {
        title: { en: 'Authenticity', ar: 'الأصالة' },
        text: { en: 'Rooted in Egyptian land and culture, and honest about where our produce comes from.', ar: 'جذورنا في أرض مصر وثقافتها، ونوضح بصدق مصدر منتجاتنا.' },
      },
    ] satisfies Step[],
  },
}

export const visionPage = {
  title: { en: 'Vision, Mission & Values', ar: 'الرؤية والرسالة والقيم' },
  lead: { en: 'What we work towards, and how we work.', ar: 'ما نسعى إليه، وكيف نعمل.' },
  vision: { en: 'Our vision', ar: 'رؤيتنا' },
  mission: { en: 'Our mission', ar: 'رسالتنا' },
  values: { en: 'Our values', ar: 'قيمنا' },
}

export const services = {
  title: { en: 'Services', ar: 'خدماتنا' },
  lead: { en: 'From raw land to fresh produce, under one company.', ar: 'من الأرض الخام إلى المنتجات الطازجة، في شركة واحدة.' },
  list: { label: { en: 'What we do', ar: 'ماذا نقدم' }, title: { en: 'Six services, one chain', ar: 'ست خدمات في سلسلة واحدة' }, /** The heading for any other number of services. */ anyNumber: { en: 'Our services', ar: 'خدماتنا' } },
  produce: {
    label: { en: 'Our produce', ar: 'منتجاتنا' },
    title: { en: 'Fruits and vegetables', ar: 'فواكه وخضروات' },
    items: [
      { kind: 'berries', name: { en: 'Berries', ar: 'التوت' } },
      { kind: 'oranges', name: { en: 'Oranges', ar: 'البرتقال' } },
      { kind: 'carrots', name: { en: 'Carrots', ar: 'الجزر' } },
      { kind: 'greens', name: { en: 'Green vegetables', ar: 'الخضروات الخضراء' } },
    ] satisfies { kind: ProduceKind; name: L }[],
    note: { en: 'Illustrative range. The final product list will be confirmed by Jinet.', ar: 'مجموعة توضيحية. ستؤكد جينيت قائمة المنتجات النهائية.' },
  },
}

export const projects = {
  title: { en: 'Projects', ar: 'المشروعات' },
  lead: { en: 'How a Jinet project moves from empty land to market.', ar: 'كيف ينتقل مشروع جينيت من أرض خالية إلى السوق.' },
  approach: { label: { en: 'Our approach', ar: 'نهجنا' }, title: { en: 'From land to market', ar: 'من الأرض إلى السوق' } },
  profiles: {
    label: { en: 'Project profiles', ar: 'ملفات المشروعات' },
    title: { en: 'Details to come', ar: 'التفاصيل قريبًا' },
    /** The heading once there are profiles. */
    some: { en: 'Our projects', ar: 'مشروعاتنا' },
    text: {
      en: 'Individual project profiles, with location, scale and status, will be added here once Jinet shares them.',
      ar: 'ستُضاف هنا ملفات المشروعات، بموقع كل مشروع وحجمه وحالته، فور أن تشاركها جينيت.',
    },
    link: { en: 'Ask about a project', ar: 'اسأل عن مشروع' },
  },
}

export const contact = {
  title: { en: 'Get in Touch', ar: 'تواصل معنا' },
  lead: { en: 'Tell us about your project and we will reply.', ar: 'حدثنا عن مشروعك وسنرد عليك.' },
  website: 'www.jinet.com',
  subjects: {
    en: ['Land reclamation', 'Soil and irrigation', 'Food processing', 'Distribution', 'Something else'],
    ar: ['استصلاح الأراضي', 'التربة والري', 'التصنيع الغذائي', 'التوزيع', 'موضوع آخر'],
  },
}

export const productsPage = {
  title: { en: 'Products', ar: 'المنتجات' },
  lead: { en: 'Fruit, vegetables and grain, from our farms to tables in Egypt and abroad.', ar: 'فواكه وخضروات وحبوب، من مزارعنا إلى الموائد في مصر وخارجها.' },
  list: { label: { en: 'Our range', ar: 'مجموعتنا' }, title: { en: 'Fresh from our fields', ar: 'طازجة من حقولنا' } },
  details: { en: 'Season, varieties and packaging', ar: 'الموسم والأصناف والتعبئة' },
}

export const sustainabilityPage = {
  title: { en: 'Sustainability', ar: 'الاستدامة' },
  approach: { label: { en: 'Our approach', ar: 'نهجنا' }, title: { en: 'Land managed for the long term', ar: 'أرض نديرها على المدى الطويل' } },
  pillars: { label: { en: 'Where we focus', ar: 'محاور عملنا' }, title: { en: 'Four priorities', ar: 'أربع أولويات' } },
  figures: { label: { en: 'In figures', ar: 'بالأرقام' }, title: { en: 'What it adds up to', ar: 'ما يحققه ذلك' } },
}

export const newsPage = {
  title: { en: 'News & Media', ar: 'الأخبار والإعلام' },
  lead: { en: 'What is happening on our farms and in our company.', ar: 'ما يحدث في مزارعنا وشركتنا.' },
  list: { label: { en: 'Articles', ar: 'مقالات' }, title: { en: 'Latest from Jinet', ar: 'أحدث أخبار جينيت' } },
  more: { en: 'More news', ar: 'المزيد من الأخبار' },
}

export const careersPage = {
  why: { label: { en: 'Why Jinet', ar: 'لماذا جينيت' }, title: { en: 'Work you can see', ar: 'عمل تراه بعينك' } },
  jobs: { label: { en: 'Open positions', ar: 'وظائف مفتوحة' }, title: { en: 'Current jobs', ar: 'الوظائف الحالية' } },
  general: {
    label: { en: 'General application', ar: 'طلب توظيف عام' },
    title: { en: 'No job that fits?', ar: 'لم تجد وظيفة مناسبة؟' },
    text: { en: 'Send us your CV and tell us what kind of work you are looking for.', ar: 'أرسل لنا سيرتك الذاتية وأخبرنا بنوع العمل الذي تبحث عنه.' },
  },
}
