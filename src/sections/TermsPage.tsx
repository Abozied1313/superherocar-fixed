import { ArrowRight } from 'lucide-react';

interface Props {
  t: (key: string) => string;
  onBack?: () => void;
}

export function TermsPage({ onBack }: Props) {
  return (
    <div className="p-4 space-y-6 pb-20">
      <div className="flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="p-2 rounded-lg bg-white/10">
            <ArrowRight size={18} className="text-white" />
          </button>
        )}
        <div>
          <h2 className="text-white font-bold text-xl">شروط الاستخدام</h2>
          <p className="text-white/50 text-sm">آخر تحديث: مايو 2026</p>
        </div>
      </div>

      {[
        {
          title: '1. قبول الشروط',
          body: 'باستخدامك لتطبيق Super Hero In Your Car، فأنت توافق على هذه الشروط. إذا كنت لا توافق، يرجى التوقف عن استخدام التطبيق.',
        },
        {
          title: '2. طبيعة الخدمة',
          body: 'يقدم التطبيق تشخيصاً استرشادياً بالذكاء الاصطناعي. نتائج التشخيص ليست بديلاً عن الفحص الفعلي من ميكانيكي معتمد. نوصي دائماً بالتحقق من أي تشخيص مع متخصص.',
        },
        {
          title: '3. مسؤولية المستخدم',
          body: 'أنت مسؤول عن:\n• دقة المعلومات التي تدخلها\n• سلامة استخدام السيارة بناءً على التشخيص\n• الحفاظ على سرية بيانات حسابك',
        },
        {
          title: '4. حدود المسؤولية',
          body: 'لا يتحمل التطبيق أي مسؤولية عن:\n• قرارات الإصلاح المبنية على التشخيص\n• خسائر ناتجة عن أعطال السيارة\n• بيانات وقعت بسبب إهمال المستخدم',
        },
        {
          title: '5. الاستخدام المقبول',
          body: 'يُحظر استخدام التطبيق لـ:\n• نشر معلومات كاذبة أو مضللة\n• أي نشاط غير قانوني\n• إساءة استخدام نظام التشخيص أو المساعد الذكي',
        },
        {
          title: '6. الملكية الفكرية',
          body: 'جميع محتويات التطبيق — النصوص، الأيقونات، الكود، نماذج الذكاء الاصطناعي — محمية بحقوق الملكية الفكرية ولا يُسمح بنسخها أو توزيعها.',
        },
        {
          title: '7. التواصل',
          body: 'لأي استفسار أو شكوى:\nالبريد: support@superherocar.app\nسنرد خلال 48 ساعة عمل.',
        },
      ].map((s, i) => (
        <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="text-[#d4a017] font-bold mb-3">{s.title}</h3>
          <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line" dir="rtl">{s.body}</p>
        </div>
      ))}

      <div className="text-center py-4">
        <p className="text-white/30 text-xs">Super Hero In Your Car © 2026</p>
      </div>
    </div>
  );
}
