import { ArrowRight } from 'lucide-react';

interface Props {
  t: (key: string) => string;
  onBack?: () => void;
}

export function PrivacyPolicyPage({ onBack }: Props) {
  return (
    <div className="p-4 space-y-6 pb-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        {onBack && (
          <button onClick={onBack} className="p-2 rounded-lg bg-white/10">
            <ArrowRight size={18} className="text-white" />
          </button>
        )}
        <div>
          <h2 className="text-white font-bold text-xl">سياسة الخصوصية</h2>
          <p className="text-white/50 text-sm">آخر تحديث: مايو 2026</p>
        </div>
      </div>

      {/* Content */}
      {[
        {
          title: '1. جمع البيانات',
          body: `نجمع المعلومات التالية لتقديم خدمة أفضل:\n• بيانات الحساب: الاسم، البريد الإلكتروني، رقم الهاتف\n• بيانات السيارة: الماركة، الموديل، السنة، رقم اللوحة\n• سجلات الصيانة والتشخيص\n• الموقع الجغرافي (لإيجاد مراكز الخدمة القريبة)\n• صور السيارة المُرفعة للتشخيص`,
        },
        {
          title: '2. استخدام البيانات',
          body: `تُستخدم بياناتك حصرياً لـ:\n• تشخيص مشاكل سيارتك بالذكاء الاصطناعي\n• تتبع سجلات الصيانة\n• إيجاد مراكز الخدمة القريبة منك\n• تحسين خدمات التطبيق\n\nلا نبيع بياناتك أبداً لأطراف ثالثة.`,
        },
        {
          title: '3. حماية البيانات',
          body: `نستخدم معايير أمان عالية:\n• تشفير SSL/TLS لكل الاتصالات\n• Firebase Security Rules لحماية قاعدة البيانات\n• لا نخزن معلومات الدفع — نستخدم مزودين معتمدين\n• بياناتك محمية بكلمة مرور ومصادقة ثنائية`,
        },
        {
          title: '4. الكاميرا والميكروفون',
          body: `نطلب صلاحية الكاميرا والميكروفون فقط عند استخدام ميزة التشخيص:\n• الصور تُرفع إلى Firebase Storage المشفّر\n• تُستخدم للتحليل بالذكاء الاصطناعي فقط\n• يمكنك حذفها في أي وقت من إعدادات حسابك`,
        },
        {
          title: '5. الموقع الجغرافي',
          body: `نستخدم موقعك فقط لـ:\n• إيجاد مراكز الخدمة الأقرب إليك\n• لا نتتبع موقعك في الخلفية\n• يمكنك إلغاء الصلاحية في إعدادات هاتفك`,
        },
        {
          title: '6. حقوقك',
          body: `لديك الحق في:\n• طلب نسخة من بياناتك\n• تعديل أو حذف بياناتك\n• إلغاء حسابك بالكامل\n• التواصل معنا للاستفسار: support@superherocar.app`,
        },
        {
          title: '7. التحديثات',
          body: `نحتفظ بحق تحديث هذه السياسة. سنخطرك عبر الإشعارات عند أي تغيير جوهري. استمرارك في استخدام التطبيق بعد التحديث يعني موافقتك.`,
        },
      ].map((section, i) => (
        <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-4">
          <h3 className="text-[#d4a017] font-bold mb-3">{section.title}</h3>
          <p className="text-white/70 text-sm leading-relaxed whitespace-pre-line" dir="rtl">
            {section.body}
          </p>
        </div>
      ))}

      <div className="text-center py-4">
        <p className="text-white/30 text-xs">
          Super Hero In Your Car — جميع الحقوق محفوظة © 2026
        </p>
        <p className="text-white/20 text-xs mt-1">support@superherocar.app</p>
      </div>
    </div>
  );
}
