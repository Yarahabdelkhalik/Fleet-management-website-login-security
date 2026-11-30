"use client";

import React from "react";

/**
 * Floating animated stats and mini charts that pop in over each service subpage
 * report screenshot — matching the exact motion language (.rp-*) of ReportOverlays.tsx.
 */

type Lang = "en" | "ar";
const d = (ms: number) => ({ ["--d" as string]: `${ms}ms` }) as React.CSSProperties;

const glass =
  "rp-pop absolute z-10 rounded-xl bg-white/95 p-2.5 text-ink shadow-lift ring-4 ring-sky/25 backdrop-blur-sm sm:p-3";

function MiniBars({
  values,
  highlight,
  color = "#2A7EBD",
  highlightColor = "#65C2C8",
  h = 36,
}: {
  values: number[];
  highlight?: number;
  color?: string;
  highlightColor?: string;
  h?: number;
}) {
  return (
    <div className="flex items-end gap-1.5" style={{ height: h }}>
      {values.map((v, i) => (
        <span
          key={i}
          className="rp-bar w-2 rounded-t-[2px] sm:w-2.5"
          style={{
            height: `${v}%`,
            backgroundColor: i === highlight ? highlightColor : color,
            ...d(700 + i * 75),
          }}
        />
      ))}
    </div>
  );
}

function Spark({
  path,
  color = "#2A7EBD",
  delay = 700,
}: {
  path: string;
  color?: string;
  delay?: number;
}) {
  return (
    <svg viewBox="0 0 120 38" className="h-7 w-full sm:h-8" aria-hidden="true">
      <path
        className="rp-line"
        pathLength={1}
        d={path}
        stroke={color}
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={d(delay)}
      />
    </svg>
  );
}

