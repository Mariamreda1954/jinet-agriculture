import type { ImageName } from './images'
import type { Fact, L, LList } from './types'

export const newsCategories = {
  company: { en: 'Company News', ar: 'أخبار الشركة' },
  projects: { en: 'Projects', ar: 'المشروعات' },
  sustainability: { en: 'Sustainability', ar: 'الاستدامة' },
} satisfies Record<string, L>

export type NewsCategory = keyof typeof newsCategories
export type Article = {
  slug: string
  title: L
  category: NewsCategory
  /** YYYY-MM-DD */
  date: Fact<string>
  summary: L
  body: LList
  image: ImageName
}

export const articles: Article[] = [
  {
    slug: 'jinet-unveils-new-brand',
    title: { en: 'Jinet unveils its new brand identity', ar: 'جينيت تطلق هويتها المؤسسية الجديدة' },
    category: 'company',
    date: { value: '2026-11-02', verified: false },
    summary: {
      en: 'A new identity built around “Jinet’s Brackets” reflects a corporation designed to grow and hold future sub-brands.',
      ar: 'هوية جديدة مستوحاة من «أقواس جينيت» تعكس مؤسسة مصممة للنمو واحتضان علامات تجارية مستقبلية.',
    },
    body: {
      en: [
        'Jinet Agriculture Corporation, a subsidiary of Hassan Allam Holding, has introduced a new brand identity that expresses its commitment to sustainability, premium quality and authenticity.',
        'At its heart are “Jinet’s Brackets” — the J of the wordmark mirrored to form the T — symbolising a corporation with endless room to expand and to hold future sub-brands such as Jinet Organics.',
      ],
      ar: [
        'قدّمت جينيت – مؤسسة زراعية، التابعة لمجموعة حسن علام القابضة، هويتها المؤسسية الجديدة التي تعبّر عن التزامها بالاستدامة والجودة الفائقة والأصالة.',
        'وفي قلب الهوية «أقواس جينيت»؛ حيث ينعكس حرف J في الشعار ليشكّل حرف T، في رمز لمؤسسة تتسع للتوسع بلا حدود ولاحتضان علامات مستقبلية مثل جينيت أورجانيكس.',
      ],
    },
    image: 'farm-mint-leaves-dew',
  },
  {
    slug: 'first-harvest-west-minya',
    title: { en: 'First harvest on reclaimed land in West Minya', ar: 'أول حصاد على الأراضي المستصلحة في غرب المنيا' },
    category: 'projects',
    date: { value: '2026-10-08', verified: false },
    summary: {
      en: 'Land that was open desert two years ago delivered its first commercial harvest.',
      ar: 'أرض كانت صحراء مفتوحة قبل عامين قدّمت أول حصاد تجاري لها.',
    },
    body: {
      en: [
        'Our West Minya team celebrated the first commercial harvest on newly reclaimed land — a milestone made possible by careful soil enhancement and efficient drip irrigation.',
      ],
      ar: [
        'احتفل فريقنا في غرب المنيا بأول حصاد تجاري على أرض مستصلحة حديثًا؛ إنجاز تحقق بفضل التحسين الدقيق للتربة والري بالتنقيط عالي الكفاءة.',
      ],
    },
    image: 'zip-harvest',
  },
  {
    slug: 'water-efficiency-programme',
    title: { en: 'How smart irrigation saves water on every Jinet farm', ar: 'كيف يوفّر الري الذكي المياه في كل مزارع جينيت' },
    category: 'sustainability',
    date: { value: '2026-09-13', verified: false },
    summary: {
      en: 'Sensors, scheduling and drip systems are helping us grow more with less.',
      ar: 'أجهزة الاستشعار والجدولة وأنظمة التنقيط تساعدنا على إنتاج المزيد بموارد أقل.',
    },
    body: {
      en: [
        'Water is the most precious resource on reclaimed land. Across our farms, soil-moisture sensors and scheduled drip irrigation deliver exactly what each crop needs.',
      ],
      ar: [
        'المياه أثمن الموارد في الأراضي المستصلحة. وفي مزارعنا، توفّر حساسات رطوبة التربة والري المجدول بالتنقيط ما يحتاجه كل محصول بالضبط.',
      ],
    },
    image: 'farm-pivot-sunrise-wide',
  },
  {
    slug: 'jinet-organics-launch',
    title: { en: 'Jinet Organics brings premium produce to new markets', ar: 'جينيت أورجانيكس تصل بمنتجاتها الفاخرة إلى أسواق جديدة' },
    category: 'company',
    date: { value: '2026-08-14', verified: false },
    summary: {
      en: 'Our produce sub-brand expands its export programme for citrus and vegetables.',
      ar: 'علامتنا للمنتجات الطازجة توسّع برنامج تصدير الموالح والخضروات.',
    },
    body: {
      en: [
        'Jinet Organics — “Nature’s Organics” — is expanding its export programme, bringing oranges, mandarins and vegetables from Jinet farms to new international customers.',
      ],
      ar: ['تعمل جينيت أورجانيكس على توسيع برنامج التصدير، لتصل بالبرتقال واليوسفي والخضروات من مزارع جينيت إلى عملاء دوليين جدد.'],
    },
    image: 'straw-basket',
  },
]
