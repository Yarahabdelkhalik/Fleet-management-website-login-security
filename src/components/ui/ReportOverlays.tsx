"use client";

import React from "react";

/**
 * Floating stats and mini charts that pop in over a report screenshot
 * (like product tours). Sample data only. Animations use the .rp-* classes and
 * start when the parent <Reveal> becomes .is-visible.
 */

type Lang = "en" | "ar";
const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;

const glass =
  "rp-pop absolute z-10 rounded-xl bg-white/95 p-2.5 text-ink shadow-lift ring-4 ring-sky/25 backdrop-blur-sm sm:p-3";

function MiniBars({ values, highlight, color = "#2A7EBD", h = 40 }: { values: number[]; highlight?: number; color?: string; h?: number }) {
  return (
    <div className="flex items-end gap-1.5" style={{ height: h }}>
      {values.map((v, i) => (
        <span
          key={i}
          className="rp-bar w-2 rounded-t-[2px] sm:w-2.5"
          style={{ height: `${v}%`, backgroundColor: i === highlight ? "#65C2C8" : color, ...d(700 + i * 80) }}
        />
      ))}
    </div>
  );
}

function Spark({ d: path, color = "#2A7EBD", delay = 700 }: { d: string; color?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 120 40" className="h-7 w-full sm:h-8" aria-hidden="true">
      <path className="rp-line" pathLength={1} d={path} stroke={color} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" style={d(delay)} />
    </svg>
  );
}

