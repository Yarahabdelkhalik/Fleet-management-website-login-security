"use client";

import React from "react";

/**
 * Small, animated "report" mockups shown on each service card.
 * Sample data only (labelled as such). Animations start when the parent
 * <Reveal> gets the `is-visible` class (see .rp-* rules in globals.css).
 */

type Lang = "en" | "ar";
type L = { en: string; ar: string };
const tx = (l: Lang, s: L) => s[l];

const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;

function Frame({ title, lang, children, callout }: { title: L; lang: Lang; children: React.ReactNode; callout?: React.ReactNode }) {
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-xl bg-white text-ink shadow-lift ring-1 ring-black/5">
        <div className="flex items-center gap-1.5 border-b border-line bg-offwhite px-3 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="h-1.5 w-1.5 rounded-full bg-line" />
          <span className="ms-2 truncate text-[10px] font-semibold text-ink-muted">{tx(lang, title)}</span>
          <span className="ms-auto rounded bg-ocean/10 px-1.5 py-0.5 text-[9px] font-semibold text-ocean-strong">
            {lang === "ar" ? "عينة" : "Sample"}
          </span>
        </div>
        <div className="h-[150px] p-3">{children}</div>
      </div>
      {callout}
    </div>
  );
}

function Callout({ children, tone = "ocean", delay = 900 }: { children: React.ReactNode; tone?: "ocean" | "warn" | "mint"; delay?: number }) {
  const ring = tone === "warn" ? "ring-warn/40" : tone === "mint" ? "ring-mint/50" : "ring-sky/40";
  return (
    <div
      className={`rp-pop absolute -bottom-4 end-[-10px] w-[62%] rounded-lg bg-white/95 p-2.5 text-ink shadow-lift ring-2 ${ring} backdrop-blur-sm`}
      style={d(delay)}
    >
      {children}
    </div>
  );
}

const Row = ({ i, children }: { i: number; children: React.ReactNode }) => (
  <div className="rp-fade flex items-center gap-2 border-b border-line/70 py-1 text-[9px] last:border-0" style={d(150 + i * 90)}>
    {children}
  </div>
);

/* ---------------------------- per-service reports ---------------------------- */

function Gps({ lang }: { lang: Lang }) {
  return (
    <Frame
      lang={lang}
      title={{ en: "Trips report", ar: "تقرير الرحلات" }}
      callout={
        <Callout>
          <p className="text-[9px] font-semibold text-ocean-strong">{lang === "ar" ? "رحلة مكتملة" : "Trip completed"}</p>
          <p className="text-[11px] font-bold">{lang === "ar" ? "الشاحنة 14 · 142 كم" : "Truck 14 · 142 km"}</p>
        </Callout>
      }
    >
      <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
        <rect width="220" height="120" rx="8" fill="#EEF2F6" />
        <g stroke="#DDE3EA" strokeWidth="6" fill="none" strokeLinecap="round">
          <path d="M0 40 C 60 30, 120 70, 220 50" />
          <path d="M40 120 C 60 80, 120 60, 150 0" />
          <path d="M0 95 C 80 90, 150 100, 220 88" />
        </g>
        <path className="rp-line" pathLength={1} d="M20 105 C 50 90, 70 70, 100 62 S 150 40, 190 22" stroke="#2A7EBD" strokeWidth="3.5" fill="none" strokeLinecap="round" style={d(200)} />
        <circle cx="20" cy="105" r="5" fill="#14213D" />
        <circle className="rp-pop" cx="190" cy="22" r="6" fill="#65C2C8" stroke="#fff" strokeWidth="2" style={d(1100)} />
      </svg>
    </Frame>
  );
}

