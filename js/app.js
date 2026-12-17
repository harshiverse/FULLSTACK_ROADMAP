(function () {
  const data = window.APP_DATA || {};
  const config = data.config || {};

  function getScheduleMap() {
    const schedule = window.APP_STORAGE.getEffectiveSchedule();
    return {
      schedule,
      byDate: Object.fromEntries(schedule.map((x) => [x.date, x]))
    };
  }

  let selectedDate = (data.schedule && data.schedule[0]?.date) || new Date().toISOString().slice(0, 10);
  let monthCursor = new Date(selectedDate + "T12:00:00");

  function fmtShort(iso) {
    return new Date(iso + "T12:00:00").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });
  }

  function startLiveClock() {
    const dateEl = document.getElementById("liveDateText");
    const timeEl = document.getElementById("liveTimeText");
    if (!dateEl || !timeEl) return;
    function tick() {
      const now = new Date();
      dateEl.textContent = now.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric"
      });
      timeEl.textContent = now.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      });
    }
    tick();
    setInterval(tick, 1000);
  }

  function updateKPIs() {
    const stats = window.APP_STORAGE.computeOverallStats();
    document.getElementById("window").textContent = `${fmtShort(config.start)} – ${fmtShort(config.end)}`;
    document.getElementById("totalDays").textContent = stats.activeDays;
    document.getElementById("daysBreakdown").textContent =
      `${stats.completedDays} done · ${stats.skippedDays} skipped`;

    document.getElementById("questionsKpi").textContent =
      `${stats.solvedQuestions} / ${stats.totalQuestions}`;
    document.getElementById("questionsSub").textContent =
      `${config.dsaWeeks || 10} DSA weeks · LeetCode set`;

    document.getElementById("overallPct").textContent = `${stats.overallPct}%`;
    document.getElementById("overallBar").style.width = `${stats.overallPct}%`;
  }

  function renderCalendarAndPanels() {
    const { byDate } = getScheduleMap();
    window.APP_CALENDAR.renderCalendar({
      monthCursor,
      selectedDate,
      byDate,
      onSelectDate: (date) => {
        selectedDate = date;
        renderCalendarAndPanels();
      }
    });

    const item = byDate[selectedDate] || null;
    window.APP_DETAIL.renderChecklistPanel({
      date: selectedDate,
      item,
      onChange: refreshAll,
      onJumpToDate: jumpToDate
    });

    window.APP_WORKSPACE.renderWorkspacePanel({
      date: selectedDate,
      item,
      onChange: refreshAll
    });
  }

  function jumpToDate(iso) {
    selectedDate = iso;
    monthCursor = new Date(iso + "T12:00:00");
    document.querySelector('[data-view="calendar"]')?.click();
    renderCalendarAndPanels();
  }

  function refreshAll() {
    const { schedule } = getScheduleMap();
    const res = window.APP_DATA?.resources || {};
    updateKPIs();
    renderCalendarAndPanels();
    window.APP_VIEWS.buildPhases({ schedule, onJumpToDate: jumpToDate });
    window.APP_VIEWS.buildTracker({ schedule, onJumpToDate: jumpToDate, onChange: refreshAll });
    window.APP_VIEWS.buildRankingSystem({ resources: res, onChange: refreshAll });
    window.APP_VIEWS.buildCertifications({ resources: res, onChange: refreshAll });
    window.APP_VIEWS.buildCertWarnings({ resources: res });
    window.APP_PROFILE.renderProfileUI({ onProfileChange: refreshAll });
  }

  function init() {
    if (config.title) document.getElementById("heroTitle").textContent = config.title;
    if (config.subtitle) document.getElementById("heroSubtitle").textContent = config.subtitle;
    if (config.badge) document.getElementById("heroBadge").textContent = config.badge;

    startLiveClock();

    document.getElementById("prevMonth").addEventListener("click", () => {
      monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() - 1, 1);
      renderCalendarAndPanels();
    });
    document.getElementById("nextMonth").addEventListener("click", () => {
      monthCursor = new Date(monthCursor.getFullYear(), monthCursor.getMonth() + 1, 1);
      renderCalendarAndPanels();
    });

    document.getElementById("jumpTodayBtn").addEventListener("click", () => {
      const { byDate, schedule } = getScheduleMap();
      const todayIso = new Date().toISOString().slice(0, 10);
      jumpToDate(byDate[todayIso] ? todayIso : schedule[0]?.date || todayIso);
    });

    document.querySelectorAll(".tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".tab").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById(btn.dataset.view)?.classList.add("active");
      });
    });

    window.APP_PROFILE.initProfileControls({ onProfileChange: refreshAll });
    window.APP_VIEWS.buildTests({ tests: data.tests || [] });
    window.APP_VIEWS.buildResources({ resources: data.resources || {} });
    refreshAll();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