function Gps({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[40%] sm:w-[31%]`} style={d(500)}>
        <p className="text-[10px] font-semibold sm:text-xs text-ocean-strong">{ar ? "رحلة مكتملة" : "Trip completed"}</p>
        <p className="mt-0.5 text-xs font-bold sm:text-sm">TG-1047</p>
        <Spark d="M4 34 C 20 30, 30 18, 48 20 S 80 30, 92 14 S 110 8, 116 6" delay={900} />
        <div className="flex justify-between text-[10px] text-ink-muted sm:text-xs">
          <span>{ar ? "142 كم" : "142 km"}</span>
          <span>{ar ? "2 س 17 د" : "2h 17m"}</span>
        </div>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[33%]`} style={d(800)}>
        <p className="text-[10px] font-semibold sm:text-xs text-ink-muted">{ar ? "حالة الأسطول الآن" : "Fleet right now"}</p>
        <div className="mt-1.5 space-y-1 text-[10px] sm:text-xs">
          {[
            { l: ar ? "تتحرك" : "Moving", n: 5, p: 62, c: "#7FC4A5" },
            { l: ar ? "متوقفة مؤقتًا" : "Idle", n: 2, p: 25, c: "#C98A1B" },
            { l: ar ? "متوقفة" : "Stopped", n: 1, p: 13, c: "#8493A5" },
          ].map((r, i) => (
            <div key={r.l} className="flex items-center gap-2">
              <span className="w-14 shrink-0 font-semibold sm:w-16">{r.l}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                <span className="rp-barx block h-full rounded-full" style={{ width: `${r.p}%`, backgroundColor: r.c, ...d(1000 + i * 120) }} />
              </span>
              <span className="w-4 text-end font-bold">{r.n}</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Maintenance({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[44%] sm:w-[33%]`} style={d(500)}>
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-warn/15 text-warn">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z" />
            </svg>
          </span>
          <div>
            <p className="text-[10px] font-semibold sm:text-xs text-warn">{ar ? "صيانة مستحقة" : "Service due"}</p>
            <p className="text-xs font-bold sm:text-sm">{ar ? "تغيير زيت · TG-1048" : "Oil change · TG-1048"}</p>
          </div>
        </div>
        <span className="mt-2 flex w-full items-center justify-center rounded-md bg-ocean px-2 py-1.5 text-[10px] font-semibold text-white sm:text-xs">
          {ar ? "جدولة الصيانة" : "Schedule service"}
        </span>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[38%] sm:w-[28%]`} style={d(800)}>
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] font-semibold sm:text-xs text-ink-muted">{ar ? "متوسط حالة الأسطول" : "Fleet health"}</p>
          <p className="text-sm font-bold sm:text-base text-ocean-strong">82%</p>
        </div>
        <div className="mt-2">
          <MiniBars values={[58, 64, 61, 70, 74, 79, 82]} highlight={6} />
        </div>
      </div>
    </>
  );
}

function Fuel({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[44%] sm:w-[33%]`} style={d(500)}>
        <div className="flex items-start gap-3">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-danger/10 text-danger">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3 2 20h20L12 3z" />
              <path d="M12 10v4M12 17h.01" />
            </svg>
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-semibold sm:text-xs text-danger">{ar ? "انخفاض غير طبيعي" : "Unusual fuel drop"}</p>
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xs font-bold sm:text-sm">TG-1048</p>
              <p className="text-sm font-bold text-danger sm:text-base" dir="ltr">−38 L</p>
            </div>
            <p className="text-[10px] text-ink-muted sm:text-xs">{ar ? "الجيزة · 14:32" : "Giza · 14:32"}</p>
          </div>
        </div>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[32%]`} style={d(800)}>
        <p className="text-[10px] font-semibold sm:text-xs text-ink-muted">{ar ? "استهلاك الأسطول هذا الشهر" : "Fleet consumption this month"}</p>
        <div className="mt-1 flex items-baseline gap-2">
          <p className="text-sm font-bold sm:text-base" dir="ltr">27.1 L/100 km</p>
          <span className="rounded bg-mint/25 px-1 py-0.5 text-[10px] font-bold text-navy" dir="ltr">−6.2%</span>
        </div>
        <Spark d="M4 8 C 20 10, 30 14, 46 16 S 76 22, 92 28 S 110 32, 116 34" color="#65C2C8" delay={1000} />
      </div>
    </>
  );
}

function Badge({ tone, children }: { tone: "mint" | "warn" | "danger" | "ocean"; children: React.ReactNode }) {
  const c =
    tone === "mint" ? "bg-mint/25 text-navy" : tone === "warn" ? "bg-warn/15 text-warn" : tone === "danger" ? "bg-danger/10 text-danger" : "bg-ocean/10 text-ocean-strong";
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${c}`}>{children}</span>;
}

function Driver({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[44%] sm:w-[33%]`} style={d(500)}>
        <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">{ar ? "أفضل سائق هذا الشهر" : "Top driver this month"}</p>
        <div className="mt-1 flex items-center gap-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky text-[10px] font-bold text-white">MK</span>
          <p className="flex-1 truncate text-xs font-bold sm:text-sm">{ar ? "محمد خالد" : "Mohamed Khaled"}</p>
          <Badge tone="mint">98</Badge>
        </div>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">{ar ? "حالات الفرملة المفاجئة" : "Harsh braking"}</p>
          <Badge tone="mint"><span dir="ltr">−18%</span></Badge>
        </div>
        <div className="mt-2">
          <MiniBars values={[92, 84, 80, 71, 66, 58, 51]} highlight={6} />
        </div>
      </div>
    </>
  );
}

function Documents({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[44%] sm:w-[33%]`} style={d(500)}>
        <p className="text-[10px] font-semibold text-warn sm:text-xs">{ar ? "تذكير تجديد" : "Renewal reminder"}</p>
        <p className="mt-0.5 text-xs font-bold sm:text-sm">{ar ? "تأمين الشاحنة 1078" : "Truck #1078 insurance"}</p>
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[10px] text-ink-muted sm:text-xs">{ar ? "28 نوفمبر" : "Nov 28"}</span>
          <Badge tone="warn">{ar ? "خلال 18 يومًا" : "in 18 days"}</Badge>
        </div>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[32%]`} style={d(800)}>
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">{ar ? "التزام المستندات" : "Document compliance"}</p>
          <p className="text-sm font-bold text-ocean-strong sm:text-base">62%</p>
        </div>
        <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-mist">
          <span className="rp-barx block h-full" style={{ width: "62%", backgroundColor: "#7FC4A5", ...d(1000) }} />
          <span className="rp-barx block h-full" style={{ width: "26%", backgroundColor: "#C98A1B", ...d(1150) }} />
          <span className="rp-barx block h-full" style={{ width: "12%", backgroundColor: "#C2413A", ...d(1300) }} />
        </div>
        <div className="mt-1.5 flex justify-between text-[9px] text-ink-muted sm:text-[10px]">
          <span>{ar ? "سارية" : "Valid"}</span>
          <span>{ar ? "قريبة" : "Expiring"}</span>
          <span>{ar ? "منتهية" : "Expired"}</span>
        </div>
      </div>
    </>
  );
}

