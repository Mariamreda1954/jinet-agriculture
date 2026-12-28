import type { ImageName } from './images'
import type { Fact, L } from './types'

export const governorates = {
  minya: { en: 'Minya', ar: 'المنيا' },
  'new-valley': { en: 'New Valley', ar: 'الوادي الجديد' },
  beheira: { en: 'Beheira', ar: 'البحيرة' },
  aswan: { en: 'Aswan', ar: 'أسوان' },
  matrouh: { en: 'Matrouh', ar: 'مطروح' },
  ismailia: { en: 'Ismailia', ar: 'الإسماعيلية' },
  alexandria: { en: 'Alexandria', ar: 'الإسكندرية' },
  asyut: { en: 'Asyut', ar: 'أسيوط' },
  'beni-suef': { en: 'Beni Suef', ar: 'بني سويف' },
  cairo: { en: 'Cairo', ar: 'القاهرة' },
  dakahlia: { en: 'Dakahlia', ar: 'الدقهلية' },
  damietta: { en: 'Damietta', ar: 'دمياط' },
  fayoum: { en: 'Fayoum', ar: 'الفيوم' },
  gharbia: { en: 'Gharbia', ar: 'الغربية' },
  giza: { en: 'Giza', ar: 'الجيزة' },
  'kafr-el-sheikh': { en: 'Kafr El Sheikh', ar: 'كفر الشيخ' },
  luxor: { en: 'Luxor', ar: 'الأقصر' },
  monufia: { en: 'Monufia', ar: 'المنوفية' },
  'north-sinai': { en: 'North Sinai', ar: 'شمال سيناء' },
  'port-said': { en: 'Port Said', ar: 'بورسعيد' },
  qalyubia: { en: 'Qalyubia', ar: 'القليوبية' },
  qena: { en: 'Qena', ar: 'قنا' },
  'red-sea': { en: 'Red Sea', ar: 'البحر الأحمر' },
  sharqia: { en: 'Sharqia', ar: 'الشرقية' },
  sohag: { en: 'Sohag', ar: 'سوهاج' },
  'south-sinai': { en: 'South Sinai', ar: 'جنوب سيناء' },
  suez: { en: 'Suez', ar: 'السويس' },
} satisfies Record<string, L>
export const statuses = {
  completed: { en: 'Completed', ar: 'مكتمل' },
  ongoing: { en: 'Ongoing', ar: 'قيد التنفيذ' },
  upcoming: { en: 'Upcoming', ar: 'قادم' },
} satisfies Record<string, L>

export type Governorate = keyof typeof governorates
export type ProjectStatus = keyof typeof statuses
export type Project = {
  slug: string
  title: L
  governorate: Governorate
  status: ProjectStatus
  serviceSlugs: string[]
  crops: L
  irrigation?: L
  /** Land area, floor area or yearly capacity, with its unit. */
  area: Fact<L>
  year: Fact<number>
  jobsCreated: Fact<number>
  challenge: L
  solution: L
  result: L
  /** The first image leads the page; the rest form the gallery. */
  images: ImageName[]
  beforeAfter?: { before: ImageName; after: ImageName }
}

