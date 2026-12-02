export interface ServiceDetailedOverview {
  en: {
    extendedParagraph: string;
    outcomes: { value: string; label: string }[];
  };
  ar: {
    extendedParagraph: string;
    outcomes: { value: string; label: string }[];
  };
}

export const serviceDetailedOverview: Record<string, ServiceDetailedOverview> = {
  gps: {
    en: {
      extendedParagraph:
        "Beyond simple dots on a map, AWA Fleet Guards delivers high-frequency GPS telemetry engineered for commercial fleets operating across cities, highways, and regional corridors. Operations managers gain instant visibility into live locations, exact route compliance, unauthorized stops, and historical trip playback—empowering faster dispatch, accurate customer ETAs, and stronger asset security.",
      outcomes: [
        { value: "24/7", label: "Live Location & Route Visibility" },
        { value: "100%", label: "Playback Audit Trail per Trip" },
        { value: "Instant", label: "Geofence Entry & Exit Alerts" },
      ],
    },
    ar: {
      extendedParagraph:
        "تتجاوز منظومة AWA Fleet Guards مجرد عرض نقاط على الخريطة، لتقدّم تتبعاً دقيقاً ومستمرّاً صُمّم خصيصاً للأساطيل التجارية العاملة بين المدن والطرق السريعة ومراكز التوزيع. يمنح النظام مديري التشغيل رؤية فورية لمواقع المركبات، ومدى الالتزام بخطوط السير، وأوقات التوقف غير المبررة، مع إمكانية إعادة تشغيل أي رحلة سابقة لتعزيز دقة مواعيد التسليم ورفع مستوى الأمان.",
      outcomes: [
        { value: "24/7", label: "رؤية لحظية لمواقع ومسارات الأسطول" },
        { value: "100%", label: "سجل تدقيق كامل لكل رحلة وتوقف" },
        { value: "فورية", label: "تنبيهات دخول وخروج المناطق الجغرافية" },
      ],
    },
  },
  maintenance: {
    en: {
      extendedParagraph:
        "Unexpected roadside breakdowns disrupt delivery schedules, inflate repair invoices, and shorten vehicle lifespan. Our predictive maintenance platform monitors vehicle health indicators, service intervals, and operating hours so your team can schedule preventive service proactively, track work order costs transparently, and keep every vehicle road-ready.",
      outcomes: [
        { value: "Early", label: "Vehicle Health & Issue Detection" },
        { value: "Planned", label: "Automated Service Reminders" },
        { value: "Clear", label: "Work Order & Repair Cost Control" },
      ],
    },
    ar: {
      extendedParagraph:
        "الأعطال المفاجئة على الطريق تعطّل جداول التسليم وتضاعف تكاليف الإصلاح وتقلل العمر التشغيلي للمركبات. تتابع منصة الصيانة التنبؤية مؤشرات الحالة الفنية وفترات الخدمة وساعات التشغيل بانتظام، ليُمكّن فريق العمل من جدولة الفحوصات مسبقاً ومتابعة أوامر الشغل والتكاليف بشفافية تامة وضمان جاهزية الأسطول دائماً.",
      outcomes: [
        { value: "مبكر", label: "رصد لمؤشرات الأعطال والتآكل" },
        { value: "تلقائي", label: "تنبيهات استباقية لمواعيد الصيانة" },
        { value: "واضح", label: "تحكم كامل في أوامر الشغل والتكاليف" },
      ],
    },
  },
  fuel: {
    en: {
      extendedParagraph:
        "Fuel represents one of the largest controllable expenses in any fleet budget. By pairing high-precision fuel level sensors with intelligent analytics, AWA Fleet Guards tracks real-time tank levels, reconciles refuel volumes against fuel card receipts, flags sudden drain events while the engine is off, and highlights excessive idling across your fleet.",
      outcomes: [
        { value: "Real-Time", label: "Tank Level & Drain Detection" },
        { value: "Verified", label: "Sensor vs. Fuel Card Reconciliation" },
        { value: "Lower", label: "Idling & Consumption Waste" },
      ],
    },
    ar: {
      extendedParagraph:
        "يمثّل الوقود أحد أكبر بنود التكلفة التشغيلية القابلة للتحكم في أي أسطول. من خلال دمج حساسات قياس مستوى الوقود عالية الدقة مع التحليلات الذكية، تتابع منصة AWA Fleet Guards مستوى الخزان لحظة بلحظة، وتطابق كميات التفويل مع الفواتير، وترصد أي سحب أو تسريب غير طبيعي أثناء توقف المحرك وتكشف هدر التوقف الطويل.",
      outcomes: [
        { value: "لحظي", label: "رصد لمستوى الخزان والتسريب المفاجئ" },
        { value: "مطابق", label: "تدقيق بين الحساسات وفواتير الوقود" },
        { value: "أقل", label: "هدر في الاستهلاك والتوقف بالمحرك" },
      ],
    },
  },
  driver: {
    en: {
      extendedParagraph:
        "Safer driving directly lowers accident risk, fuel burn, and mechanical wear. Our driver behavior module converts raw acceleration, braking, cornering, and speed telemetry into objective 0–100 scorecards and geographic risk heatmaps—giving safety managers clear data to recognize top performers and coach high-risk habits effectively.",
      outcomes: [
        { value: "0–100", label: "Objective Safety Scorecards" },
        { value: "Mapped", label: "High-Risk Speed & Braking Hotspots" },
        { value: "Guided", label: "Structured Driver Coaching Logs" },
      ],
    },
    ar: {
      extendedParagraph:
        "القيادة الآمنة تخفّض مباشرة من مخاطر الحوادث واستهلاك الوقود وتآكل الأجزاء الميكانيكية. يحوّل نظام متابعة سلوك السائقين قراءات الفرملة المفاجئة والسرعة والانعطاف والتسارع إلى بطاقات تقييم موضوعية من 100 وخرائط لمناطق المخاطر، مما يمنح الإدارة بيانات واضحة لمكافأة السائقين المتميزين وتوجيه السلوكيات الخطرة بفاعلية.",
      outcomes: [
        { value: "0–100", label: "بطاقات تقييم موضوعية لكل سائق" },
        { value: "مرئية", label: "خرائط لبؤر السرعة والفرملة الخطرة" },
        { value: "منظّم", label: "سجل متابعة وتوجيه للسائقين" },
      ],
    },
  },
  documents: {
    en: {
      extendedParagraph:
        "An expired insurance policy, driver license, or road permit can halt a truck mid-operation and expose your company to regulatory fines. AWA Fleet Guards centralizes every vehicle and driver record in one searchable vault with automated multi-stage renewal reminders, visual workflow tracking, and annual compliance spend reporting.",
      outcomes: [
        { value: "Zero", label: "Missed Renewals & Grounded Trucks" },
        { value: "60/30/7d", label: "Automated Multi-Stage Reminders" },
        { value: "Central", label: "Policy, License & Cost Register" },
      ],
    },
    ar: {
      extendedParagraph:
        "انتهاء وثيقة تأمين أو رخصة قيادة أو تصريح سير قد يوقف الشاحنة فجأة ويعرّض الشركة لغرامات ومخاطر تشغيلية. تجمع منصة AWA Fleet Guards جميع مستندات المركبات والسائقين في سجل مركزي واحد مع تنبيهات تجديد تلقائية متعددة المراحل، ومسار متابعة واضح، وتقارير شاملة لنسب الامتثال وتكاليف التأمين السنوية.",
      outcomes: [
        { value: "صفر", label: "توقف للمركبات بسبب مستند منتهٍ" },
        { value: "60/30/7", label: "تنبيهات تلقائية قبل الانتهاء بأيام" },
        { value: "موحد", label: "أرشيف مركزي للوثائق والتكاليف" },
      ],
    },
  },
  cargo: {
    en: {
      extendedParagraph:
        "For pharmaceuticals, fresh food, and high-value shipments, maintaining strict environmental integrity from loading dock to delivery is non-negotiable. Our in-container IoT sensors continuously track multi-zone temperatures, humidity, door openings, and road shock levels—triggering instant breach alerts and generating audit-ready cold-chain compliance certificates.",
      outcomes: [
        { value: "Multi-Zone", label: "Frozen & Chilled Live Sensors" },
        { value: "Instant", label: "Breach, Door & Shock Alerts" },
        { value: "PDF Audit", label: "Compliance Certificates per Shipment" },
      ],
    },
    ar: {
      extendedParagraph:
        "في شحنات الأدوية والأغذية الطازجة والبضائع الحساسة، يعد الحفاظ على سلامة الظروف البيئية من لحظة التحميل حتى التسليم أمراً حاسماً. تراقب حساسات إنترنت الأشياء داخل الحاويات درجات الحرارة متعددة النطاقات والرطوبة وفتح الأبواب والاهتزازات لحظياً، مع تنبيهات فورية لأي تجاوز وإصدار شهادات مطابقة جاهزة للتدقيق.",
      outcomes: [
        { value: "متعدد", label: "مراقبة التجميد والتبريد في آنٍ واحد" },
        { value: "فورية", label: "تنبيهات فتح الأبواب والصدمات والحرارة" },
        { value: "PDF", label: "شهادات مطابقة معتمدة لكل شحنة" },
      ],
    },
  },
  "ai-assistant": {
    en: {
      extendedParagraph:
        "Modern fleets generate thousands of sensor data points every hour—far too much for any manager to inspect manually. Our ML-powered AI assistant continuously learns each vehicle's operating baseline, proactively surfaces hidden fuel drifts and early component wear, and lets your team ask plain-language questions to get instant diagnoses and cost-saving recommendations.",
      outcomes: [
        { value: "Instant", label: "Plain-Language Fleet Q&A" },
        { value: "ML-Backed", label: "Root-Cause Anomaly Diagnosis" },
        { value: "Proactive", label: "Ranked Cost-Saving Insights" },
      ],
    },
    ar: {
      extendedParagraph:
        "تولّد الأساطيل الحديثة آلاف القراءات من الحساسات كل ساعة، مما يجعل الفحص اليدوي غير عملي. يتعلّم المساعد الذكي المدعوم بتعلّم الآلة نمط التشغيل الطبيعي لكل مركبة، ويكشف تلقائياً انحرافات استهلاك الوقود ومؤشرات التآكل المبكر، كما يتيح لفريقك طرح الأسئلة بلغة طبيعية للحصول على تشخيص فوري وتوصيات عملية للتوفير.",
      outcomes: [
        { value: "فوري", label: "إجابات بلغة طبيعية عن حالة الأسطول" },
        { value: "ذكي", label: "تشخيص جذري للانحرافات والأعطال" },
        { value: "استباقي", label: "توصيات مرتّبة بالأولوية والوفورات" },
      ],
    },
  },
  cameras: {
    en: {
      extendedParagraph:
        "When an incident occurs on the road, clear video evidence protects your drivers, cargo, and company reputation. AWA Fleet Guards pairs dual-facing HD road and in-cabin dashcams with AI vision (ADAS & DMS) to detect fatigue, distraction, and close following in real time—complete with live streaming, automated cloud event clips, and driver coaching workflows.",
      outcomes: [
        { value: "Dual HD", label: "Synchronized Road & Cabin Video" },
        { value: "AI ADAS", label: "Fatigue & Distraction Detection" },
        { value: "Cloud", label: "Instant Event Clips & Live Stream" },
      ],
    },
    ar: {
      extendedParagraph:
        "عند وقوع أي حادث على الطريق، يمثّل التوثيق المرئي الواضح الحماية الحقيقية للسائق والشحنة وسمعة الشركة. تجمع منظومة AWA Fleet Guards بين كاميرات HD مزدوجة للطريق والكابينة وتقنيات الرؤية بالذكاء الاصطناعي (ADAS وDMS) لرصد الإرهاق والتشتت والاقتراب الخطر لحظياً، مع بث مباشر وحفظ سحابي تلقائي لمقاطع الأحداث.",
      outcomes: [
        { value: "HD مزدوج", label: "تغطية متزامنة للطريق والكابينة" },
        { value: "ذكاء اصطناعي", label: "رصد فوري للإرهاق والتشتت" },
        { value: "سحابي", label: "بث مباشر وحفظ تلقائي للمقاطع" },
      ],
    },
  },
};

