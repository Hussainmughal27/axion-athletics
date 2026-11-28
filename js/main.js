/* ==========================================================================
   AXION ATHLETIC CLUB — Interactive Logic (Vanilla JS)
   ========================================================================== */

(() => {
  "use strict";

  /* ------------------------------------------------------------------------
     1. STICKY HEADER & MOBILE DRAWER
  ------------------------------------------------------------------------- */
  const siteHeader = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const mobileDrawer = document.getElementById("mobileDrawer");

  const updateHeaderScroll = () => {
    siteHeader.classList.toggle("scrolled", window.scrollY > 24);
  };
  window.addEventListener("scroll", updateHeaderScroll, { passive: true });
  updateHeaderScroll();

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener("click", () => {
      const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
      menuToggle.setAttribute("aria-expanded", String(!isExpanded));
      mobileDrawer.hidden = isExpanded;
    });

    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        menuToggle.setAttribute("aria-expanded", "false");
        mobileDrawer.hidden = true;
      });
    });
  }

  /* ------------------------------------------------------------------------
     2. SUBTLE SCROLL REVEAL
  ------------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add("is-visible"));
  }

  /* ------------------------------------------------------------------------
     3. 3-STEP PROGRAM MATCH QUIZ
  ------------------------------------------------------------------------- */
  const quizSteps = [
    {
      label: "STEP 1 OF 3 · YOUR GOAL",
      question: "What are you mainly training for?",
      key: "goal",
      options: [
        { value: "strength", title: "Muscle & Strength", desc: "Barbell squats, deadlifts, presses, and structured hypertrophy." },
        { value: "conditioning", title: "Fat Loss & Conditioning", desc: "Sled pushes, SkiErgs, and high-output interval sessions." },
        { value: "longevity", title: "Energy & Recovery", desc: "Consistent strength work paired with sauna and cold plunge." },
        { value: "recomp", title: "Full Body Recomposition", desc: "Strength + conditioning plus practical nutrition guidance." }
      ]
    },
    {
      label: "STEP 2 OF 3 · WEEKLY SCHEDULE",
      question: "How many days a week do you plan to train?",
      key: "days",
      options: [
        { value: "2-3", title: "2–3 Days / Week", desc: "Focused full-body sessions that fit around a busy week." },
        { value: "4-5", title: "4–5 Days / Week", desc: "Balanced upper/lower lifting mixed with conditioning days." },
        { value: "6", title: "5–6 Days + Sauna", desc: "Regular training backed by recovery sessions between heavy days." }
      ]
    },
    {
      label: "STEP 3 OF 3 · COACHING STYLE",
      question: "How do you prefer to train?",
      key: "style",
      options: [
        { value: "group", title: "Small-Group Classes", desc: "14-person cap with a coach keeping pace and checking form." },
        { value: "open", title: "Open Gym on My Own", desc: "Full access to racks, turf, and plates on your own schedule." },
        { value: "private", title: "1-on-1 Personal Coaching", desc: "Private sessions with a coach, tailored plan, and macro check-ins." }
      ]
    }
  ];

  const quizBody = document.getElementById("quizBody");
  const quizProgressBar = document.getElementById("quizProgressBar");
  const quizStepLabel = document.getElementById("quizStepLabel");

  let currentQuizStep = 0;
  const quizAnswers = {};

  const buildRecommendation = () => {
    const { goal, days, style } = quizAnswers;

    let planName = "All-Access ($139/mo)";
    let trackTitle = "Strength + Small-Group Conditioning";
    let weeklySplit = "3 strength sessions, 2 conditioning classes, plus daily sauna & cold plunge.";

    if (style === "private") {
      planName = "Private Coaching ($279/mo)";
      trackTitle = "1-on-1 Custom Training Plan";
      weeklySplit = "Weekly private coaching sessions, custom workout plan, and full recovery suite access.";
    } else if (style === "open" && goal !== "longevity") {
      planName = "Open Club ($89/mo)";
      trackTitle = "Independent Strength Floor Access";
      weeklySplit = `${days} days/week on the main strength floor and turf, plus quarterly InBody scans.`;
    } else if (goal === "conditioning") {
      trackTitle = "Conditioning & Hyrox Prep";
      weeklySplit = `${days} days/week of turf intervals, ergometers, and mobility recovery.`;
    } else if (goal === "longevity") {
      trackTitle = "Strength & Contrast Recovery";
      weeklySplit = `${days} days/week of joint-friendly lifting paired with sauna and cold plunge sessions.`;
    }

    return { planName, trackTitle, weeklySplit };
  };

  const renderQuiz = () => {
    if (!quizBody) return;

    if (currentQuizStep >= quizSteps.length) {
      const rec = buildRecommendation();
      quizProgressBar.style.width = "100%";
      quizStepLabel.textContent = "YOUR MATCH";

      quizBody.innerHTML = `
        <div class="quiz-result-card">
          <div>
            <span class="eyebrow">RECOMMENDED SETUP</span>
            <h3 class="quiz-question">${rec.trackTitle}</h3>
            <p class="section-desc">${rec.weeklySplit}</p>
          </div>
          <div class="quiz-result-meta">
            <span class="meta-chip">Plan: ${rec.planName}</span>
            <span class="meta-chip">Frequency: ${quizAnswers.days} days/week</span>
          </div>
          <div class="quiz-result-actions">
            <button type="button" class="btn btn-primary" id="quizClaimBtn">
              Claim 7-Day Trial (${rec.planName})
            </button>
            <button type="button" class="btn btn-outline" id="quizRestartBtn">
              Start Over
            </button>
          </div>
        </div>
      `;

      document.getElementById("quizClaimBtn").addEventListener("click", () => {
        openPassModal(`${rec.trackTitle} — ${rec.planName}`);
      });

      document.getElementById("quizRestartBtn").addEventListener("click", () => {
        currentQuizStep = 0;
        renderQuiz();
      });
      return;
    }

    const step = quizSteps[currentQuizStep];
    quizProgressBar.style.width = `${((currentQuizStep + 1) / quizSteps.length) * 100}%`;
    quizStepLabel.textContent = step.label;

    const optionsHtml = step.options
      .map(
        (opt) => `
          <button type="button" class="quiz-option" data-value="${opt.value}">
            <strong>${opt.title}</strong>
            <span>${opt.desc}</span>
          </button>
        `
      )
      .join("");

    quizBody.innerHTML = `
      <h3 class="quiz-question">${step.question}</h3>
      <div class="quiz-options">${optionsHtml}</div>
      ${
        currentQuizStep > 0
          ? `<div class="quiz-nav"><button type="button" class="btn btn-ghost btn-sm" id="quizBackBtn">← Previous Step</button></div>`
          : ""
      }
    `;

    quizBody.querySelectorAll(".quiz-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        quizAnswers[step.key] = btn.dataset.value;
        currentQuizStep += 1;
        renderQuiz();
      });
    });

    const backBtn = document.getElementById("quizBackBtn");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        currentQuizStep = Math.max(0, currentQuizStep - 1);
        renderQuiz();
      });
    }
  };

  renderQuiz();

  /* ------------------------------------------------------------------------
     4. WEEKLY CLASS SCHEDULE
  ------------------------------------------------------------------------- */
  const scheduleData = {
    Mon: [
      { time: "06:00 AM", name: "Barbell Foundations", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "3 spots left" },
      { time: "07:30 AM", name: "Hyrox Engine 50", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "5 spots left" },
      { time: "12:15 PM", name: "Breath & Contrast Sauna", coach: "Hannah Kowalski", category: "recovery", tag: "Recovery", spots: "6 spots left" },
      { time: "05:30 PM", name: "Upper Body Strength", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "2 spots left" },
      { time: "06:45 PM", name: "Boxing & Core", coach: "Jordan Reyes", category: "combat", tag: "Boxing & Mobility", spots: "4 spots left" },
      { time: "08:00 PM", name: "Evening Sauna & Plunge", coach: "Hannah Kowalski", category: "recovery", tag: "Recovery", spots: "7 spots left" }
    ],
    Tue: [
      { time: "06:00 AM", name: "Sled Turf & Intervals", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "4 spots left" },
      { time: "08:00 AM", name: "Hip & Shoulder Mobility", coach: "Jordan Reyes", category: "combat", tag: "Boxing & Mobility", spots: "8 spots left" },
      { time: "05:30 PM", name: "Lower Body & Deadlifts", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "3 spots left" },
      { time: "07:00 PM", name: "Threshold Ergometers", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "5 spots left" }
    ],
    Wed: [
      { time: "06:00 AM", name: "Olympic Lifting Clinic", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "4 spots left" },
      { time: "12:15 PM", name: "Midday Mobility Reset", coach: "Jordan Reyes", category: "combat", tag: "Boxing & Mobility", spots: "6 spots left" },
      { time: "05:30 PM", name: "Full-Body Circuit", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "2 spots left" },
      { time: "07:30 PM", name: "Guided Contrast Recovery", coach: "Hannah Kowalski", category: "recovery", tag: "Recovery", spots: "5 spots left" }
    ],
    Thu: [
      { time: "06:00 AM", name: "Push / Pull Strength", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "5 spots left" },
      { time: "05:30 PM", name: "Kettlebells & Bag Work", coach: "Jordan Reyes", category: "combat", tag: "Boxing & Mobility", spots: "3 spots left" },
      { time: "06:45 PM", name: "Ski & Row Intervals", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "4 spots left" }
    ],
    Fri: [
      { time: "06:00 AM", name: "Squats & Posterior Chain", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "2 spots left" },
      { time: "12:15 PM", name: "Lunchtime Conditioning", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "7 spots left" },
      { time: "06:00 PM", name: "Friday Team Turf Heat", coach: "Jordan Reyes", category: "conditioning", tag: "Conditioning", spots: "3 spots left" },
      { time: "07:30 PM", name: "Friday Sauna Reset", coach: "Hannah Kowalski", category: "recovery", tag: "Recovery", spots: "6 spots left" }
    ],
    Sat: [
      { time: "08:00 AM", name: "Saturday Hyrox Sim", coach: "Hannah Kowalski", category: "conditioning", tag: "Conditioning", spots: "2 spots left" },
      { time: "09:30 AM", name: "Saturday Barbell Club", coach: "Tariq Mahmood", category: "strength", tag: "Strength", spots: "4 spots left" },
      { time: "11:00 AM", name: "Mobility + Cold Plunge", coach: "Jordan Reyes", category: "recovery", tag: "Recovery", spots: "5 spots left" }
    ]
  };

  let activeDay = "Mon";
  let activeFilter = "all";

  const scheduleGrid = document.getElementById("scheduleGrid");
  const dayTabs = document.getElementById("dayTabs");
  const disciplineFilters = document.getElementById("disciplineFilters");

  const renderSchedule = () => {
    if (!scheduleGrid) return;
    const classes = (scheduleData[activeDay] || []).filter(
      (item) => activeFilter === "all" || item.category === activeFilter
    );

    if (classes.length === 0) {
      scheduleGrid.innerHTML = `
        <div class="empty-state">
          No <strong>${activeFilter}</strong> classes on ${activeDay}. Select <strong>All</strong> or pick another day.
        </div>
      `;
      return;
    }

    scheduleGrid.innerHTML = classes
      .map(
        (item) => `
          <article class="class-card">
            <div>
              <div class="class-top">
                <span class="class-time">${item.time}</span>
                <span class="class-spots">${item.spots}</span>
              </div>
              <h3>${item.name}</h3>
              <p class="class-coach">${item.coach}</p>
            </div>
            <div class="class-bottom">
              <span class="class-cat">${item.tag}</span>
              <button type="button" class="text-link" data-reserve="${activeDay} ${item.time} — ${item.name}">
                Reserve →
              </button>
            </div>
          </article>
        `
      )
      .join("");

    scheduleGrid.querySelectorAll("[data-reserve]").forEach((btn) => {
      btn.addEventListener("click", () => {
        openPassModal(`Trial Class: ${btn.dataset.reserve}`);
      });
    });
  };

  if (dayTabs) {
    dayTabs.querySelectorAll(".day-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        dayTabs.querySelectorAll(".day-tab").forEach((t) => {
          t.classList.remove("active");
          t.setAttribute("aria-selected", "false");
        });
        tab.classList.add("active");
        tab.setAttribute("aria-selected", "true");
        activeDay = tab.dataset.day;
        renderSchedule();
      });
    });
  }

  if (disciplineFilters) {
    disciplineFilters.querySelectorAll(".filter-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        disciplineFilters.querySelectorAll(".filter-pill").forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        activeFilter = pill.dataset.filter;
        renderSchedule();
      });
    });
  }

  renderSchedule();

  /* ------------------------------------------------------------------------
     5. MONTHLY / ANNUAL PRICING TOGGLE
  ------------------------------------------------------------------------- */
  const billingToggle = document.getElementById("billingToggle");
  const labelMonthly = document.getElementById("labelMonthly");
  const labelAnnual = document.getElementById("labelAnnual");
  let isAnnual = false;

  if (billingToggle) {
    billingToggle.addEventListener("click", () => {
      isAnnual = !isAnnual;
      billingToggle.setAttribute("aria-checked", String(isAnnual));
      labelMonthly.classList.toggle("active", !isAnnual);
      labelAnnual.classList.toggle("active", isAnnual);

      document.querySelectorAll(".amount").forEach((el) => {
        el.textContent = isAnnual ? el.dataset.annual : el.dataset.monthly;
      });

      document.querySelectorAll(".billing-note").forEach((el) => {
        el.textContent = isAnnual ? el.dataset.annualNote : el.dataset.monthlyNote;
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. FAQ ACCORDION
  ------------------------------------------------------------------------- */
  document.querySelectorAll(".faq-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      const panel = trigger.nextElementSibling;
      trigger.setAttribute("aria-expanded", String(!isOpen));
      panel.classList.toggle("open", !isOpen);
    });
  });

  /* ------------------------------------------------------------------------
     7. FREE 7-DAY PASS MODAL & VALIDATION
  ------------------------------------------------------------------------- */
  const passModal = document.getElementById("passModal");
  const modalClose = document.getElementById("modalClose");
  const modalDoneBtn = document.getElementById("modalDoneBtn");
  const passForm = document.getElementById("passForm");
  const selectedTrackInput = document.getElementById("selectedTrack");
  const modalFormState = document.getElementById("modalFormState");
  const modalSuccessState = document.getElementById("modalSuccessState");
  const successSummary = document.getElementById("successSummary");
  const formError = document.getElementById("formError");

  function openPassModal(planLabel = "7-Day Trial Pass") {
    if (!passModal) return;
    selectedTrackInput.value = planLabel;
    modalFormState.hidden = false;
    modalSuccessState.hidden = true;
    formError.hidden = true;
    passModal.hidden = false;
    document.body.style.overflow = "hidden";
    setTimeout(() => document.getElementById("memberName")?.focus(), 40);
  }

  function closePassModal() {
    if (!passModal) return;
    passModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-modal='pass']").forEach((btn) => {
    btn.addEventListener("click", () => {
      openPassModal(btn.dataset.plan || "7-Day Trial Pass");
    });
  });

  modalClose?.addEventListener("click", closePassModal);
  modalDoneBtn?.addEventListener("click", closePassModal);

  passModal?.addEventListener("click", (e) => {
    if (e.target === passModal) closePassModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && passModal && !passModal.hidden) {
      closePassModal();
    }
  });

  passForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("memberName").value.trim();
    const email = document.getElementById("memberEmail").value.trim();
    const phone = document.getElementById("memberPhone").value.trim();
    const plan = selectedTrackInput.value;

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (name.length < 2 || !emailValid || phone.length < 7) {
      formError.textContent = "Please enter your name, a valid email address, and a phone number.";
      formError.hidden = false;
      return;
    }

    formError.hidden = true;
    modalFormState.hidden = true;
    modalSuccessState.hidden = false;
    successSummary.textContent = `Thanks, ${name}. Your "${plan}" details have been prepared for ${email}.`;
    passForm.reset();
  });

  /* ------------------------------------------------------------------------
     8. FOOTER YEAR
  ------------------------------------------------------------------------- */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();
