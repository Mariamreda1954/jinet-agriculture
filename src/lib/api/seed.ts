import { contentSeed, type StoredContent } from './contentSeed'
import type { Application, CareerInput, Section } from './types'

export type StoredCareer = CareerInput & { id: string; createdAt: string }
export type Store = { careers: StoredCareer[]; sections: Section[]; locations: Section[]; applications: Application[]; content: StoredContent }

const sections: Section[] = [
  { id: 'agronomy', nameEn: 'Agronomy', nameAr: 'الهندسة الزراعية' },
  { id: 'engineering', nameEn: 'Engineering', nameAr: 'الهندسة' },
  { id: 'operations', nameEn: 'Operations', nameAr: 'العمليات' },
  { id: 'commercial', nameEn: 'Commercial & Export', nameAr: 'المبيعات والتصدير' },
]
const locations: Section[] = [
  { id: 'west-minya', nameEn: 'West Minya Farm', nameAr: 'مزرعة غرب المنيا' },
  { id: 'east-owainat', nameEn: 'East Owainat', nameAr: 'شرق العوينات' },
  { id: 'toshka', nameEn: 'Toshka', nameAr: 'توشكى' },
  { id: 'cairo', nameEn: 'Cairo HQ', nameAr: 'المقر الرئيسي بالقاهرة' },
]

// Titles and qualifications come from the live site.
// SAMPLE TEXT: skills and responsibilities were written for this demo. Jinet must replace them.
const careers: StoredCareer[] = [
  {
    id: 'senior-agronomist', createdAt: '2026-12-10T09:00:00.000Z', status: 'open', type: 'full_time', sectionId: 'agronomy', locationId: 'west-minya',
    titleEn: 'Senior Agronomist', titleAr: 'مهندس زراعي أول',
    qualificationsEn: ['BSc in Agriculture; MSc preferred', '7+ years in commercial farming', 'Experience with citrus or field crops', 'Strong soil and nutrition knowledge'],
    qualificationsAr: ['بكالوريوس زراعة ويفضل الماجستير', 'خبرة 7 سنوات أو أكثر في الزراعة التجارية', 'خبرة في الموالح أو المحاصيل الحقلية', 'معرفة قوية بالتربة والتغذية'],
    skillsEn: ['Crop planning', 'Soil and leaf analysis', 'Leading field teams'],
    skillsAr: ['تخطيط المحاصيل', 'تحليل التربة والأوراق', 'قيادة فرق العمل في الحقل'],
    responsibilitiesEn: ['Plan each season’s crops and inputs', 'Inspect fields and act on pests or disease early', 'Report yield and quality to the farm manager'],
    responsibilitiesAr: ['تخطيط محاصيل كل موسم ومستلزماته', 'فحص الحقول والتعامل المبكر مع الآفات والأمراض', 'رفع تقارير الإنتاج والجودة إلى مدير المزرعة'],
  },
  {
    id: 'irrigation-engineer', createdAt: '2026-12-08T09:00:00.000Z', status: 'open', type: 'full_time', sectionId: 'engineering', locationId: 'east-owainat',
    titleEn: 'Irrigation Engineer', titleAr: 'مهندس ري',
    qualificationsEn: ['BSc in Civil, Mechanical or Agricultural Engineering', '4+ years designing drip or pivot systems', 'AutoCAD and hydraulic design software'],
    qualificationsAr: ['بكالوريوس هندسة مدنية أو ميكانيكية أو زراعية', 'خبرة 4 سنوات في تصميم أنظمة التنقيط والري المحوري', 'إجادة AutoCAD وبرامج التصميم الهيدروليكي'],
    skillsEn: ['Hydraulic design', 'Pump and pivot maintenance', 'Reading flow and moisture data'],
    skillsAr: ['التصميم الهيدروليكي', 'صيانة المضخات وأجهزة الري المحوري', 'قراءة بيانات التدفق والرطوبة'],
    responsibilitiesEn: ['Design irrigation networks for new blocks', 'Supervise installation and testing', 'Set watering schedules with the agronomy team'],
    responsibilitiesAr: ['تصميم شبكات الري للقطع الجديدة', 'الإشراف على التركيب والاختبار', 'وضع جداول الري مع فريق الهندسة الزراعية'],
  },
  {
    id: 'pack-house-supervisor', createdAt: '2026-12-05T09:00:00.000Z', status: 'open', type: 'full_time', sectionId: 'operations', locationId: 'toshka',
    titleEn: 'Pack-House Supervisor', titleAr: 'مشرف محطة تعبئة',
    qualificationsEn: ['3+ years in fresh-produce packing', 'Knowledge of HACCP and the cold chain', 'Team leadership'],
    qualificationsAr: ['خبرة 3 سنوات في تعبئة المنتجات الطازجة', 'معرفة بنظام HACCP وسلسلة التبريد', 'قيادة فرق العمل'],
    skillsEn: ['Shift planning', 'Quality checks', 'Clear daily reporting'],
    skillsAr: ['تنظيم الورديات', 'فحوص الجودة', 'إعداد تقارير يومية واضحة'],
    responsibilitiesEn: ['Run the daily packing line', 'Check grading, labels and temperatures', 'Keep the pack-house safe and clean'],
    responsibilitiesAr: ['إدارة خط التعبئة اليومي', 'مراجعة الفرز والملصقات ودرجات الحرارة', 'الحفاظ على سلامة المحطة ونظافتها'],
  },
  {
    id: 'export-sales-executive', createdAt: '2026-12-01T09:00:00.000Z', status: 'open', type: 'full_time', sectionId: 'commercial', locationId: 'cairo',
    titleEn: 'Export Sales Executive', titleAr: 'مسؤول مبيعات تصدير',
    qualificationsEn: ['3+ years in fresh-produce export sales', 'Fluent English; another language is a plus', 'Experience with GCC or EU buyers'],
    qualificationsAr: ['خبرة 3 سنوات في مبيعات تصدير المنتجات الطازجة', 'إجادة الإنجليزية ويفضل لغة أخرى', 'خبرة مع مشترين من الخليج أو أوروبا'],
    skillsEn: ['Negotiation', 'Export documents', 'Account management'],
    skillsAr: ['التفاوض', 'مستندات التصدير', 'إدارة حسابات العملاء'],
    responsibilitiesEn: ['Find and look after export customers', 'Prepare quotes and follow orders to delivery', 'Share market prices and demand with the farms'],
    responsibilitiesAr: ['استقطاب عملاء التصدير ومتابعتهم', 'إعداد عروض الأسعار ومتابعة الطلبات حتى التسليم', 'مشاركة أسعار السوق والطلب مع المزارع'],
  },
]

