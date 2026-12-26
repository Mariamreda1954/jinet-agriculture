import type { L, LList } from './types'

export type LegalPage = { title: L; body: LList; updated: string }

/** Short text from the live site. Jinet's legal team must supply the full versions before launch. */
export const legal: Record<'privacy' | 'terms' | 'cookies', LegalPage> = {
  privacy: {
    title: { en: 'Privacy Policy', ar: 'سياسة الخصوصية' },
    updated: '2026-11-22',
    body: {
      en: ['This Privacy Policy explains how Jinet Agriculture Corporation collects, uses and protects personal data submitted through this website, including contact, partnership, supplier and job-application forms.'],
      ar: ['توضح سياسة الخصوصية هذه كيفية جمع جينيت – مؤسسة زراعية للبيانات الشخصية المقدمة عبر هذا الموقع واستخدامها وحمايتها، بما في ذلك نماذج التواصل والشراكات والموردين وطلبات التوظيف.'],
    },
  },
  terms: {
    title: { en: 'Terms of Use', ar: 'شروط الاستخدام' },
    updated: '2026-11-22',
    body: {
      en: ['By using this website you agree to these terms. Content is provided for general information about Jinet Agriculture Corporation and may change without notice.'],
      ar: ['باستخدامك لهذا الموقع فإنك توافق على هذه الشروط. يُقدَّم المحتوى لأغراض المعلومات العامة عن جينيت – مؤسسة زراعية وقد يتغير دون إشعار.'],
    },
  },
  cookies: {
    title: { en: 'Cookie Policy', ar: 'سياسة ملفات تعريف الارتباط' },
    updated: '2026-11-22',
    body: {
      en: ['We use essential cookies to run this website and, with your consent, analytics and marketing cookies to understand how it is used. You can change your choice at any time by clearing your browser storage.'],
      ar: ['نستخدم ملفات تعريف الارتباط الضرورية لتشغيل الموقع، وبموافقتك ملفات التحليلات والتسويق لفهم كيفية استخدامه. يمكنك تغيير اختيارك في أي وقت بمسح بيانات المتصفح.'],
    },
  },
}