export const projects: Project[] = [
  {
    slug: 'west-minya-reclamation',
    title: { en: 'West Minya Reclamation Project', ar: 'مشروع استصلاح غرب المنيا' },
    governorate: 'minya',
    status: 'completed',
    serviceSlugs: ['land-reclamation', 'irrigation-development'],
    crops: { en: 'Citrus, potatoes, wheat', ar: 'موالح، بطاطس، قمح' },
    irrigation: { en: 'Drip & centre pivot', ar: 'تنقيط وري محوري' },
    area: { value: { en: '5,000 feddans', ar: '5,000 فدان' }, verified: false },
    year: { value: 2021, verified: false },
    jobsCreated: { value: 350, verified: false },
    challenge: {
      en: 'Raw desert with sandy, low-fertility soil and no irrigation infrastructure.',
      ar: 'أرض صحراوية بكر ذات تربة رملية منخفضة الخصوبة ودون أي بنية تحتية للري.',
    },
    solution: {
      en: 'Full reclamation: groundwater wells, laser levelling, soil enhancement and a drip-and-pivot network.',
      ar: 'استصلاح متكامل: آبار مياه جوفية وتسوية بالليزر وتحسين للتربة وشبكة ري بالتنقيط والري المحوري.',
    },
    result: {
      en: 'A productive farm supplying local markets and export programmes, with year-round jobs for the surrounding community.',
      ar: 'مزرعة منتجة تورّد للأسواق المحلية وبرامج التصدير، وتوفر فرص عمل دائمة للمجتمع المحيط.',
    },
    images: ['zip-farm-aerial', 'aerial-farm', 'drip-rows', 'orange-grove', 'tractor-hay'],
    beforeAfter: { before: 'desert', after: 'zip-farm-aerial' },
  },
  {
    slug: 'east-owainat-farms',
    title: { en: 'East Owainat Farms', ar: 'مزارع شرق العوينات' },
    governorate: 'new-valley',
    status: 'ongoing',
    serviceSlugs: ['irrigation-development', 'modern-farming'],
    crops: { en: 'Wheat, maize, potatoes', ar: 'قمح، ذرة، بطاطس' },
    irrigation: { en: 'Centre pivot', ar: 'ري محوري' },
    area: { value: { en: '10,000 feddans', ar: '10,000 فدان' }, verified: false },
    year: { value: 2023, verified: false },
    jobsCreated: { value: 350, verified: false },
    challenge: {
      en: 'A remote desert location with extreme temperatures and deep groundwater.',
      ar: 'موقع صحراوي ناءٍ بدرجات حرارة قاسية ومياه جوفية عميقة.',
    },
    solution: {
      en: 'Large-scale centre-pivot cultivation powered by efficient pumping and precision agronomy.',
      ar: 'زراعة واسعة النطاق بالري المحوري مدعومة بضخ عالي الكفاءة وزراعة دقيقة.',
    },
    result: {
      en: 'A growing strategic-crop operation contributing to national food security.',
      ar: 'مشروع متنامٍ للمحاصيل الاستراتيجية يسهم في الأمن الغذائي الوطني.',
    },
    images: ['zip-pivots-day', 'pivot-sky', 'combine-wheat', 'wheat-close', 'aerial-harvest'],
  },
  {
    slug: 'wadi-el-natrun-orchards',
    title: { en: 'Wadi El Natrun Orchards', ar: 'بساتين وادي النطرون' },
    governorate: 'beheira',
    status: 'completed',
    serviceSlugs: ['soil-enhancement', 'modern-farming'],
    crops: { en: 'Oranges, mandarins', ar: 'برتقال، يوسفي' },
    irrigation: { en: 'Drip', ar: 'تنقيط' },
    area: { value: { en: '1,800 feddans', ar: '1,800 فدان' }, verified: false },
    year: { value: 2020, verified: false },
    jobsCreated: { value: 350, verified: false },
    challenge: {
      en: 'Saline, compacted soil limited earlier attempts to grow fruit.',
      ar: 'تربة ملحية متماسكة حدّت من المحاولات السابقة لزراعة الفاكهة.',
    },
    solution: {
      en: 'Gypsum, compost and drainage reshaped the soil before a high-density citrus orchard was planted.',
      ar: 'أعاد الجبس والسماد العضوي والصرف تشكيل التربة قبل زراعة بستان موالح عالي الكثافة.',
    },
    result: { en: 'Export-grade citrus with consistent size and sugar levels.', ar: 'موالح بجودة التصدير بأحجام ونسب سكر ثابتة.' },
    images: ['zip-orchard', 'orange-laden', 'orange-branch', 'citrus-basket'],
  },
  {
    slug: 'toshka-pack-house',
    title: { en: 'Toshka Pack-House & Cold Store', ar: 'محطة تعبئة ومخزن مبرد توشكى' },
    governorate: 'aswan',
    status: 'ongoing',
    serviceSlugs: ['food-processing'],
    crops: { en: 'Vegetables, citrus', ar: 'خضروات، موالح' },
    area: { value: { en: '12,000 m² facility', ar: 'منشأة 12,000 م²' }, verified: false },
    year: { value: 2024, verified: false },
    jobsCreated: { value: 350, verified: false },
    challenge: { en: 'Harvests were losing value between field and market.', ar: 'كانت المحاصيل تفقد قيمتها بين الحقل والسوق.' },
    solution: {
      en: 'A modern pack-house with pre-cooling, optical grading and cold storage beside the farms.',
      ar: 'محطة تعبئة حديثة بتبريد مبدئي وفرز بصري وتخزين مبرد بجوار المزارع.',
    },
    result: {
      en: 'Less waste, longer shelf life and market-ready products for retail and export.',
      ar: 'فاقد أقل وعمر تخزيني أطول ومنتجات جاهزة للتجزئة والتصدير.',
    },
    images: ['punnets', 'crate-veg', 'crate-peppers', 'crates-market', 'tomato-pile'],
  },
  {
    slug: 'north-coast-pilot',
    title: { en: 'North Coast Pilot Reclamation', ar: 'المشروع التجريبي للساحل الشمالي' },
    governorate: 'matrouh',
    status: 'upcoming',
    serviceSlugs: ['land-reclamation', 'soil-enhancement'],
    crops: { en: 'Olives, field crops', ar: 'زيتون، محاصيل حقلية' },
    irrigation: { en: 'Drip (planned)', ar: 'تنقيط (مخطط)' },
    area: { value: { en: '3,000 feddans', ar: '3,000 فدان' }, verified: false },
    year: { value: 2026, verified: false },
    jobsCreated: { value: 350, verified: false },
    challenge: { en: 'Rain-fed land with variable soils and limited water.', ar: 'أراضٍ مطرية ذات تربة متباينة ومياه محدودة.' },
    solution: {
      en: 'Feasibility studies and a phased reclamation plan focused on drought-tolerant crops.',
      ar: 'دراسات جدوى وخطة استصلاح على مراحل تركز على المحاصيل المتحملة للجفاف.',
    },
    result: { en: 'The first phase is being planned.', ar: 'يجري التخطيط للمرحلة الأولى.' },
    images: ['zip-coast-field', 'desert', 'aerial-edge', 'soil-handful'],
  },
  {
    slug: 'ismailia-export-hub',
    title: { en: 'Ismailia Export Hub', ar: 'مركز الإسماعيلية للتصدير' },
    governorate: 'ismailia',
    status: 'completed',
    serviceSlugs: ['distribution'],
    crops: { en: 'Citrus, vegetables', ar: 'موالح، خضروات' },
    area: { value: { en: '45,000 tons / year', ar: '45,000 طن / سنويًا' }, verified: false },
    year: { value: 2022, verified: false },
    jobsCreated: { value: 350, verified: false },
    challenge: {
      en: 'Export volumes needed faster consolidation close to Suez Canal ports.',
      ar: 'احتاجت أحجام التصدير إلى تجميع أسرع بالقرب من موانئ قناة السويس.',
    },
    solution: {
      en: 'A consolidation and dispatch hub with reefer logistics and documentation desk.',
      ar: 'مركز تجميع وشحن مزود بلوجستيات التبريد ومكتب للوثائق.',
    },
    result: {
      en: 'Faster, fully traceable shipments to Gulf and European customers.',
      ar: 'شحنات أسرع وقابلة للتتبع بالكامل لعملاء الخليج وأوروبا.',
    },
    images: ['port-containers', 'port-ship', 'port-aerial', 'citrus-leaves'],
  },
]
