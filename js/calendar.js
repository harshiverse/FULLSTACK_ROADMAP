(function () {
  const MONTHS = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  function renderCalendar({ monthCursor, selectedDate, byDate, onSelectDate }) {
    const y = monthCursor.getFullYear();
    const m = monthCursor.getMonth();
    document.getElementById("monthTitle").textContent = `${MONTHS[m]} ${y}`;

    const grid = document.getElementById("monthGrid");
    grid.innerHTML = "";

    DAYS.forEach((d) => {
      const el = document.createElement("div");
      el.className = "dow";
      el.textContent = d;
      grid.appendChild(el);
    });

    const firstDay = new Date(y, m, 1).getDay();
    const lastDate = new Date(y, m + 1, 0).getDate();
    const nowLocal = new Date();
    const todayIso = `${nowLocal.getFullYear()}-${String(nowLocal.getMonth() + 1).padStart(2, "0")}-${String(nowLocal.getDate()).padStart(2, "0")}`;

    for (let i = 0; i < firstDay; i++) {
      const blank = document.createElement("div");
      blank.className = "day muted";
      grid.appendChild(blank);
    }

    for (let n = 1; n <= lastDate; n++) {
      const key = `${y}-${String(m + 1).padStart(2, "0")}-${String(n).padStart(2, "0")}`;
      const item = byDate[key];
      const metrics = item ? window.APP_STORAGE.getDayMetrics(key, item) : null;

      const btn = document.createElement("button");
      btn.type = "button";

      let cls = "day " + (item ? "study" : "rest");
      if (selectedDate === key) cls += " selected";
      if (todayIso === key) cls += " today";
      if (metrics) {
        if (metrics.status === "done") cls += " done";
        else if (metrics.status === "partial") cls += " partial";
        else if (metrics.status === "skipped") cls += " skipped";
      }
      btn.className = cls;

      if (metrics && metrics.status === "partial") {
        btn.setAttribute("data-pct", `${metrics.pct}%`);
      }

      if (metrics && metrics.isSkipped && metrics.skipReason) {
        btn.title = `${metrics.skipType}: ${metrics.skipReason}`;
      } else if (item) {
        btn.title = `${item.title} — ${item.topic}`;
      }

      let labelHtml = "";
      if (item) {
        const escape = window.APP_DETAIL.escapeHtml;
        if (item.isHoliday) {
          const official = window.APP_DATA?.officialHolidays?.[key];
          const customLabel = (metrics.skipReason || "").trim() || item.title.replace(/\s*·\s*Holiday$/i, "");
          labelHtml = `<span class="tag">${escape(official?.name || customLabel || "Holiday")}</span>`;
        } else if (metrics.isSkipped) {
          const reasonLabel = (metrics.skipReason || "").trim() || metrics.skipType;
          labelHtml = `<span class="tag">${escape(reasonLabel)}</span>`;
        } else {
          const isFS = item.phase === "Full Stack";
          const suffix = item.isWorkingSaturday
            ? " · Sat"
            : item.isWorkingSunday
            ? " · Sun"
            : item.isCustom
            ? " · Custom"
            : "";
          const label = item.phase === "DSA" ? "DSA" : item.phase === "Full Stack" ? "Full stack" : item.phase;
          labelHtml = `<span class="tag${isFS ? " fullstack" : ""}">${escape(label)}${suffix}</span>`;
        }
      }

      btn.innerHTML = `<span class="num">${n}</span>${labelHtml}`;
      btn.addEventListener("click", () => onSelectDate(key));
      grid.appendChild(btn);
    }
  }

  window.APP_CALENDAR = { renderCalendar };
})();