const firstNames = ['Amira', 'Basel', 'Dina', 'Fady', 'Hala', 'Karim', 'Laila', 'Nabil', 'Omar', 'Rania', 'Salma', 'Tarek', 'Wael', 'Yara', 'Ziad']
const lastNames = ['Sample', 'Example', 'Demo']

/** 45 invented people. The surnames and example.com addresses make that obvious. */
const applications: Application[] = Array.from({ length: 45 }, (_, i) => {
  const first = firstNames[i % firstNames.length]!
  const last = lastNames[Math.floor(i / firstNames.length)]!
  const career = i % 6 === 5 ? null : careers[i % careers.length]!
  return {
    id: `sample-${i + 1}`,
    careerId: career?.id ?? null,
    careerTitle: career?.titleEn ?? '',
    position: career ? undefined : 'Farm accountant',
    fullName: `${first} ${last}`,
    email: `${first}.${last}@example.com`.toLowerCase(),
    phone: `0100000${String(i + 1).padStart(4, '0')}`,
    linkedinUrl: i % 3 === 0 ? 'https://www.linkedin.com/in/example' : undefined,
    coverNote: i % 2 === 0 ? 'This is a sample application for the demo.' : undefined,
    consent: true,
    cvFileName: `${first}-${last}-CV.pdf`,
    appliedAt: new Date(Date.UTC(2026, 11, 20, 12) - i * 11 * 3_600_000).toISOString(),
  }
})

export const createSeed = (): Store => ({ ...structuredClone({ careers, sections, locations, applications }), content: contentSeed() })