export interface ServiceReportScreen {
  /** Base filename inside `/public/images/service-reports/` (without extension, e.g. "gps-1") */
  fileKey: string;
  en: {
    title: string;
    description: string;
    highlights: string[];
    alt: string;
  };
  ar: {
    title: string;
    description: string;
    highlights: string[];
    alt: string;
  };
}

export const serviceReportsSectionCopy = {
  en: {
    heading: "Detailed Dashboard Reports & Views",
    highlight: "Dashboard Reports",
    intro:
      "Explore how your operations team drills down into live telemetry, historical logs, and actionable analytics inside the AWA Fleet Guards platform.",
    customTitle: "Need Custom Reports Tailored to Your Operations?",
    customDescription:
      "Every fleet operates differently. All dashboards, KPIs, alert thresholds, and scheduled exports can be fully customized on demand to match your company's workflows, branches, and reporting standards.",
    customPoints: [
      {
        title: "Custom KPIs & Filters",
        text: "Build reports grouped by branch, vehicle class, route, or cost center.",
      },
      {
        title: "Scheduled Auto-Exports",
        text: "Deliver automated PDF, Excel, or CSV reports to stakeholders daily, weekly, or monthly.",
      },
      {
        title: "Role-Based Views & API",
        text: "Configure dedicated views for executives, dispatchers, and maintenance teams.",
      },
    ],
    customCta: "Request Custom Report Setup",
  },
  ar: {
    heading: "تقارير وشاشات تفصيلية داخل المنصة",
    highlight: "تقارير وشاشات",
    intro:
      "تعرّف على كيفية متابعة فريق التشغيل للتفاصيل الدقيقة والسجلات التاريخية والتحليلات الفورية داخل لوحة تحكم AWA Fleet Guards.",
    customTitle: "تقارير مخصّصة بالكامل حسب طلبك وطبيعة عملك",
    customDescription:
      "ندرك أن لكل شركة احتياجات تشغيلية مختلفة؛ لذلك يمكننا تخصيص أي تقرير أو لوحة مؤشرات أو قواعد تنبيهات وتصدير تلقائي حسب الطلب لتتوافق تماماً مع أسلوب إدارتك وفروعك.",
    customPoints: [
      {
        title: "مؤشرات وفلاتر حسب الطلب",
        text: "تخصيص التقارير حسب الفرع أو خط السير أو فئة المركبة أو مركز التكلفة.",
      },
      {
        title: "تصدير تلقائي مجدول",
        text: "إرسال تقارير PDF أو Excel أو CSV تلقائياً للإدارة بشكل يومي أو أسبوعي أو شهري.",
      },
      {
        title: "صلاحيات مخصّصة وربط API",
        text: "تجهيز واجهات مختلفة للإدارة العليا وفرق التشغيل والصيانة مع قابلية الربط بأنظمتك.",
      },
    ],
    customCta: "اطلب تخصيص تقاريرك الآن",
  },
} as const;