function Maintenance({ lang }: { lang: Lang }) {
  const rows = [
    { v: lang === "ar" ? "الشاحنة 07" : "Truck 07", p: 92, c: "#7FC4A5" },
    { v: lang === "ar" ? "الشاحنة 14" : "Truck 14", p: 64, c: "#C98A1B" },
    { v: lang === "ar" ? "الشاحنة 21" : "Truck 21", p: 81, c: "#7FC4A5" },
    { v: lang === "ar" ? "فان 03" : "Van 03", p: 38, c: "#C2413A" },
  ];
  return (
    <Frame
      lang={lang}
      title={{ en: "Vehicle health", ar: "حالة المركبات" }}
      callout={
        <Callout tone="warn">
          <p className="text-[9px] font-semibold text-warn">{lang === "ar" ? "صيانة قادمة" : "Service due"}</p>
          <p className="text-[11px] font-bold">{lang === "ar" ? "تغيير الزيت خلال 3 أيام" : "Oil change in 3 days"}</p>
        </Callout>
      }
    >
      <div className="space-y-2.5 pt-1">
        {rows.map((r, i) => (
          <div key={r.v} className="rp-fade flex items-center gap-2 text-[9px]" style={d(120 + i * 100)}>
            <span className="w-14 shrink-0 font-semibold">{r.v}</span>
            <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
              <span className="rp-barx block h-full rounded-full" style={{ width: `${r.p}%`, backgroundColor: r.c, ...d(250 + i * 120) }} />
            </span>
            <span className="w-7 text-end font-semibold text-ink-muted">{r.p}%</span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

function Bars({ values, highlight, color = "#2A7EBD" }: { values: number[]; highlight?: number; color?: string }) {
  return (
    <div className="flex h-[110px] items-end gap-1.5 border-b border-s border-line ps-1">
      {values.map((v, i) => (
        <span
          key={i}
          className="rp-bar flex-1 rounded-t-[3px]"
          style={{ height: `${v}%`, backgroundColor: i === highlight ? "#C2413A" : color, ...d(150 + i * 70) }}
        />
      ))}
    </div>
  );
}

function Fuel({ lang }: { lang: Lang }) {
  return (
    <Frame
      lang={lang}
      title={{ en: "Fuel consumption", ar: "استهلاك الوقود" }}
      callout={
        <Callout tone="warn">
          <p className="text-[9px] font-semibold text-danger">{lang === "ar" ? "انخفاض غير طبيعي" : "Unusual drop"}</p>
          <div className="flex items-baseline justify-between">
            <p className="text-[11px] font-bold">{lang === "ar" ? "الشاحنة 21" : "Truck 21"}</p>
            <p className="text-[11px] font-bold text-danger" dir="ltr">−38 L</p>
          </div>
        </Callout>
      }
    >
      <Bars values={[62, 70, 55, 78, 66, 30, 72, 68]} highlight={5} />
      <div className="mt-1 flex justify-between text-[8px] text-ink-muted" dir="ltr">
        <span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span>
      </div>
    </Frame>
  );
}

function Driver({ lang }: { lang: Lang }) {
  const rows = [
    { n: lang === "ar" ? "أحمد سمير" : "Ahmed Samir", s: 94 },
    { n: lang === "ar" ? "محمود عادل" : "Mahmoud Adel", s: 87 },
    { n: lang === "ar" ? "كريم فتحي" : "Karim Fathy", s: 79 },
    { n: lang === "ar" ? "يوسف نبيل" : "Youssef Nabil", s: 61 },
  ];
  return (
    <Frame
      lang={lang}
      title={{ en: "Driver scorecard", ar: "تقييم السائقين" }}
      callout={
        <Callout tone="mint">
          <p className="text-[9px] font-semibold text-ocean-strong">{lang === "ar" ? "هذا الأسبوع" : "This week"}</p>
          <p className="text-[11px] font-bold">{lang === "ar" ? "متوسط الأسطول 80 من 100" : "Fleet average 80/100"}</p>
        </Callout>
      }
    >
      <div>
        {rows.map((r, i) => (
          <Row key={r.n} i={i}>
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-navy text-[8px] font-bold text-white">{i + 1}</span>
            <span className="flex-1 font-semibold">{r.n}</span>
            <span
              className={`rounded px-1.5 py-0.5 font-bold ${r.s >= 85 ? "bg-mint/25 text-navy" : r.s >= 70 ? "bg-sky/15 text-ocean-strong" : "bg-danger/10 text-danger"}`}
            >
              {r.s}
            </span>
          </Row>
        ))}
      </div>
    </Frame>
  );
}

function Documents({ lang }: { lang: Lang }) {
  const rows = [
    { n: lang === "ar" ? "رخصة الشاحنة 07" : "Truck 07 license", s: lang === "ar" ? "سارية" : "Valid", c: "bg-mint/25 text-navy" },
    { n: lang === "ar" ? "تأمين الشاحنة 14" : "Truck 14 insurance", s: lang === "ar" ? "18 يومًا" : "18 days", c: "bg-warn/15 text-warn" },
    { n: lang === "ar" ? "رخصة السائق كريم" : "Driver license, Karim", s: lang === "ar" ? "سارية" : "Valid", c: "bg-mint/25 text-navy" },
    { n: lang === "ar" ? "فحص فان 03" : "Van 03 inspection", s: lang === "ar" ? "منتهي" : "Expired", c: "bg-danger/10 text-danger" },
  ];
  return (
    <Frame
      lang={lang}
      title={{ en: "Documents and renewals", ar: "المستندات والتجديدات" }}
      callout={
        <Callout tone="warn">
          <p className="text-[9px] font-semibold text-warn">{lang === "ar" ? "تذكير" : "Reminder sent"}</p>
          <p className="text-[11px] font-bold">{lang === "ar" ? "تجديد التأمين خلال 18 يومًا" : "Insurance renews in 18 days"}</p>
        </Callout>
      }
    >
      <div>
        {rows.map((r, i) => (
          <Row key={r.n} i={i}>
            <span className="flex-1 truncate font-semibold">{r.n}</span>
            <span className={`rounded px-1.5 py-0.5 font-bold ${r.c}`}>{r.s}</span>
          </Row>
        ))}
      </div>
    </Frame>
  );
}

function Cargo({ lang }: { lang: Lang }) {
  return (
    <Frame
      lang={lang}
      title={{ en: "Trailer temperature", ar: "حرارة المقطورة" }}
      callout={
        <Callout tone="mint">
          <p className="text-[9px] font-semibold text-ocean-strong">{lang === "ar" ? "ضمن النطاق" : "In range"}</p>
          <p className="text-[11px] font-bold" dir="ltr">3.8 °C · 2–8 °C</p>
        </Callout>
      }
    >
      <svg viewBox="0 0 220 120" className="h-full w-full" aria-hidden="true">
        <rect x="0" y="34" width="220" height="52" fill="#65C2C8" opacity="0.15" />
        <line x1="0" y1="34" x2="220" y2="34" stroke="#65C2C8" strokeDasharray="4 4" />
        <line x1="0" y1="86" x2="220" y2="86" stroke="#65C2C8" strokeDasharray="4 4" />
        <text x="4" y="30" fontSize="8" fill="#4A5872">8 °C</text>
        <text x="4" y="98" fontSize="8" fill="#4A5872">2 °C</text>
        <path className="rp-line" pathLength={1} d="M0 70 C 20 66, 30 58, 50 60 S 80 72, 100 64 S 140 50, 160 56 S 200 66, 220 60" stroke="#2A7EBD" strokeWidth="3" fill="none" strokeLinecap="round" style={d(200)} />
      </svg>
    </Frame>
  );
}

function Assistant({ lang }: { lang: Lang }) {
  return (
    <Frame lang={lang} title={{ en: "AI assistant", ar: "المساعد الذكي" }}>
      <div className="flex h-full flex-col justify-end gap-2 text-[9px]">
        <div className="rp-fade ms-auto max-w-[80%] rounded-lg rounded-ee-sm bg-navy px-2.5 py-1.5 text-white" style={d(150)}>
          {lang === "ar" ? "أي شاحنة استهلكت وقودًا أكثر هذا الأسبوع؟" : "Which truck used the most fuel this week?"}
        </div>
        <div className="rp-fade max-w-[85%] rounded-lg rounded-es-sm bg-mist px-2.5 py-1.5 text-ink" style={d(700)}>
          {lang === "ar" ? "الشاحنة 21: ‏412 لترًا، أعلى بنسبة 14% من المتوسط." : "Truck 21: 412 L, 14% above the fleet average."}
        </div>
        <div className="rp-fade flex gap-1 ps-1" style={d(1100)}>
          <span className="rp-dot h-1.5 w-1.5 rounded-full bg-ink-muted" />
          <span className="rp-dot h-1.5 w-1.5 rounded-full bg-ink-muted" style={d(150)} />
          <span className="rp-dot h-1.5 w-1.5 rounded-full bg-ink-muted" style={d(300)} />
        </div>
      </div>
    </Frame>
  );
}

function Cameras({ lang }: { lang: Lang }) {
  return (
    <Frame
      lang={lang}
      title={{ en: "Camera events", ar: "أحداث الكاميرات" }}
      callout={
        <Callout tone="warn">
          <p className="text-[9px] font-semibold text-danger">{lang === "ar" ? "فرملة مفاجئة" : "Harsh braking"}</p>
          <p className="text-[11px] font-bold">{lang === "ar" ? "حُفظ المقطع · 11:42" : "Clip saved · 11:42"}</p>
        </Callout>
      }
    >
      <div className="grid h-full grid-cols-2 gap-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rp-fade relative overflow-hidden rounded-md bg-navy" style={d(150 + i * 110)}>
            <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-navy-800 to-transparent" />
            <svg viewBox="0 0 100 60" className="absolute inset-0 h-full w-full opacity-60" aria-hidden="true">
              <path d="M30 60 L48 28 L52 28 L70 60" fill="#1B2B4E" />
              <path d="M50 34 L50 40 M50 46 L50 54" stroke="#fff" strokeWidth="1.5" opacity="0.7" />
            </svg>
            <span className="absolute start-1 top-1 flex items-center gap-0.5 rounded bg-black/40 px-1 text-[7px] text-white">
              <span className={`h-1 w-1 rounded-full ${i === 1 ? "bg-danger" : "bg-mint"}`} />
              {i % 2 === 0 ? (lang === "ar" ? "الطريق" : "Road") : lang === "ar" ? "الكابينة" : "Cabin"}
            </span>
          </div>
        ))}
      </div>
    </Frame>
  );
}

const REPORTS: Record<string, (p: { lang: Lang }) => React.ReactElement> = {
  gps: Gps,
  maintenance: Maintenance,
  fuel: Fuel,
  driver: Driver,
  documents: Documents,
  cargo: Cargo,
  "ai-assistant": Assistant,
  cameras: Cameras,
};

export default function ReportPreview({ id, lang }: { id: string; lang: Lang }) {
  const R = REPORTS[id];
  if (!R) return null;
  return (
    <div className="rp" aria-hidden="true">
      <R lang={lang} />
    </div>
  );
}
