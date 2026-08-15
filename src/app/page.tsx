import {
  LayoutGrid,
  Lightbulb,
  MessageCircle,
  Share2,
  Smartphone,
  Sparkles,
  ThumbsUp,
  Users,
  Zap,
} from "lucide-react";
import CreateSessionButton from "@/components/CreateSessionButton";

const steps = [
  {
    icon: Sparkles,
    title: "أنشئ الجلسة",
    text: "اضغط زر الإنشاء وستحصل فورًا على رابطين: رابط لمشاركته مع الأعضاء، ورابط المسؤول يبقى معك.",
  },
  {
    icon: Share2,
    title: "شارك الرابط",
    text: "أرسل رابط الجلسة لأعضاء فريقك عبر أي تطبيق. لا يحتاج أحد إلى تسجيل أو كلمة مرور.",
  },
  {
    icon: LayoutGrid,
    title: "تنقّل بين المواضيع",
    text: "اسحب الشاشة يمينًا للانتقال إلى الموضوع التالي، ويسارًا للرجوع، أو اضغط زر الشبكة لعرض كل المواضيع.",
  },
  {
    icon: ThumbsUp,
    title: "أضف أفكارًا وصوّت",
    text: "اكتب أفكارك في كل موضوع، أعطِ إعجابك أو عدم إعجابك لأفكار الآخرين، وعلّق عليها لتطويرها.",
  },
];

const features = [
  { icon: Zap, title: "بدون تسجيل", text: "افتح الرابط وابدأ فورًا" },
  { icon: Smartphone, title: "مصمم للجوال", text: "تجربة سريعة ومريحة" },
  { icon: Users, title: "جماعي فوري", text: "تتحدّث الأفكار والتصويتات خلال ثوانٍ" },
];

export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <section className="relative overflow-hidden bg-gradient-to-bl from-indigo-600 via-violet-600 to-fuchsia-600 px-6 pb-16 pt-14 text-white">
        <div className="pointer-events-none absolute -top-16 -start-16 size-56 rounded-full bg-white/10 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-10 -end-10 size-48 rounded-full bg-fuchsia-300/20 blur-2xl" />
        <div className="relative flex flex-col items-center text-center">
          <div className="grid size-20 place-items-center rounded-3xl bg-white/15 ring-1 ring-white/30 backdrop-blur">
            <Lightbulb size={40} className="text-amber-200" />
          </div>
          <h1 className="mt-5 text-3xl font-black leading-relaxed">
            عصف ذهني جماعي
          </h1>
          <p className="mt-2 text-sm leading-7 text-indigo-100">
            أنشئ جلسة، شارك الرابط، واجمعوا الأفكار في مواضيع متعددة مع تصويت
            وتعليقات — بدون تسجيل.
          </p>
        </div>
      </section>

      <section className="-mt-8 px-5">
        <CreateSessionButton />
      </section>

      <section className="mt-10 px-5">
        <h2 className="mb-4 text-lg font-extrabold text-slate-900">
          كيف تستخدم المنصة؟
        </h2>
        <ol className="space-y-3">
          {steps.map((step, i) => (
            <li
              key={step.title}
              className="flex gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
            >
              <div className="relative shrink-0">
                <div className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                  <step.icon size={22} />
                </div>
                <span className="absolute -top-1.5 -start-1.5 grid size-5 place-items-center rounded-full bg-indigo-600 text-[10px] font-black text-white">
                  {i + 1}
                </span>
              </div>
              <div className="min-w-0">
                <h3 className="font-extrabold text-slate-800">{step.title}</h3>
                <p className="mt-1 text-[13px] leading-6 text-slate-500">
                  {step.text}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8 grid grid-cols-3 gap-2 px-5">
        {features.map((f) => (
          <div
            key={f.title}
            className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-3 text-center shadow-sm"
          >
            <f.icon size={20} className="text-violet-600" />
            <span className="mt-2 text-xs font-extrabold text-slate-800">
              {f.title}
            </span>
            <span className="mt-0.5 text-[10px] leading-4 text-slate-400">
              {f.text}
            </span>
          </div>
        ))}
      </section>

      <section className="mt-10 mb-0 flex flex-1 items-end px-5 pb-8">
        <div className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-100 py-4 text-xs text-slate-400">
          <MessageCircle size={14} />
          كل فكرة قابلة للتصويت والتعليق — والتعديل متاح لصاحبها فقط
        </div>
      </section>
    </main>
  );
}