export const serviceReportScreens: Record<string, [ServiceReportScreen, ServiceReportScreen]> = {
  gps: [
    {
      fileKey: "gps-1",
      en: {
        title: "Route Replay & Trip History",
        description:
          "Replay any vehicle's complete journey step by step on an interactive timeline. Inspect exact routes taken, speed changes, stop durations, and idle periods to audit deliveries and optimize transit times.",
        highlights: [
          "Interactive trip playback with variable speed controls",
          "Timestamped start, rest stop, idle, and arrival markers",
          "Complete trip telemetry: total distance, average & max speed",
        ],
        alt: "AWA Fleet Guards Route Replay and Trip History dashboard report",
      },
      ar: {
        title: "إعادة تشغيل المسار وسجل الرحلات",
        description:
          "استعرض مسار أي مركبة خطوة بخطوة على خط زمني تفاعلي، وراجع الطرق الفعلية وتغيرات السرعة ومواقع التوقف وفترات الانتظار لتدقيق عمليات التسليم وتقليل زمن الرحلات.",
        highlights: [
          "تشغيل تفاعلي لمسار الرحلة مع التحكم في سرعة العرض",
          "تحديد دقيق لنقاط الانطلاق والتوقف والانتظار والوصول بالتوقيت",
          "ملخص فوري للمسافة المقطوعة ومتوسط وأقصى سرعة",
        ],
        alt: "تقرير إعادة تشغيل المسار وسجل الرحلات في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "gps-2",
      en: {
        title: "Geofences & Zone Alerts",
        description:
          "Define custom geographic boundaries around warehouses, client sites, ports, and restricted areas. Receive instant alerts whenever vehicles enter, exit, or deviate from authorized zones.",
        highlights: [
          "Custom polygon zones for hubs, depots, and delivery sites",
          "Live count of vehicles inside each operational area",
          "Instant entry, exit, and unauthorized departure logs",
        ],
        alt: "AWA Fleet Guards Geofences and Zone Alerts dashboard report",
      },
      ar: {
        title: "السياج الجغرافي وتنبيهات المناطق",
        description:
          "أنشئ نطاقات جغرافية مخصّصة حول المخازن ومواقع العملاء والموانئ والمناطق المحظورة، واحصل على تنبيهات فورية عند دخول أو خروج أي مركبة أو تجاوزها للمسار المسموح.",
        highlights: [
          "رسم مناطق جغرافية مخصّصة للمستودعات ومراكز التوزيع",
          "متابعة لحظية لعدد المركبات المتواجدة داخل كل منطقة",
          "سجل فوري لحالات الدخول والخروج والتنبيهات غير المصرّح بها",
        ],
        alt: "تقرير السياج الجغرافي وتنبيهات المناطق في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  maintenance: [
    {
      fileKey: "maintenance-1",
      en: {
        title: "Vehicle Health & Maintenance Alerts",
        description:
          "Monitor comprehensive vehicle health indicators across your fleet in real time. Track engine condition, brake wear status, battery health, and early warning alerts before minor issues escalate into costly downtime.",
        highlights: [
          "Real-time health overview for engine, brakes, battery, and tires",
          "Prioritized issue detection table with severity levels and action plans",
          "90-day vehicle health score trend to catch gradual wear early",
        ],
        alt: "AWA Fleet Guards Vehicle Health and Maintenance Alerts dashboard report",
      },
      ar: {
        title: "مؤشرات الحالة الفنية وتنبيهات الصيانة",
        description:
          "تابع المؤشرات التشغيلية لحالة كل مركبة في الأسطول مباشرة؛ راقب وضع المحرك والفرامل والبطارية والتنبيهات المبكرة لتفادي الأعطال المفاجئة وحماية كفاءة التشغيل.",
        highlights: [
          "نظرة فورية على مؤشرات المحرك والفرامل والبطارية والإطارات",
          "جدول تنبيهات مرتّب حسب درجة الأهمية مع الإجراء الموصى به",
          "منحنى أداء صحة المركبة خلال 90 يوماً لاكتشاف التراجع مبكراً",
        ],
        alt: "تقرير مؤشرات الحالة الفنية وتنبيهات الصيانة في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "maintenance-2",
      en: {
        title: "Work Orders & Maintenance Cost Analytics",
        description:
          "Centralize every repair ticket, workshop assignment, and spare part expense. Compare preventive maintenance against unplanned repairs over time to lower total fleet operating cost.",
        highlights: [
          "Preventive vs. reactive repair cost breakdown across months",
          "End-to-end work order tracking from scheduled to completed",
          "Transparent cost visibility per vehicle and service workshop",
        ],
        alt: "AWA Fleet Guards Work Orders and Maintenance Cost Analytics dashboard report",
      },
      ar: {
        title: "أوامر الشغل وتحليل تكاليف الصيانة",
        description:
          "أدر جميع تذاكر الصيانة وتكليفات الورش وتكاليف قطع الغيار من مكان واحد، وقارن بين الصيانة الوقائية والإصلاحات الطارئة لخفض التكلفة التشغيلية الإجمالية للأسطول.",
        highlights: [
          "مقارنة شهرية واضحة بين تكاليف الصيانة الوقائية والأعطال المفاجئة",
          "متابعة كاملة لحالة أوامر الشغل من الجدولة حتى الإغلاق",
          "شفافية كاملة في المصروفات لكل مركبة وورشة صيانة",
        ],
        alt: "تقرير أوامر الشغل وتحليل تكاليف الصيانة في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  fuel: [
    {
      fileKey: "fuel-1",
      en: {
        title: "Refuel Verification & Fuel Drain Alerts",
        description:
          "Reconcile actual tank sensor volume against fuel card receipts automatically. Flag sudden fuel drops while the engine is off and catch billing mismatches before they drain your budget.",
        highlights: [
          "Instant alerts for abnormal fuel drops when the engine is off",
          "Side-by-side comparison of tank sensor liters vs. fuel card billed",
          "Complete audit log of verified refuels, mismatches, and drain events",
        ],
        alt: "AWA Fleet Guards Refuel Verification and Fuel Drain Alerts dashboard report",
      },
      ar: {
        title: "مطابقة التزود بالوقود وكشف التسريب",
        description:
          "طابق كميات الوقود الفعلية المقاسة بالحساسات مع فواتير كروت الوقود تلقائياً، واكتشف أي انخفاض مفاجئ أثناء توقف المحرك أو فروقات في التفويل لحماية ميزانية التشغيل.",
        highlights: [
          "تنبيهات فورية عند رصد سحب أو تسريب غير طبيعي أثناء إطفاء المحرك",
          "مقارنة مباشرة بين الكمية الفعلية بالخزان والكمية المسجلة بالفاتورة",
          "سجل تدقيق شامل لعمليات التفويل المطابقة وحالات التفاوت والتسريب",
        ],
        alt: "تقرير مطابقة التزود بالوقود وكشف التسريب في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "fuel-2",
      en: {
        title: "Fuel Efficiency & Idling Cost Analysis",
        description:
          "Benchmark every truck's fuel consumption per 100 km against fleet targets and quantify the exact financial cost of excessive engine idling across your routes.",
        highlights: [
          "Vehicle-by-vehicle L/100 km ranking against target benchmarks",
          "Monthly idling fuel waste and direct cost visibility",
          "Multi-week cost-per-kilometer trend tracking efficiency gains",
        ],
        alt: "AWA Fleet Guards Fuel Efficiency and Idling Cost Analysis dashboard report",
      },
      ar: {
        title: "كفاءة استهلاك الوقود وتكلفة التوقف بالمحرك",
        description:
          "قارن معدل استهلاك كل مركبة لكل 100 كم بالمعدل المستهدف للأسطول، واحسب بدقة التكلفة المالية المهدرة بسبب تشغيل المحرك أثناء التوقف الطويل.",
        highlights: [
          "ترتيب المركبات حسب استهلاك اللتر لكل 100 كم مقارنة بالهدف التشغيلي",
          "قياس دقيق لكمية وتكلفة الوقود المهدر في التوقف بالمحرك",
          "تتبّع أسبوعي لتكلفة الكيلومتر الواحد لقياس تحسن الكفاءة",
        ],
        alt: "تقرير كفاءة استهلاك الوقود وتكلفة التوقف في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  driver: [
    {
      fileKey: "driver-1",
      en: {
        title: "Individual Driver Safety Profile",
        description:
          "Move beyond fleet averages with a dedicated scorecard for every driver. Review harsh braking, overspeeding, rapid acceleration, and idling metrics alongside actionable coaching history.",
        highlights: [
          "Individual 0–100 safety score benchmarked against the fleet average",
          "Detailed counts for braking, speeding, acceleration, and idling",
          "Structured coaching notes and incident follow-up timeline",
        ],
        alt: "AWA Fleet Guards Individual Driver Safety Profile dashboard report",
      },
      ar: {
        title: "ملف تقييم السائق التفصيلي",
        description:
          "انتقل من المتوسطات العامة إلى بطاقة أداء تفصيلية لكل سائق، وتابع مؤشرات الفرملة المفاجئة والسرعة الزائدة والتسارع والتوقف مع سجل كامل للتوجيه والتدريب.",
        highlights: [
          "تقييم سلامة فردي من 100 مقارنة بمتوسط أداء الأسطول",
          "تفصيل دقيق لأحداث الفرملة والسرعة والتسارع والتوقف بالمحرك",
          "سجل متكامل لملاحظات التوجيه والمتابعة لكل سائق",
        ],
        alt: "تقرير ملف تقييم السائق التفصيلي في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "driver-2",
      en: {
        title: "Safety Incidents & Risk Hotspots",
        description:
          "Visualize where risky driving events happen most frequently across highways and urban corridors. Combine geographic hotspots with a granular violation log to prevent repeat incidents.",
        highlights: [
          "Interactive hotspot map highlighting high-risk speeding & braking corridors",
          "Recorded speed vs. posted limit log with exact timestamps and locations",
          "Filterable incident severity view for targeted driver safety briefings",
        ],
        alt: "AWA Fleet Guards Safety Incidents and Risk Hotspots dashboard report",
      },
      ar: {
        title: "خريطة مناطق المخالفات وسجل السرعة",
        description:
          "حدّد بدقة المحاور والطرق التي تتكرر فيها المخالفات وأحداث القيادة الخطرة، واجمع بين الخريطة الحرارية وسجل المخالفات التفصيلي لرفع معايير السلامة على الطريق.",
        highlights: [
          "خريطة تفاعلية توضّح بؤر السرعة الزائدة والفرملة المفاجئة",
          "سجل تفصيلي للسرعة المسجلة مقابل الحد المسموح بالموقع والتوقيت",
          "تصنيف واضح لدرجة خطورة كل مخالفة لتوجيه برامج السلامة",
        ],
        alt: "تقرير خريطة مناطق المخالفات وسجل السرعة في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  documents: [
    {
      fileKey: "documents-1",
      en: {
        title: "Renewal Pipeline & Automated Alert Rules",
        description:
          "Manage upcoming insurance, license, and inspection renewals through a visual workflow board. Configure multi-stage reminders so no vehicle is ever grounded by an expired document.",
        highlights: [
          "Visual renewal stages: Due Soon, In Renewal, and Completed",
          "Customizable multi-stage alerts at 60, 30, and 7 days before expiry",
          "Flexible delivery across Email, SMS, and live dashboard notifications",
        ],
        alt: "AWA Fleet Guards Renewal Pipeline and Automated Alert Rules dashboard report",
      },
      ar: {
        title: "مسار التجديد والتنبيهات التلقائية",
        description:
          "تابع مراحل تجديد وثائق التأمين والتراخيص والفحوصات عبر لوحة متابعة مرئية، واضبط قواعد تنبيه متعددة المراحل لضمان عدم توقف أي مركبة بسبب مستند منتهي الصلاحية.",
        highlights: [
          "مراحل واضحة لتتبع التجديد: قارب على الانتهاء، قيد التجديد، ومكتمل",
          "تنبيهات تلقائية قابلة للضبط قبل الانتهاء بـ 60 و30 و7 أيام",
          "إرسال الإشعارات عبر البريد الإلكتروني والرسائل ولوحة التحكم",
        ],
        alt: "تقرير مسار التجديد والتنبيهات التلقائية في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "documents-2",
      en: {
        title: "Compliance & Insurance Spend Analytics",
        description:
          "Give leadership an instant view of fleet-wide regulatory readiness and annual insurance costs. Track compliance percentages by document category and review active policy coverage in one view.",
        highlights: [
          "Compliance rate breakdown across insurance, licenses, permits, and inspections",
          "Quarterly insurance and licensing expenditure tracking",
          "Centralized policy register with provider, coverage, and premium details",
        ],
        alt: "AWA Fleet Guards Compliance and Insurance Spend Analytics dashboard report",
      },
      ar: {
        title: "تقرير الامتثال وتحليل تكاليف التأمين",
        description:
          "وفّر للإدارة رؤية شاملة لنسبة التزام الأسطول باللوائح وإجمالي مصروفات التأمين والتراخيص السنوية، مع مراجعة جميع الوثائق والتغطيات السارية في شاشة واحدة.",
        highlights: [
          "نسب الامتثال لكل فئة: التأمين، رخص السائقين، التصاريح، والفحص الفني",
          "تحليل ربع سنوي لمصروفات التأمين والتراخيص السنوية",
          "سجل موحد للوثائق السارية وشركات التأمين وقيمة الأقساط",
        ],
        alt: "تقرير الامتثال وتحليل تكاليف التأمين في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  cargo: [
    {
      fileKey: "cargo-1",
      en: {
        title: "Multi-Zone Reefer & Shock Telemetry",
        description:
          "Monitor dual-compartment refrigerated trailers with independent frozen and chilled temperature bands, paired with G-force shock sensing and timestamped door-open logs.",
        highlights: [
          "Dual-zone live temperature curves for frozen and chilled compartments",
          "Shock and vibration G-force timeline flagging rough road impacts",
          "Door-open audit log with exact duration, GPS location, and temp shift",
        ],
        alt: "AWA Fleet Guards Multi-Zone Reefer and Shock Telemetry dashboard report",
      },
      ar: {
        title: "حساسات التبريد المزدوجة والاهتزازات",
        description:
          "راقب المقطورات المبردة متعددة النطاقات بدرجات حرارة مستقلة للتجميد والتبريد، مع تتبع فوري لحساسات الصدمات والاهتزازات وسجل كامل لفتح الأبواب أثناء الرحلة.",
        highlights: [
          "منحنيات حرارة منفصلة لغرفة التجميد وغرفة التبريد في نفس الشاشة",
          "خط زمني لقياس الصدمات والاهتزازات ورصد أي ارتطام غير طبيعي",
          "سجل دقيق لفتح الأبواب مع المدة والموقع وتأثيره على درجة الحرارة",
        ],
        alt: "تقرير حساسات التبريد المزدوجة والاهتزازات في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "cargo-2",
      en: {
        title: "Cold-Chain Compliance & Audit Certificates",
        description:
          "Prove uninterrupted temperature integrity for pharmaceuticals, dairy, and perishable cargo. Review excursion durations per shipment and generate ready-to-share compliance certificates in one click.",
        highlights: [
          "Fleet-wide cold-chain pass rate and certified shipment counter",
          "Per-shipment min/max temperature and excursion duration audit table",
          "One-click PDF compliance certificate export for clients and regulators",
        ],
        alt: "AWA Fleet Guards Cold-Chain Compliance and Audit Certificates dashboard report",
      },
      ar: {
        title: "شهادات مطابقة سلسلة التبريد والتدقيق",
        description:
          "أثبت سلامة درجات الحرارة طوال الرحلة للشحنات الدوائية والغذائية الحساسة، وراجع أي تجاوز حراري لكل شحنة مع إصدار شهادات مطابقة جاهزة للمشاركة بضغطة واحدة.",
        highlights: [
          "نسبة الالتزام الإجمالية بسلسلة التبريد وعدد الشحنات المعتمدة",
          "جدول تدقيق لأدنى وأعلى حرارة ومدة أي تجاوز لكل شحنة",
          "تصدير فوري لشهادات المطابقة بصيغة PDF للعملاء والجهات الرقابية",
        ],
        alt: "تقرير شهادات مطابقة سلسلة التبريد في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  "ai-assistant": [
    {
      fileKey: "ai-assistant-1",
      en: {
        title: "AI Root-Cause Asset Diagnosis",
        description:
          "Ask plain-language questions about any vehicle's drop in performance and receive an ML-backed root-cause breakdown comparing live sensor telemetry against learned operating baselines.",
        highlights: [
          "Correlated anomaly detection across engine temp, fuel drift, and wear",
          "Visual baseline vs. actual telemetry comparison inside the chat",
          "One-click actions to schedule maintenance or export the diagnosis",
        ],
        alt: "AWA Fleet Guards AI Root-Cause Asset Diagnosis dashboard report",
      },
      ar: {
        title: "التشخيص الذكي للأعطال بالذكاء الاصطناعي",
        description:
          "اطرح أسئلتك بلغة طبيعية حول تراجع أداء أي مركبة، واحصل على تحليل جذري مدعوم بتعلّم الآلة يقارن قراءات الحساسات الفعلية بسلوك التشغيل المعتاد للمركبة.",
        highlights: [
          "ربط تلقائي بين ارتفاع الحرارة وانحراف الوقود ومؤشرات التآكل",
          "مقارنة بصرية بين الأداء القياسي والقراءات الفعلية داخل المحادثة",
          "أزرار إجراء فوري لجدولة الصيانة أو تصدير تقرير التشخيص",
        ],
        alt: "تقرير التشخيص الذكي للأعطال بالذكاء الاصطناعي في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "ai-assistant-2",
      en: {
        title: "Proactive AI Fleet Insights & Savings Feed",
        description:
          "Let the platform surface hidden inefficiencies automatically. Review prioritized AI insights—from early component wear to route consolidation—complete with confidence scores and estimated monthly savings.",
        highlights: [
          "Automatically ranked operational anomalies with AI confidence scores",
          "Estimated monthly cost savings attached to every recommendation",
          "Direct deep-dive button to question the AI on any flagged pattern",
        ],
        alt: "AWA Fleet Guards Proactive AI Fleet Insights dashboard report",
      },
      ar: {
        title: "التوصيات والتنبيهات الاستباقية للذكاء الاصطناعي",
        description:
          "دع المنصة تكتشف فرص التوفير والمخاطر الخفية تلقائياً؛ استعرض توصيات ذكية مرتّبة بالأولوية تشمل التآكل المبكر وتحسين المسارات والوقود مع تقدير الوفورات الشهرية.",
        highlights: [
          "رصد استباقي للأنماط غير الطبيعية مع نسبة ثقة الذكاء الاصطناعي",
          "تقدير واضح للوفورات المالية الشهرية المرتبطة بكل توصية",
          "إمكانية سؤال المساعد الذكي مباشرة لشرح تفاصيل أي تنبيه",
        ],
        alt: "تقرير التوصيات الاستباقية للذكاء الاصطناعي في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
  cameras: [
    {
      fileKey: "cameras-1",
      en: {
        title: "Live Dual-Facing Multi-Camera Stream",
        description:
          "Stream synchronized road-facing and in-cabin HD video feeds in real time with live speed and GPS telemetry overlays. Switch effortlessly between active trucks and request instant clips from the control panel.",
        highlights: [
          "Synchronized outdoor road HD + in-cabin driver HD live view",
          "Real-time speed, highway location, and AI ADAS status overlay",
          "Instant snapshot capture, 30-second clip download, and two-way audio",
        ],
        alt: "AWA Fleet Guards Live Dual-Facing Multi-Camera Stream dashboard report",
      },
      ar: {
        title: "البث المباشر للكاميرا الأمامية والداخلية",
        description:
          "شاهد بثاً مباشراً متزامناً بدقة HD للطريق أمام المركبة وداخل الكابينة مع عرض السرعة والموقع الفوري، وتنقّل بسهولة بين شاحنات الأسطول مع إمكانية حفظ المقاطع فوراً.",
        highlights: [
          "عرض متزامن لكاميرا الطريق الخارجية وكاميرا الكابينة الداخلية",
          "بيانات حية للسرعة والموقع وحالة أنظمة مساعدة السائق (ADAS)",
          "التقاط صور فورية وتحميل مقاطع 30 ثانية وتواصل صوتي ثنائي الاتجاه",
        ],
        alt: "تقرير البث المباشر للكاميرا الأمامية والداخلية في لوحة تحكم AWA Fleet Guards",
      },
    },
    {
      fileKey: "cameras-2",
      en: {
        title: "AI ADAS & DMS Safety Analytics",
        description:
          "Track how AI vision coaching reduces distraction, fatigue, and tailgating week over week. Manage your video review queue and monitor camera connectivity health across the entire fleet.",
        highlights: [
          "Weekly trend of AI-detected distraction, fatigue, and tailgating events",
          "Structured video coaching queue with review status per driver",
          "Live camera health and cloud uptime monitor across all vehicles",
        ],
        alt: "AWA Fleet Guards AI ADAS and DMS Safety Analytics dashboard report",
      },
      ar: {
        title: "تحليلات كاميرات السلامة والذكاء الاصطناعي",
        description:
          "قِس أثر المتابعة المرئية الذكية في خفض حوادث التشتت والإرهاق وعدم ترك مسافة الأمان أسبوعاً بعد أسبوع، وأدر قائمة مراجعة المقاطع وحالة اتصال الكاميرات بسهولة.",
        highlights: [
          "اتجاه أسبوعي لأحداث التشتت والإرهاق والاقتراب الخطر المرصودة بالذكاء الاصطناعي",
          "قائمة منظّمة لمراجعة مقاطع التوجيه ومتابعة حالة تدريب كل سائق",
          "مراقبة لحظية لحالة اتصال جميع الكاميرات وجودة التسجيل السحابي",
        ],
        alt: "تقرير تحليلات كاميرات السلامة والذكاء الاصطناعي في لوحة تحكم AWA Fleet Guards",
      },
    },
  ],
};
