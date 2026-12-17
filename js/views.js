(function () {
  let trackerFilter = "all";

  function buildPhases({ schedule, onJumpToDate }) {
    const map = new Map();
    schedule.forEach((x) => {
      if (x.isHoliday) return;
      if (!map.has(x.week)) {
        map.set(x.week, { title: x.title, phase: x.phase, items: [] });
      }
      map.get(x.week).items.push(x);
    });

    const escape = window.APP_DETAIL.escapeHtml;
    const dateLabel = window.APP_DETAIL.dateLabel;
    const grid = document.getElementById("phaseGrid");

    grid.innerHTML = [...map.entries()]
      .map(([w, v]) => {
        const firstDate = v.items[0].date;
        const lastDate = v.items[v.items.length - 1].date;
        const avgPct = Math.round(
          v.items.reduce((acc, it) => acc + window.APP_STORAGE.getDayMetrics(it.date, it).pct, 0) / v.items.length
        );
        return `
          <div class="phase-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <p style="margin:0;">WEEK ${w} · ${escape(v.phase.toUpperCase())}</p>
              <span class="status-badge ${avgPct === 100 ? "done" : avgPct > 0 ? "partial" : ""}">${avgPct}%</span>
            </div>
            <h3 style="margin-top:6px;">${escape(v.title)}</h3>
            <p>${dateLabel(firstDate)} – ${dateLabel(lastDate)}</p>
            <ul>${v.items.map((it) => `<li>${escape(it.topic)}</li>`).join("")}</ul>
            <button type="button" class="action" data-jump-date="${firstDate}">Open week ↗</button>
          </div>
        `;
      })
      .join("");

    grid.querySelectorAll("[data-jump-date]").forEach((btn) => {
      btn.addEventListener("click", () => onJumpToDate(btn.dataset.jumpDate));
    });
  }

  function buildTests({ tests }) {
    const escape = window.APP_DETAIL.escapeHtml;
    const dateLabel = window.APP_DETAIL.dateLabel;
    document.getElementById("testList").innerHTML = (tests || [])
      .map(
        (t) => `
        <div class="phase-card" style="margin:10px 0">
          <p>WEEK ${t.week} · MONDAY ASSESSMENT ${dateLabel(t.test_date)}</p>
          <h3>${escape(t.title)}</h3>
          <ul>${t.sections.map((s) => `<li>${escape(s)}</li>`).join("")}</ul>
          <p><b>Pass / progression:</b> ${escape(t.pass)}</p>
          <p style="margin-bottom:0;"><b>Revision:</b> ${escape(t.review)}</p>
        </div>
      `
      )
      .join("");
  }

  function buildTracker({ schedule, onJumpToDate, onChange }) {
    const listEl = document.getElementById("trackerList");
    const summaryEl = document.getElementById("trackerSummary");
    const searchEl = document.getElementById("searchDays");
    const escape = window.APP_DETAIL.escapeHtml;
    const stats = window.APP_STORAGE.computeOverallStats();

    summaryEl.innerHTML = `
      <b>Overview:</b> ${stats.completedDays} days completed · ${stats.partialDays} in progress ·
      ${stats.skippedDays} skipped (holidays/events) · ${stats.remainingDays} remaining ·
      <strong>${stats.solvedQuestions}/${stats.totalQuestions}</strong> LeetCode solved
    `;

    function draw() {
      const q = (searchEl?.value || "").toLowerCase();
      const filtered = schedule.filter((x) => {
        const m = window.APP_STORAGE.getDayMetrics(x.date, x);
        if (trackerFilter !== "all" && m.status !== trackerFilter) return false;
        const hay = `${x.date} ${x.title} ${x.topic} ${m.notes} ${m.skipReason}`.toLowerCase();
        return hay.includes(q);
      });

      if (!filtered.length) {
        listEl.innerHTML = `<p class="small">No study days match this filter.</p>`;
        return;
      }

      listEl.innerHTML = filtered
        .map((x) => {
          const m = window.APP_STORAGE.getDayMetrics(x.date, x);
          const badge =
            m.status === "done"
              ? `<span class="status-badge done">100%</span>`
              : m.status === "partial"
              ? `<span class="status-badge partial">${m.pct}%</span>`
              : m.status === "skipped"
              ? `<span class="status-badge skipped">${escape(m.skipType)}: ${escape(m.skipReason || "Off")}</span>`
              : `<span class="status-badge">Planned</span>`;
          const notePreview = m.notes
            ? `<div class="small" style="margin-top:3px;color:var(--ink);">“${escape(m.notes.slice(0, 120))}${m.notes.length > 120 ? "…" : ""}”</div>`
            : "";

          return `
            <div class="question" style="align-items:flex-start;">
              <label class="question-left" style="align-items:flex-start;cursor:pointer;flex:1;">
                <input type="checkbox" data-tracker-toggle="${x.date}" ${m.status === "done" ? "checked" : ""} style="margin-top:4px;">
                <div>
                  <div><b>${x.date}</b> · ${escape(x.topic)} ${badge}</div>
                  <div class="qmeta" style="white-space:normal;">${escape(x.title)}</div>
                  ${notePreview}
                </div>
              </label>
              <button type="button" class="action sm" data-jump-date="${x.date}">Open</button>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll("[data-jump-date]").forEach((btn) => {
        btn.addEventListener("click", () => onJumpToDate(btn.dataset.jumpDate));
      });

      listEl.querySelectorAll("[data-tracker-toggle]").forEach((cb) => {
        cb.addEventListener("change", (e) => {
          const d = e.target.dataset.trackerToggle;
          const item = schedule.find((s) => s.date === d);
          const nextChecklist = {};
          const nextQuestions = {};
          if (item) {
            (item.checklist || []).forEach((_, i) => (nextChecklist[i] = e.target.checked));
            (item.questions || []).forEach((qn) => {
              const name = typeof qn === "string" ? qn : qn.name;
              nextQuestions[name] = e.target.checked;
            });
          }
          window.APP_STORAGE.updateDayRecord(d, {
            done: e.target.checked,
            skipped: false,
            checklist: nextChecklist,
            questions: nextQuestions
          });
          onChange();
        });
      });
    }

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = "1";
      searchEl.addEventListener("input", draw);
    }

    document.querySelectorAll("[data-tracker-filter]").forEach((pill) => {
      pill.classList.toggle("active", pill.dataset.trackerFilter === trackerFilter);
      if (!pill.dataset.bound) {
        pill.dataset.bound = "1";
        pill.addEventListener("click", () => {
          trackerFilter = pill.dataset.trackerFilter;
          document.querySelectorAll("[data-tracker-filter]").forEach((p) => {
            p.classList.toggle("active", p.dataset.trackerFilter === trackerFilter);
          });
          draw();
        });
      }
    });

    draw();
  }

  function buildResources({ resources }) {
    const escape = window.APP_DETAIL.escapeHtml;
    const linksEl = document.getElementById("globalResourceList");
    const templatesEl = document.getElementById("javaTemplatesList");

    if (linksEl) {
      linksEl.innerHTML = (resources?.links || [])
        .map(
          (r) =>
            `<a href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">${escape(r.label)} ↗</a>`
        )
        .join("");
    }

    if (templatesEl) {
      templatesEl.innerHTML = (resources?.templates || [])
        .map(
          (t) => `
          <h3>${escape(t.title)}</h3>
          <pre><code>${escape(t.code)}</code></pre>
        `
        )
        .join("");
    }
  }

  window.APP_VIEWS = {
    buildPhases,
    buildTests,
    buildTracker,
    buildResources
  };
})();