function Pill({
  tone,
  children,
}: {
  tone: "mint" | "warn" | "danger" | "ocean";
  children: React.ReactNode;
}) {
  const c =
    tone === "mint"
      ? "bg-mint/25 text-navy"
      : tone === "warn"
      ? "bg-warn/15 text-warn"
      : tone === "danger"
      ? "bg-danger/10 text-danger"
      : "bg-ocean/10 text-ocean-strong";
  return <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${c}`}>{children}</span>;
}

const SUBPAGE_OVERLAYS: Record<string, (p: { lang: Lang }) => React.ReactElement> = {
  "gps-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[32%]`} style={d(500)}>
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">
              {ar ? "ملف السرعة" : "Speed profile"}
            </p>
            <Pill tone="ocean">
              <span dir="ltr">74 km/h</span>
            </Pill>
          </div>
          <Spark path="M4 30 C 18 24, 30 14, 48 16 S 76 8, 96 14 S 110 22, 116 18" delay={850} />
          <div className="flex justify-between text-[10px] text-ink-muted">
            <span>{ar ? "218 كم" : "218 km"}</span>
            <span>{ar ? "توقف 14 د" : "14m idle"}</span>
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[33%]`} style={d(800)}>
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
            {ar ? "توزيع زمن الرحلة" : "Trip time split"}
          </p>
          <div className="mt-1.5 space-y-1 text-[10px] sm:text-xs">
            {[
              { l: ar ? "قيادة" : "Driving", p: 86, c: "#2A7EBD" },
              { l: ar ? "انتظار" : "Idle", p: 14, c: "#C98A1B" },
            ].map((r, i) => (
              <div key={r.l} className="flex items-center gap-2">
                <span className="w-12 shrink-0 font-semibold">{r.l}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                  <span
                    className="rp-barx block h-full rounded-full"
                    style={{ width: `${r.p}%`, backgroundColor: r.c, ...d(1000 + i * 120) }}
                  />
                </span>
                <span className="w-7 text-end font-bold">{r.p}%</span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  },

  "gps-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-[10px] font-semibold text-danger sm:text-xs">
              {ar ? "خروج غير مصرّح" : "Zone exit alert"}
            </p>
            <Pill tone="danger">TG-1053</Pill>
          </div>
          <p className="mt-1 text-xs font-bold sm:text-sm">
            {ar ? "منطقة حلوان · 12:10" : "Helwan Area · 12:10"}
          </p>
          <p className="mt-0.5 text-[10px] text-ink-muted">
            {ar ? "تم إرسال تنبيه فوري" : "Instant alert triggered"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "مركبات داخل النطاق" : "Vehicles in zones"}
            </p>
            <p className="text-sm font-bold text-ocean-strong">38</p>
          </div>
          <div className="mt-2">
            <MiniBars values={[52, 74, 65, 88, 70, 92]} highlight={5} />
          </div>
        </div>
      </>
    );
  },

  "maintenance-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-[10px] font-semibold text-danger sm:text-xs">
              {ar ? "تنبيه صيانة" : "Service alert"}
            </p>
            <Pill tone="danger">{ar ? "عاجل" : "Urgent"}</Pill>
          </div>
          <p className="mt-1 text-xs font-bold sm:text-sm">
            {ar ? "حرارة التبريد · 94°C" : "Coolant temp · 94°C"}
          </p>
          <p className="mt-0.5 text-[10px] text-ink-muted">
            {ar ? "فحص فوري موصى به" : "Immediate check advised"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "صحة المركبة (90 يوم)" : "90-day health"}
            </p>
            <Pill tone="warn">62%</Pill>
          </div>
          <Spark
            path="M4 8 C 22 9, 40 12, 58 15 S 88 22, 116 32"
            color="#C98A1B"
            delay={950}
          />
        </div>
      </>
    );
  },

  "maintenance-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "صيانة وقائية" : "Preventive share"}
            </p>
            <Pill tone="mint">78%</Pill>
          </div>
          <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-mist">
            <span
              className="rp-barx block h-full"
              style={{ width: "78%", backgroundColor: "#2A7EBD", ...d(950) }}
            />
            <span
              className="rp-barx block h-full"
              style={{ width: "22%", backgroundColor: "#C2413A", ...d(1100) }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[9px] text-ink-muted">
            <span>{ar ? "وقائية 78%" : "Preventive 78%"}</span>
            <span>{ar ? "طارئة 22%" : "Reactive 22%"}</span>
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "التكلفة الشهرية" : "Monthly spend"}
            </p>
            <p className="text-xs font-bold text-ocean-strong sm:text-sm" dir="ltr">
              $8,420
            </p>
          </div>
          <div className="mt-2">
            <MiniBars values={[48, 62, 78, 54, 68, 84]} highlight={5} />
          </div>
        </div>
      </>
    );
  },

  "fuel-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between gap-1">
            <p className="text-[10px] font-semibold text-danger sm:text-xs">
              {ar ? "تسريب والمحرك مغلق" : "Engine-off drain"}
            </p>
            <p className="text-xs font-bold text-danger sm:text-sm" dir="ltr">
              −65 L
            </p>
          </div>
          <p className="mt-0.5 text-xs font-bold">TG-1053 · {ar ? "حلوان" : "Helwan"}</p>
          <p className="text-[10px] text-ink-muted" dir="ltr">
            03:14 AM
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "فارق الحساس والفاتورة" : "Refuel variance"}
            </p>
            <Pill tone="danger">
              <span dir="ltr">−42 L</span>
            </Pill>
          </div>
          <div className="mt-2">
            <MiniBars
              values={[78, 84, 72, 46, 86, 80]}
              highlight={3}
              highlightColor="#C2413A"
            />
          </div>
        </div>
      </>
    );
  },

  "fuel-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[32%]`} style={d(500)}>
          <p className="text-[10px] font-semibold text-warn sm:text-xs">
            {ar ? "هدر التوقف بالمحرك" : "Idling fuel waste"}
          </p>
          <div className="mt-1 flex items-baseline justify-between">
            <p className="text-sm font-bold" dir="ltr">
              412 L
            </p>
            <Pill tone="warn">
              <span dir="ltr">$618/mo</span>
            </Pill>
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[32%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "تكلفة الكيلومتر" : "Cost per km"}
            </p>
            <Pill tone="mint">
              <span dir="ltr">−9.4%</span>
            </Pill>
          </div>
          <Spark
            path="M4 10 C 20 12, 34 16, 52 19 S 86 24, 116 32"
            color="#65C2C8"
            delay={950}
          />
        </div>
      </>
    );
  },

  "driver-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
            {ar ? "تقييم السائق" : "Driver score"}
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-ocean text-[10px] font-bold text-white">
              OM
            </span>
            <p className="flex-1 truncate text-xs font-bold">
              {ar ? "عمر محمد" : "Omar Mohamed"}
            </p>
            <Pill tone="warn">76</Pill>
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[33%]`} style={d(800)}>
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
            {ar ? "مقارنة بالأسطول" : "vs. Fleet average"}
          </p>
          <div className="mt-1.5 space-y-1 text-[10px]">
            {[
              { l: ar ? "فرملة" : "Braking", p: 78, c: "#2A7EBD" },
              { l: ar ? "سرعة" : "Speed", p: 62, c: "#65C2C8" },
            ].map((r, i) => (
              <div key={r.l} className="flex items-center gap-2">
                <span className="w-12 shrink-0 font-semibold">{r.l}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                  <span
                    className="rp-barx block h-full rounded-full"
                    style={{ width: `${r.p}%`, backgroundColor: r.c, ...d(1000 + i * 120) }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
      </>
    );
  },

  "driver-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-danger sm:text-xs">
              {ar ? "تجاوز سرعة" : "Overspeeding"}
            </p>
            <Pill tone="danger">
              <span dir="ltr">108/80</span>
            </Pill>
          </div>
          <p className="mt-1 text-xs font-bold">
            {ar ? "طريق السويس · 14:12" : "Suez Rd · 14:12"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "المخالفات أسبوعياً" : "Weekly incidents"}
            </p>
            <Pill tone="mint">
              <span dir="ltr">−21%</span>
            </Pill>
          </div>
          <div className="mt-2">
            <MiniBars values={[90, 82, 74, 68, 56, 48]} highlight={5} />
          </div>
        </div>
      </>
    );
  },

  "documents-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">
            {ar ? "قواعد التنبيه التلقائي" : "Auto-alert rules"}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {["60d", "30d", "7d"].map((tag, i) => (
              <span
                key={tag}
                className="rp-fade rounded bg-ocean/10 px-1.5 py-0.5 text-[10px] font-bold text-ocean-strong"
                style={d(850 + i * 110)}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[33%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "تقدم التجديدات" : "Renewal progress"}
            </p>
            <Pill tone="mint">6/13</Pill>
          </div>
          <div className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-mist">
            <span
              className="rp-barx block h-full"
              style={{ width: "46%", backgroundColor: "#7FC4A5", ...d(1000) }}
            />
            <span
              className="rp-barx block h-full"
              style={{ width: "24%", backgroundColor: "#2A7EBD", ...d(1140) }}
            />
            <span
              className="rp-barx block h-full"
              style={{ width: "30%", backgroundColor: "#C98A1B", ...d(1280) }}
            />
          </div>
        </div>
      </>
    );
  },

  "documents-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
            {ar ? "نسبة الامتثال" : "Compliance rate"}
          </p>
          <div className="mt-1.5 space-y-1 text-[10px]">
            {[
              { l: ar ? "الرخص" : "Licenses", p: 98, c: "#7FC4A5" },
              { l: ar ? "التأمين" : "Insurance", p: 94, c: "#2A7EBD" },
            ].map((r, i) => (
              <div key={r.l} className="flex items-center gap-2">
                <span className="w-12 shrink-0 font-semibold">{r.l}</span>
                <span className="h-2 flex-1 overflow-hidden rounded-full bg-mist">
                  <span
                    className="rp-barx block h-full rounded-full"
                    style={{ width: `${r.p}%`, backgroundColor: r.c, ...d(950 + i * 120) }}
                  />
                </span>
                <span className="w-7 text-end font-bold">{r.p}%</span>
              </div>
            ))}
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "الإنفاق السنوي" : "Annual spend"}
            </p>
            <p className="text-xs font-bold text-ocean-strong" dir="ltr">
              $42.6K
            </p>
          </div>
          <div className="mt-2">
            <MiniBars values={[62, 80, 56, 74]} highlight={1} />
          </div>
        </div>
      </>
    );
  },

  "cargo-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">
              {ar ? "تبريد مزدوج" : "Dual-zone temp"}
            </p>
            <Pill tone="mint">{ar ? "آمن" : "Safe"}</Pill>
          </div>
          <div className="mt-1 flex justify-between text-xs font-bold" dir="ltr">
            <span className="text-ocean-strong">−18.2 °C</span>
            <span className="text-turquoise">4.1 °C</span>
          </div>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[32%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "حساس الصدمات" : "Shock G-Force"}
            </p>
            <Pill tone="warn">2.8G</Pill>
          </div>
          <Spark
            path="M4 30 L 28 29 L 42 27 L 56 30 L 68 6 L 80 28 L 98 29 L 116 28"
            color="#C98A1B"
            delay={950}
          />
        </div>
      </>
    );
  },

  "cargo-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">
              {ar ? "مطابقة التبريد" : "Cold-chain pass"}
            </p>
            <Pill tone="mint">98.4%</Pill>
          </div>
          <p className="mt-1 text-xs font-bold">
            {ar ? "126 شحنة معتمدة" : "126 certified trips"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
            {ar ? "الشحنات المطابقة" : "Certified ratio"}
          </p>
          <div className="mt-2">
            <MiniBars values={[92, 96, 94, 98, 97, 99]} highlight={5} />
          </div>
        </div>
      </>
    );
  },

  "ai-assistant-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[46%] sm:w-[34%]`} style={d(500)}>
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-semibold text-ocean-strong sm:text-xs">
              ✦ {ar ? "تشخيص ذكي" : "AI diagnosis"}
            </span>
            <Pill tone="danger">84% {ar ? "خطر" : "risk"}</Pill>
          </div>
          <p className="mt-1 text-xs font-bold">
            {ar ? "3 انحرافات مترابطة · TG-1051" : "3 correlated anomalies"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[44%] sm:w-[32%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "انحراف الحرارة" : "Temp vs. baseline"}
            </p>
            <Pill tone="danger">
              <span dir="ltr">+14 °C</span>
            </Pill>
          </div>
          <Spark
            path="M4 30 C 26 28, 48 26, 68 20 S 96 10, 116 6"
            color="#C2413A"
            delay={950}
          />
        </div>
      </>
    );
  },

  "ai-assistant-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ocean-strong sm:text-xs">
              ✦ {ar ? "وفورات متوقعة" : "Est. AI savings"}
            </p>
            <Pill tone="mint">94%</Pill>
          </div>
          <p className="mt-1 text-sm font-bold text-navy" dir="ltr">
            $3,480 / mo
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
            {ar ? "توزيع فرص التوفير" : "Savings by area"}
          </p>
          <div className="mt-2">
            <MiniBars values={[58, 86, 66, 94, 72]} highlight={3} />
          </div>
        </div>
      </>
    );
  },

  "cameras-1": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-semibold text-danger sm:text-xs">
              ● {ar ? "بث مباشر مزدوج" : "Dual HD LIVE"}
            </p>
            <Pill tone="mint">ADAS</Pill>
          </div>
          <p className="mt-1 text-xs font-bold">TR-1042 · 72 km/h</p>
          <p className="text-[10px] text-ink-muted">
            {ar ? "طريق القاهرة–الإسكندرية" : "Cairo–Alex Desert Rd"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "قوة الإشارة والبث" : "Stream telemetry"}
            </p>
            <Pill tone="ocean">1080p</Pill>
          </div>
          <Spark
            path="M4 22 C 20 18, 38 14, 56 16 S 90 10, 116 12"
            color="#65C2C8"
            delay={950}
          />
        </div>
      </>
    );
  },

  "cameras-2": ({ lang }) => {
    const ar = lang === "ar";
    return (
      <>
        <div className={`${glass} start-[-3%] top-[24%] w-[44%] sm:w-[33%]`} style={d(500)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "حالة الكاميرات" : "Camera uptime"}
            </p>
            <Pill tone="mint">99.2%</Pill>
          </div>
          <p className="mt-1 text-xs font-bold sm:text-sm">
            {ar ? "24 / 24 كاميرا متصلة" : "24 / 24 cameras online"}
          </p>
        </div>
        <div className={`${glass} bottom-[-5%] end-[-3%] w-[42%] sm:w-[31%]`} style={d(800)}>
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] font-semibold text-ink-muted sm:text-xs">
              {ar ? "انخفاض التشتت" : "Distraction drop"}
            </p>
            <Pill tone="mint">
              <span dir="ltr">−34%</span>
            </Pill>
          </div>
          <div className="mt-2">
            <MiniBars values={[94, 82, 74, 62, 54, 42]} highlight={5} />
          </div>
        </div>
      </>
    );
  },
};

export default function ServiceReportOverlays({
  fileKey,
  lang,
}: {
  fileKey: string;
  lang: Lang;
}) {
  const C = SUBPAGE_OVERLAYS[fileKey];
  return C ? <C lang={lang} /> : null;
}
