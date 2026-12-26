import type { FruitKind } from '@/brand/FruitShape'
import type { ImageName } from './images'
import type { Fact, L, LList } from './types'

export const productCategories = {
  fruits: { en: 'Fruits', ar: 'فواكه' },
  vegetables: { en: 'Vegetables', ar: 'خضروات' },
  grains: { en: 'Grains', ar: 'حبوب' },
} satisfies Record<string, L>

export type ProductCategory = keyof typeof productCategories
export type Product = {
  slug: string
  title: L
  category: ProductCategory
  summary: L
  body: LList
  /** Months available, 1 to 12. */
  months: number[]
  varieties: LList
  packaging: LList
  markets: Fact<LList>
  image: ImageName
  gallery: ImageName[]
  /** The matching abstract shape from the brand manual, where there is one. */
  shape?: FruitKind
}

export const products: Product[] = [
  {
    slug: 'valencia-oranges',
    title: { en: 'Valencia Oranges', ar: 'برتقال فالنسيا' },
    category: 'fruits',
    summary: {
      en: 'Juicy, sweet Valencia oranges grown on reclaimed land and packed for export.',
      ar: 'برتقال فالنسيا عصيري حلو المذاق، يُزرع في أراضٍ مستصلحة ويُعبأ للتصدير.',
    },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [1, 2, 3, 4, 5, 12],
    varieties: { en: ['Valencia Late', 'Navel'], ar: ['فالنسيا متأخر', 'بسرة'] },
    packaging: {
      en: ['15 kg open-top carton', '8 kg retail carton', 'Bulk bins'],
      ar: ['كرتونة مفتوحة 15 كجم', 'كرتونة تجزئة 8 كجم', 'صناديق سائبة'],
    },
    markets: {
      value: { en: ['Saudi Arabia', 'UAE', 'Netherlands', 'Russia'], ar: ['السعودية', 'الإمارات', 'هولندا', 'روسيا'] },
      verified: false,
    },
    image: 'orange-close',
    gallery: ['citrus-leaves', 'orange-tree', 'citrus-basket'],
    shape: 'orange',
  },
  {
    slug: 'pomegranates',
    title: { en: 'Pomegranates', ar: 'رمان' },
    category: 'fruits',
    summary: {
      en: 'Deep-red Wonderful pomegranates with juicy, sweet-tart arils — one of Egypt’s signature exports.',
      ar: 'رمان «وندرفول» بلون أحمر عميق وحبات عصيرية حلوة مائلة للحموضة؛ من أبرز صادرات مصر.',
    },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعها جينيت وتحصدها وتعبئها مع إمكانية تتبع كاملة.'],
    },
    months: [9, 10, 11, 12],
    varieties: { en: ['Wonderful', 'Manfalouty'], ar: ['وندرفول', 'منفلوطي'] },
    packaging: {
      en: ['4 kg open-top carton', '3.5 kg export carton', 'Arils in 250 g cups (processed)'],
      ar: ['كرتونة مفتوحة 4 كجم', 'كرتونة تصدير 3.5 كجم', 'حبات في أكواب 250 جم (مصنّعة)'],
    },
    markets: {
      value: { en: ['Saudi Arabia', 'UAE', 'Netherlands', 'Russia'], ar: ['السعودية', 'الإمارات', 'هولندا', 'روسيا'] },
      verified: false,
    },
    image: 'pomegranate-cut',
    gallery: ['zip-pomegranates', 'pomegranate-tree', 'pomegranate-open', 'pomegranate-seeds'],
    shape: 'cranberry',
  },
  {
    slug: 'strawberries',
    title: { en: 'Strawberries', ar: 'فراولة' },
    category: 'fruits',
    summary: {
      en: 'Sweet, aromatic winter strawberries picked by hand and cooled within hours.',
      ar: 'فراولة شتوية حلوة عطرية تُقطف يدويًا وتُبرَّد خلال ساعات.',
    },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعها جينيت وتحصدها وتعبئها مع إمكانية تتبع كاملة.'],
    },
    months: [1, 2, 3, 4, 11, 12],
    varieties: { en: ['Festival', 'Fortuna', 'Sensation'], ar: ['فستيفال', 'فورتونا', 'سنسيشن'] },
    packaging: {
      en: ['250 g & 500 g punnets', '2 kg trays', 'IQF frozen (processed)'],
      ar: ['علب 250 و500 جم', 'صواني 2 كجم', 'مجمدة IQF (مصنّعة)'],
    },
    markets: { value: { en: ['UK', 'Germany', 'Gulf'], ar: ['المملكة المتحدة', 'ألمانيا', 'الخليج'] }, verified: false },
    image: 'straw-pile',
    gallery: ['zip-strawberries', 'straw-basket', 'straw-hand', 'greenhouse-berry'],
    shape: 'cranberry',
  },
  {
    slug: 'tomatoes',
    title: { en: 'Tomatoes', ar: 'طماطم' },
    category: 'vegetables',
    summary: {
      en: 'Firm, flavourful field and greenhouse tomatoes for fresh markets and processing.',
      ar: 'طماطم متماسكة غنية بالنكهة من الحقول والصوب للأسواق الطازجة والتصنيع.',
    },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [1, 2, 3, 4, 5, 10, 11, 12],
    varieties: { en: ['Round', 'Plum', 'Cherry'], ar: ['مستديرة', 'بلحية', 'شيري'] },
    packaging: { en: ['6 kg crate', '250 g punnet (cherry)'], ar: ['صندوق 6 كجم', 'علبة 250 جم (شيري)'] },
    markets: { value: { en: ['Saudi Arabia', 'Libya', 'Sudan'], ar: ['السعودية', 'ليبيا', 'السودان'] }, verified: false },
    image: 'tomato-vine',
    gallery: ['zip-tomatoes', 'tomato-pile', 'tomato-plant', 'greenhouse', 'punnets'],
    shape: 'tomato',
  },
  {
    slug: 'mandarins',
    title: { en: 'Mandarins', ar: 'يوسفي' },
    category: 'fruits',
    summary: { en: 'Easy-peel mandarins with bright colour and balanced sweetness.', ar: 'يوسفي سهل التقشير بلون زاهٍ وحلاوة متوازنة.' },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [1, 2, 11, 12],
    varieties: { en: ['Murcott', 'Fremont'], ar: ['موركت', 'فريمونت'] },
    packaging: { en: ['10 kg carton', '2.3 kg net bags'], ar: ['كرتونة 10 كجم', 'شباك 2.3 كجم'] },
    markets: { value: { en: ['UAE', 'UK', 'Kuwait'], ar: ['الإمارات', 'المملكة المتحدة', 'الكويت'] }, verified: false },
    image: 'produce-mandarin',
    gallery: ['orange-laden', 'orange-branch'],
    shape: 'orange',
  },
  {
    slug: 'potatoes',
    title: { en: 'Potatoes', ar: 'بطاطس' },
    category: 'vegetables',
    summary: {
      en: 'Export-grade table and processing potatoes from desert-grown fields.',
      ar: 'بطاطس مائدة وتصنيع بجودة التصدير من حقول صحراوية.',
    },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [1, 2, 3, 4, 5],
    varieties: { en: ['Spunta', 'Cara', 'Lady Rosetta'], ar: ['سبونتا', 'كارا', 'ليدي روزيتا'] },
    packaging: { en: ['25 kg mesh bags', '1 tonne big bags'], ar: ['شباك 25 كجم', 'أكياس جامبو 1 طن'] },
    markets: { value: { en: ['EU', 'Russia', 'Gulf'], ar: ['الاتحاد الأوروبي', 'روسيا', 'الخليج'] }, verified: false },
    image: 'potato-hands',
    gallery: ['potato-pile', 'potato-field'],
  },
  {
    slug: 'carrots',
    title: { en: 'Carrots', ar: 'جزر' },
    category: 'vegetables',
    summary: { en: 'Sweet, crunchy carrots washed, graded and packed to order.', ar: 'جزر حلو مقرمش يُغسل ويُدرّج ويُعبأ حسب الطلب.' },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [1, 2, 3, 4, 12],
    varieties: { en: ['Nantes'], ar: ['نانت'] },
    packaging: { en: ['10 kg bags', '1 kg retail bags'], ar: ['أكياس 10 كجم', 'أكياس تجزئة 1 كجم'] },
    markets: { value: { en: ['UAE', 'Qatar', 'Europe'], ar: ['الإمارات', 'قطر', 'أوروبا'] }, verified: false },
    image: 'produce-carrots',
    gallery: ['zip-carrots', 'crate-veg'],
    shape: 'carrot',
  },
  {
    slug: 'green-asparagus',
    title: { en: 'Green Asparagus', ar: 'هليون أخضر' },
    category: 'vegetables',
    summary: { en: 'Tender green asparagus, hand-harvested and shipped cold.', ar: 'هليون أخضر طري يُحصد يدويًا ويُشحن مبردًا.' },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [2, 3, 4, 10, 11],
    varieties: { en: ['Green spears (16–22 mm)'], ar: ['رماح خضراء (16–22 مم)'] },
    packaging: { en: ['5 kg carton', '500 g bunches'], ar: ['كرتونة 5 كجم', 'حزم 500 جم'] },
    markets: { value: { en: ['Europe', 'UK'], ar: ['أوروبا', 'المملكة المتحدة'] }, verified: false },
    image: 'produce-asparagus',
    gallery: ['zip-asparagus'],
    shape: 'cucumber',
  },
  {
    slug: 'wheat',
    title: { en: 'Wheat', ar: 'قمح' },
    category: 'grains',
    summary: {
      en: 'High-quality wheat supporting Egypt’s strategic food-security goals.',
      ar: 'قمح عالي الجودة يدعم أهداف الأمن الغذائي الاستراتيجية لمصر.',
    },
    body: {
      en: ['Grown, harvested and packed by Jinet under full traceability.'],
      ar: ['تزرعه جينيت وتحصده وتعبئه مع إمكانية تتبع كاملة.'],
    },
    months: [4, 5],
    varieties: { en: ['Bread wheat'], ar: ['قمح الخبز'] },
    packaging: { en: ['Bulk', '50 kg bags'], ar: ['سائب', 'أجولة 50 كجم'] },
    markets: { value: { en: ['Local market'], ar: ['السوق المحلي'] }, verified: false },
    image: 'wheat-close',
    gallery: ['wheat-sky', 'combine-wheat', 'wheat-harvest'],
    shape: 'pea',
  },
]