function Cargo({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[44%] sm:w-[33%]`} style={d(500)}>
        <div className="flex items-start gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ocean/10 text-ocean-strong">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 0 1 7.5-2" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">{ar ? "تم فتح الباب" : "Door opened"}</p>
            <p className="text-xs font-bold sm:text-sm">TR-1042 · 14:32</p>
            <p className="text-[10px] text-ink-muted sm:text-xs">{ar ? "مفتوح دقيقتين · أُغلق" : "Open 2 min · now closed"}</p>
          </div>
        </div>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">{ar ? "آخر 6 ساعات" : "Last 6 hours"}</p>
          <Badge tone="mint"><span dir="ltr">3.8 °C</span></Badge>
        </div>
        <Spark d="M4 22 C 18 18, 28 14, 44 18 S 70 26, 86 22 S 108 20, 116 21" delay={1000} />
      </div>
    </>
  );
}

function Assistant({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[46%] sm:w-[34%]`} style={d(500)}>
        <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">{ar ? "سؤال جديد" : "You asked"}</p>
        <p className="mt-1 rounded-lg rounded-es-sm bg-navy px-2.5 py-1.5 text-[11px] font-medium text-white sm:text-xs">
          {ar ? "أي الشاحنات تحتاج صيانة هذا الأسبوع؟" : "Which trucks need service this week?"}
        </p>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[46%] sm:w-[34%]`} style={d(1000)}>
        <div className="flex items-center gap-1.5">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ocean text-[10px] text-white">✦</span>
          <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">{ar ? "المساعد الذكي" : "AI assistant"}</p>
        </div>
        <p className="mt-1 text-xs font-bold sm:text-sm">{ar ? "3 شاحنات تحتاج صيانة" : "3 trucks need service"}</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {["TG-1048", "TG-1051", "TG-1053"].map((v, i) => (
            <span key={v} className="rp-fade rounded bg-warn/15 px-1.5 py-0.5 text-[10px] font-bold text-warn" style={d(1300 + i * 120)}>
              {v}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

function Cameras({ lang }: { lang: Lang }) {
  const ar = lang === "ar";
  return (
    <>
      <div className={`${glass} start-[-3%] top-[26%] w-[44%] sm:w-[33%]`} style={d(500)}>
        <div className="flex items-start gap-2.5">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-danger/10 text-danger">
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="6" width="13" height="12" rx="2" />
              <path d="m16 10 5-3v10l-5-3z" />
            </svg>
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold text-danger sm:text-xs">{ar ? "فرملة مفاجئة" : "Harsh braking"}</p>
            <p className="text-xs font-bold sm:text-sm">TR-1042</p>
            <p className="text-[10px] text-ink-muted sm:text-xs">{ar ? "الطريق الدائري · حُفظ المقطع" : "Ring Road · clip saved"}</p>
          </div>
        </div>
      </div>
      <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
        <div className="flex items-baseline justify-between">
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">{ar ? "أحداث السلامة أسبوعيًا" : "Safety events per week"}</p>
          <Badge tone="mint"><span dir="ltr">−12%</span></Badge>
        </div>
        <div className="mt-2">
          <MiniBars values={[88, 79, 83, 70, 64, 61, 55]} highlight={6} />
        </div>
      </div>
    </>
  );
}

const OVERLAYS: Record<string, (p: { lang: Lang }) => React.ReactElement> = {
  gps: Gps,
  maintenance: Maintenance,
  fuel: Fuel,
  driver: Driver,
  documents: Documents,
  cargo: Cargo,
  "ai-assistant": Assistant,
  cameras: Cameras,
};


export const hasReportOverlay = (id: string) => id in OVERLAYS;

export default function ReportOverlays({ id, lang }: { id: string; lang: Lang }) {
  const O = OVERLAYS[id];
  return O ? (
    <div aria-hidden="true">
      <O lang={lang} />
    </div>
  ) : null;
}
