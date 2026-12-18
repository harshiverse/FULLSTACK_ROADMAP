(function () {
  let trackerFilter = "all";
  let trackerDrawFn = null;
  let certFilter = "all";
  let certPillsBound = false;
  let resetBtnBound = false;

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
      .map((t) => {
        const dow = new Date(t.test_date + "T12:00:00Z").getUTCDay();
        const dayNames = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
        const kindLabel =
          t.week === 27
            ? "FINAL CAPSTONE EVALUATION"
            : dow === 1
            ? "MONDAY ASSESSMENT"
            : `${dayNames[dow]} ASSESSMENT (HOLIDAY-SHIFTED)`;
        return `
        <div class="phase-card" style="margin:10px 0">
          <p>WEEK ${t.week} · ${kindLabel} · ${dateLabel(t.test_date)}</p>
          <h3>${escape(t.title)}</h3>
          <ul>${t.sections.map((s) => `<li>${escape(s)}</li>`).join("")}</ul>
          <p><b>Pass / progression:</b> ${escape(t.pass)}</p>
          <p style="margin-bottom:0;"><b>Revision:</b> ${escape(t.review)}</p>
        </div>
      `;
      })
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

    trackerDrawFn = draw;

    if (searchEl && !searchEl.dataset.bound) {
      searchEl.dataset.bound = "1";
      searchEl.addEventListener("input", () => trackerDrawFn?.());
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
          trackerDrawFn?.();
        });
      }
    });

    draw();
  }

  function buildRankingChartsHtml(score, escape) {
    const chartDefs = [
      { key: "projects", short: "Projects", label: "Practical Projects", pts: score.breakdown.projects.pts, max: 300, color: "#5748aa" },
      { key: "assessments", short: "Exams", label: "Technical Assessments", pts: score.breakdown.assessments.pts, max: 250, color: "#7c3aed" },
      { key: "certificates", short: "Certs", label: "Verified Certificates", pts: score.breakdown.certificates.pts, max: 200, color: "#059669" },
      { key: "dsa", short: "DSA", label: "DSA Challenges", pts: score.breakdown.dsa.pts, max: 150, color: "#d97706" },
      { key: "github", short: "GitHub", label: "GitHub & Consistency", pts: score.breakdown.github.pts, max: 100, color: "#0284c7" }
    ];

    const rOuter = 74;
    const cOuter = 2 * Math.PI * rOuter;
    let offset = 0;
    const pieSegments = chartDefs
      .map((d) => {
        const segLen = (d.max / 1000) * cOuter;
        const dash = `${segLen.toFixed(2)} ${(cOuter - segLen).toFixed(2)}`;
        const seg = `<circle cx="100" cy="100" r="${rOuter}" fill="none" stroke="${d.color}" stroke-width="24" stroke-dasharray="${dash}" stroke-dashoffset="${(-offset).toFixed(2)}" transform="rotate(-90 100 100)" />`;
        offset += segLen;
        return seg;
      })
      .join("");

    const rInner = 48;
    const cInner = 2 * Math.PI * rInner;
    const earnedFrac = Math.min(1, score.totalPts / 1000);
    const innerDash = `${(earnedFrac * cInner).toFixed(2)} ${cInner.toFixed(2)}`;
    const overallPct = ((score.totalPts / 1000) * 100).toFixed(1).replace(/\.0$/, "");

    const legendHtml = chartDefs
      .map(
        (d) => `
      <div class="rank-legend-item">
        <span class="rank-legend-left">
          <span class="rank-legend-dot" style="background:${d.color};"></span>
          <span>${escape(d.label)} (${Math.round((d.max / 1000) * 100)}%)</span>
        </span>
        <span class="rank-legend-val">${d.pts} / ${d.max}</span>
      </div>`
      )
      .join("");

    const barsHtml = chartDefs
      .map((d) => {
        const capHeightPct = Math.round((d.max / 300) * 100);
        const fillHeightWithinCap = d.max > 0 ? Math.min(100, Math.round((d.pts / d.max) * 100)) : 0;
        const fillPx = Math.max(d.pts > 0 ? 5 : 0, Math.round((d.pts / 300) * 150));
        return `
        <div class="rank-bar-col">
          <span class="rank-bar-val">${d.pts}/${d.max}</span>
          <div class="rank-bar-track" title="${escape(d.label)}: ${d.pts} earned out of ${d.max} max (${fillHeightWithinCap}%)">
            <div class="rank-bar-cap" style="height:${capHeightPct}%;background:${d.color}22;">
              <div class="rank-bar-fill" style="height:${fillPx}px;background:${d.color};"></div>
            </div>
          </div>
          <span class="rank-bar-label">${escape(d.short)}</span>
        </div>`;
      })
      .join("");

    return `
      <section class="panel">
        <div class="rank-section-head">
          <h3>Score Analytics &amp; Weight Distribution</h3>
          <p class="rank-section-desc">Visual overview of the 1,000-point allocation (pie chart) and your earned points vs. category cap (bar graph).</p>
        </div>
        <div class="rank-charts-grid">
          <div class="rank-chart-card">
            <h4 class="rank-chart-title">Score Weight Pie &amp; Earned Ring</h4>
            <p class="rank-chart-sub">Outer ring shows weight share; inner ring fills to your live total (${score.totalPts}/1,000).</p>
            <div class="rank-pie-wrap">
              <svg viewBox="0 0 200 200" width="186" height="186" role="img" aria-label="Score weight pie chart">
                ${pieSegments}
                <circle cx="100" cy="100" r="${rInner}" fill="none" stroke="#e5e1f7" stroke-width="10" />
                <circle cx="100" cy="100" r="${rInner}" fill="none" stroke="#5748aa" stroke-width="10" stroke-linecap="round" stroke-dasharray="${innerDash}" transform="rotate(-90 100 100)" />
                <text x="100" y="96" text-anchor="middle" font-size="22" font-weight="800" fill="#1f1e35">${score.totalPts}</text>
                <text x="100" y="115" text-anchor="middle" font-size="11" font-weight="700" fill="#4b4b68">/ 1,000 (${overallPct}%)</text>
              </svg>
              <div class="rank-pie-legend">${legendHtml}</div>
            </div>
          </div>

          <div class="rank-chart-card">
            <h4 class="rank-chart-title">Earned vs. Target Cap Bar Graph</h4>
            <p class="rank-chart-sub">Tinted column height shows max possible points; solid bar shows points earned so far.</p>
            <div class="rank-bar-chart" role="img" aria-label="Category score bar graph">
              <div class="rank-bar-yaxis">
                <span>300</span>
                <span>200</span>
                <span>100</span>
                <span>0</span>
              </div>
              ${barsHtml}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function buildRankingSystem({ resources, onChange }) {
    const el = document.getElementById("rankingDashboardPanel");
    if (!el) return;
    const escape = window.APP_DETAIL.escapeHtml;
    const rs = resources?.rankingSystem || {};
    const score = window.APP_STORAGE.computeRankingScore();
    const tests = window.APP_DATA?.tests || [];
    const rState = score.rankState;
    const overallPct = Math.round((score.totalPts / 1000) * 100);

    const ladderHtml = (rs.ranks || [])
      .map((tier) => {
        const isCurrent = tier.name === score.rank.name;
        const gateText = tier.gate === "None" ? "Gate: None (points only)" : `Gate: ${tier.gate}`;
        return `
          <div class="rank-tier ${isCurrent ? "current" : ""}">
            <div class="rank-tier-head">
              <strong class="rank-tier-name">${escape(tier.name)}</strong>
              <span class="rank-tier-range">${tier.min}–${tier.max} pts</span>
            </div>
            <p class="rank-tier-summary">${escape(tier.summary)}</p>
            <p class="rank-tier-gate ${tier.gate === "None" ? "none" : ""}">${escape(gateText)}</p>
          </div>
        `;
      })
      .join("");

    const catMap = [
      { id: "projects", data: score.breakdown.projects, detail: `${score.breakdown.projects.submittedBuilds} builds · ${score.breakdown.projects.substantialCount} projects · ${score.breakdown.projects.deploymentsCount} deploys` },
      { id: "assessments", data: score.breakdown.assessments, detail: `${score.breakdown.assessments.passedTestsCount} weekly exams · ${score.breakdown.assessments.mockCount} mocks` },
      { id: "certificates", data: score.breakdown.certificates, detail: `${score.breakdown.certificates.priorityEarnedCount}/13 core · ${score.breakdown.certificates.earnedCertCount} total earned` },
      { id: "dsa", data: score.breakdown.dsa, detail: `${score.breakdown.dsa.solvedQuestions} DSA challenges @ 1 pt each` },
      { id: "github", data: score.breakdown.github, detail: `${score.breakdown.github.docsCount} docs · ${score.breakdown.github.maxStreak}-day best streak` }
    ];

    const breakdownHtml = (rs.categories || [])
      .map((cat) => {
        const entry = catMap.find((x) => x.id === cat.id);
        const pts = entry ? entry.data.pts : 0;
        const pct = Math.min(100, Math.round((pts / cat.max) * 100));
        return `
          <div class="rank-cat-card">
            <div class="rank-cat-top">
              <strong class="rank-cat-title">${escape(cat.label)}</strong>
              <span class="rank-cat-score">${pts} / ${cat.max}</span>
            </div>
            <div class="rank-cat-bar"><i style="width:${pct}%"></i></div>
            <p class="rank-cat-detail">${escape(entry ? entry.detail : cat.desc)}</p>
          </div>
        `;
      })
      .join("");

    const dsaTests = tests.filter((t) => t.week <= 10);
    const fsTests = tests.filter((t) => t.week > 10);
    const renderExamGrid = (list) =>
      list
        .map((t) => {
          const passed = Boolean(rState.passedAssessments?.[t.week]);
          return `
            <label class="rank-exam-pill ${passed ? "passed" : ""}" title="${escape(t.title)}">
              <input type="checkbox" data-rank-test="${t.week}" ${passed ? "checked" : ""}>
              <span>W${t.week} · +20</span>
            </label>
          `;
        })
        .join("");

    const dsaPassed = dsaTests.filter((t) => rState.passedAssessments?.[t.week]).length;
    const fsPassed = fsTests.filter((t) => rState.passedAssessments?.[t.week]).length;
    const chartsHtml = buildRankingChartsHtml(score, escape);

    el.innerHTML = `
      <div class="rank-hero">
        <div>
          <span class="rank-hero-eyebrow">Official 27-Week Ranking System · Max 1,000 Points</span>
          <h2>Current Rank: ${escape(score.rank.name)}</h2>
          <p class="rank-hero-copy">${escape(score.rank.summary)}${score.nextRank ? ` Next rank: <strong>${escape(score.nextRank.name)}</strong> (${score.nextRank.min}+ pts).` : " Highest developer tier unlocked!"}</p>
          <div class="rank-hero-progress"><i style="width:${overallPct}%"></i></div>
        </div>
        <div class="rank-score-box">
          <div class="rank-score-label">Total Score</div>
          <div class="rank-score-num">${score.totalPts} <span style="font-size:14px;color:#4b4b68;font-weight:700;">/ 1,000</span></div>
        </div>
      </div>

      ${
        score.blockedReason
          ? `<div class="warning-banner" style="margin:0;"><strong>Rank Gate Notice:</strong> ${escape(score.blockedReason)}</div>`
          : ""
      }

      ${chartsHtml}

      <section class="panel">
        <div class="rank-section-head">
          <h3>Developer Rank Ladder</h3>
          <p class="rank-section-desc">Progress from Bronze to Diamond by combining points with real engineering gates — certificates alone cannot unlock Gold, Platinum, or Diamond.</p>
        </div>
        <div class="rank-ladder">${ladderHtml}</div>
      </section>

      <section class="panel">
        <div class="rank-section-head">
          <h3>Points Breakdown by Category</h3>
          <p class="rank-section-desc">Your 1,000-point score is weighted toward working projects, passed assessments, and verifiable credentials.</p>
        </div>
        <div class="rank-breakdown-grid">${breakdownHtml}</div>
      </section>

      <section class="panel">
        <div class="rank-section-head">
          <h3>Rank Gates &amp; Verified Milestones</h3>
          <p class="rank-section-desc">Check rank gates only after completing the real milestone, and log substantial builds, deployments, mock interviews, and documentation.</p>
        </div>

        <div class="rank-gates-grid">
          <label class="rank-gate-card ${rState.goldProjectDone ? "met" : ""}" style="cursor:pointer;">
            <span class="rank-gate-title">
              <input type="checkbox" id="gateGoldCheck" ${rState.goldProjectDone ? "checked" : ""}>
              Gold Gate · Full-Stack Project Built
            </span>
            <span class="rank-gate-desc">Required to unlock <strong>Gold Developer (400+ pts)</strong>. Counts as working full-stack proof.</span>
          </label>

          <label class="rank-gate-card ${rState.platinumDeployDone ? "met" : ""}" style="cursor:pointer;">
            <span class="rank-gate-title">
              <input type="checkbox" id="gatePlatinumCheck" ${rState.platinumDeployDone ? "checked" : ""}>
              Platinum Gate · Deployed &amp; Tested App
            </span>
            <span class="rank-gate-desc">Required to unlock <strong>Platinum Developer (600+ pts)</strong>. Requires live HTTPS deployment + tests.</span>
          </label>

          <label class="rank-gate-card ${rState.diamondDefenceDone ? "met" : ""}" style="cursor:pointer;">
            <span class="rank-gate-title">
              <input type="checkbox" id="gateDiamondCheck" ${rState.diamondDefenceDone ? "checked" : ""}>
              Diamond Gate · Capstone Defence &amp; Mock
            </span>
            <span class="rank-gate-desc">Required to unlock <strong>Diamond Developer (800+ pts)</strong>. Earned via capstone architecture defence.</span>
          </label>
        </div>

        <div class="rank-inputs-grid">
          <label class="rank-num-card">
            <span class="rank-num-meta">
              <strong>Substantial Projects</strong>
              <span>+40 pts each (max 160)</span>
            </span>
            <input type="number" id="rankProjectsInput" min="0" max="10" value="${Number(rState.substantialProjects || 0)}">
          </label>

          <label class="rank-num-card">
            <span class="rank-num-meta">
              <strong>Verified Deployments</strong>
              <span>+20 pts each (max 80)</span>
            </span>
            <input type="number" id="rankDeploysInput" min="0" max="10" value="${Number(rState.verifiedDeployments || 0)}">
          </label>

          <label class="rank-num-card">
            <span class="rank-num-meta">
              <strong>Mock Interviews</strong>
              <span>+10 pts each (max 50)</span>
            </span>
            <input type="number" id="rankMocksInput" min="0" max="10" value="${Number(rState.mockInterviews || 0)}">
          </label>

          <label class="rank-num-card">
            <span class="rank-num-meta">
              <strong>Technical Docs</strong>
              <span>+5 pts each (max 30)</span>
            </span>
            <input type="number" id="rankDocsInput" min="0" max="20" value="${Number(rState.techDocsCount || 0)}">
          </label>
        </div>
      </section>

      <div class="rank-bottom-grid">
        <section class="panel">
          <div class="rank-section-head">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <h3 style="margin:0;">Weekly Assessments (${score.breakdown.assessments.passedTestsCount}/${tests.length})</h3>
              <span class="status-badge done">${score.breakdown.assessments.passedTestsCount * 20} / 200 exam pts</span>
            </div>
            <p class="rank-section-desc">Mark each weekly 70-mark technical assessment only after passing it honestly (+20 pts each).</p>
          </div>

          <div class="rank-phase-block">
            <div class="rank-phase-head">
              <span>DSA Phase (Weeks 1–10)</span>
              <span class="tag">${dsaPassed} / ${dsaTests.length} passed</span>
            </div>
            <div class="rank-exam-grid">${renderExamGrid(dsaTests)}</div>
          </div>

          <div class="rank-phase-block">
            <div class="rank-phase-head">
              <span>Full-Stack Phase (Weeks 11–27)</span>
              <span class="tag">${fsPassed} / ${fsTests.length} passed</span>
            </div>
            <div class="rank-exam-grid">${renderExamGrid(fsTests)}</div>
          </div>
        </section>

        <section class="panel">
          <div class="rank-section-head">
            <h3>1,000-Point Scoring Rubric</h3>
            <p class="rank-section-desc">Points awarded for each verified technical achievement.</p>
          </div>

          <div class="rank-rubric-grid" style="margin-bottom:0;">
            ${(rs.pointRules || [])
              .map((r) => {
                const unit = String(r.points) === "1" ? "pt" : "pts";
                return `
              <div class="rank-rubric-item">
                <span>${escape(r.achievement)}</span>
                <span class="rank-rubric-pts">${escape(r.points)} ${unit}</span>
              </div>`;
              })
              .join("")}
          </div>
        </section>
      </div>

      <section class="panel">
        <div class="rank-section-head">
          <h3>Strict Credibility &amp; Anti-Gaming Rules</h3>
          <p class="rank-section-desc">Mandatory verification policies ensuring every point reflects real engineering output.</p>
        </div>

        <div class="rank-rules-grid">
          ${(rs.antiGamingRules || [])
            .map(
              (rule, idx) => `
            <div class="rank-rule-card">
              <span class="rank-rule-num">${idx + 1}</span>
              <span class="rank-rule-text">${escape(rule)}</span>
            </div>`
            )
            .join("")}
        </div>
      </section>
    `;

    el.querySelector("#gateGoldCheck")?.addEventListener("change", (e) => {
      window.APP_STORAGE.updateRankingState({ goldProjectDone: e.target.checked });
      if (onChange) onChange();
    });
    el.querySelector("#gatePlatinumCheck")?.addEventListener("change", (e) => {
      window.APP_STORAGE.updateRankingState({ platinumDeployDone: e.target.checked });
      if (onChange) onChange();
    });
    el.querySelector("#gateDiamondCheck")?.addEventListener("change", (e) => {
      window.APP_STORAGE.updateRankingState({ diamondDefenceDone: e.target.checked });
      if (onChange) onChange();
    });

    const numBindings = [
      ["#rankProjectsInput", "substantialProjects"],
      ["#rankDeploysInput", "verifiedDeployments"],
      ["#rankMocksInput", "mockInterviews"],
      ["#rankDocsInput", "techDocsCount"]
    ];
    numBindings.forEach(([sel, key]) => {
      el.querySelector(sel)?.addEventListener("change", (e) => {
        const val = Math.max(0, Math.min(50, Number(e.target.value) || 0));
        window.APP_STORAGE.updateRankingState({ [key]: val });
        if (onChange) onChange();
      });
    });

    el.querySelectorAll("[data-rank-test]").forEach((cb) => {
      cb.addEventListener("change", () => {
        window.APP_STORAGE.updateRankingState({
          passedAssessments: { [cb.dataset.rankTest]: cb.checked }
        });
        if (onChange) onChange();
      });
    });
  }

  function buildCertWarnings({ resources }) {
    const el = document.getElementById("certWarningsPanel");
    if (!el) return;
    const escape = window.APP_DETAIL.escapeHtml;
    const warn = resources?.certWarnings || {};

    el.innerHTML = `
      <h2 style="margin-bottom:8px;">Certificates That Are Not Free &amp; Practical-Only Technologies</h2>
      <p class="small" style="margin:0 0 12px;">Do not pay for certificates advertised as free training. Where no genuinely free, respected vendor certificate exists, build working proof instead.</p>

      ${warn.postmanNotice ? `<div class="warning-banner">${escape(warn.postmanNotice)}</div>` : ""}
      ${warn.githubStudentPackNote ? `<div class="info-banner">${escape(warn.githubStudentPackNote)}</div>` : ""}

      <div class="accordion-stack">
        <details class="day-accordion" open>
          <summary>Paid-Exam Traps: What Is Free vs What Costs Money (${(warn.paidTraps || []).length})</summary>
          <div class="day-accordion-body">
            <table>
              <tr><th>Credential</th><th>What Is Free</th><th>What Generally Costs Money</th></tr>
              ${(warn.paidTraps || [])
                .map((p) => `<tr><td><strong>${escape(p.credential)}</strong></td><td>${escape(p.freePart)}</td><td>${escape(p.paidPart)}</td></tr>`)
                .join("")}
            </table>
          </div>
        </details>

        <details class="day-accordion">
          <summary>Technologies Without a Free Vendor Certificate — Practical Proof Paths (${(warn.practicalOnlyTechs || []).length})</summary>
          <div class="day-accordion-body">
            <table>
              <tr><th>Technology</th><th>Recommended Evidence / Official Docs</th></tr>
              ${(warn.practicalOnlyTechs || [])
                .map((t) => `<tr><td><strong>${escape(t.tech)}</strong></td><td>${escape(t.guidance)} <a href="${escape(t.url)}" target="_blank" rel="noopener noreferrer">Official Guide ↗</a></td></tr>`)
                .join("")}
            </table>
          </div>
        </details>
      </div>
    `;
  }

  function buildCertifications({ resources, onChange }) {
    const escape = window.APP_DETAIL.escapeHtml;
    const gridEl = document.getElementById("certificationsGrid");
    const badgeEl = document.getElementById("certProgressBadge");
    const ptsBadgeEl = document.getElementById("certPointsBadge");
    const guidesEl = document.getElementById("certRoadmapGuides");
    const pillsWrap = document.getElementById("certFilterPills");
    const resetBtn = document.getElementById("resetCertTrackerBtn");
    const certs = resources?.certifications || [];
    const rs = resources?.rankingSystem || {};
    if (!gridEl) return;

    const certMap = window.APP_STORAGE.getCertifications();
    const priorityCerts = certs.filter((c) => c.priority13);
    const earnedCount = certs.filter((c) => certMap[c.id]?.earned).length;
    const priorityEarnedCount = priorityCerts.filter((c) => certMap[c.id]?.earned).length;
    const rawPts = certs.reduce((sum, c) => sum + (certMap[c.id]?.earned ? Number(c.points || 0) : 0), 0);
    const cappedPts = Math.min(200, rawPts);

    if (badgeEl) {
      badgeEl.textContent = `${priorityEarnedCount} / ${priorityCerts.length} Core · ${earnedCount} / ${certs.length} All`;
      badgeEl.className = `status-badge ${earnedCount > 0 ? "done" : ""}`;
    }
    if (ptsBadgeEl) {
      ptsBadgeEl.textContent = `${rawPts} earned pts (${cappedPts}/200 rank cap)`;
      ptsBadgeEl.className = `status-badge ${rawPts > 0 ? "partial" : ""}`;
    }

    if (guidesEl) {
      guidesEl.innerHTML = `
        <div class="accordion-stack" style="margin-bottom:14px;">
          <details class="day-accordion">
            <summary>Recommended Starting Order (Earn 8–12 Strong Credentials First)</summary>
            <div class="day-accordion-body">
              <ul style="margin:0;padding-left:18px;">
                ${(rs.recommendedOrder || []).map((line) => `<li>${escape(line)}</li>`).join("")}
              </ul>
            </div>
          </details>
          <details class="day-accordion">
            <summary>Target Credentials Mapped by Roadmap Section (Weeks 1–27)</summary>
            <div class="day-accordion-body">
              <table>
                <tr><th>Roadmap Section</th><th>Target Credentials / Evidence</th></tr>
                ${(rs.sectionPlan || []).map((s) => `<tr><td><strong>${escape(s.section)}</strong></td><td>${escape(s.target)}</td></tr>`).join("")}
              </table>
            </div>
          </details>
        </div>
      `;
    }

    function renderGrid() {
      const latestMap = window.APP_STORAGE.getCertifications();
      const filtered =
        certFilter === "priority13"
          ? certs.filter((c) => c.priority13)
          : certFilter === "all"
          ? certs
          : certs.filter((c) => c.category === certFilter);

      if (!filtered.length) {
        gridEl.innerHTML = `<p class="small" style="margin:0;">No certifications match the selected category.</p>`;
        return;
      }

      gridEl.innerHTML = filtered
        .map((c) => {
          const rec = latestMap[c.id] || {};
          const earned = Boolean(rec.earned);
          const proofUrl = rec.proofUrl || "";
          const certScore = rec.score || "";
          const weeksLabel = c.weeks?.length ? `Weeks ${c.weeks.join(", ")}` : "";
          const safeHref = /^https?:\/\//i.test(proofUrl) ? proofUrl : "";

          return `
            <article class="cert-card ${earned ? "earned" : ""}" data-cert-card="${escape(c.id)}">
              <div class="cert-card-top">
                <div class="cert-provider-row">
                  <span>${escape(c.provider)}</span>
                  <span class="cert-points-pill">+${Number(c.points || 0)} pts</span>
                  <span class="cert-free-pill">${escape(c.cost || "Free")}</span>
                  ${c.startOrder ? `<span class="tag">Start #${c.startOrder}</span>` : ""}
                  ${weeksLabel ? `<span class="tag">${escape(weeksLabel)}</span>` : ""}
                </div>
                <label class="small" style="display:flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;color:${earned ? "#047857" : "var(--ink)"};white-space:nowrap;">
                  <input type="checkbox" data-cert-toggle="${escape(c.id)}" ${earned ? "checked" : ""}>
                  ${earned ? "Earned ✓" : "Mark Earned"}
                </label>
              </div>
              <h3 class="cert-title">${escape(c.title)}</h3>
              <p class="small" style="margin:0;">${escape(c.tierLabel || c.category)} · ${escape(c.proofType || "Free Certificate")}</p>
              <div class="cert-meta-row">
                <input type="text" data-cert-score="${escape(c.id)}" value="${escape(certScore)}" placeholder="Score / ID (e.g. 95%)">
                <input type="url" data-cert-proof="${escape(c.id)}" value="${escape(proofUrl)}" placeholder="Paste verification URL…">
                ${
                  safeHref
                    ? `<a class="action sm" href="${escape(safeHref)}" target="_blank" rel="noopener noreferrer">Verify ↗</a>`
                    : `<span class="small" style="padding:0 4px;">No link</span>`
                }
              </div>
              <div class="cert-footer">
                <span class="small" data-cert-status="${escape(c.id)}">${
                  rec.earnedAt
                    ? `Saved · Earned ${escape(rec.earnedAt.slice(0, 10))}`
                    : rec.updatedAt && (proofUrl || certScore)
                    ? `Saved ${new Date(rec.updatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
                    : "Enter Score / URL and click Save"
                }</span>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <button type="button" class="action sm" data-cert-save="${escape(c.id)}">Save</button>
                  <a class="action sm primary" href="${escape(c.url)}" target="_blank" rel="noopener noreferrer">Claim / Start Free ↗</a>
                </div>
              </div>
            </article>
          `;
        })
        .join("");

      function saveCardFields(certId, triggerFullRefresh) {
        const card = gridEl.querySelector(`[data-cert-card="${certId}"]`);
        if (!card) return;
        const scoreVal = card.querySelector(`[data-cert-score="${certId}"]`)?.value.trim() || "";
        const proofVal = card.querySelector(`[data-cert-proof="${certId}"]`)?.value.trim() || "";
        const checkedVal = Boolean(card.querySelector(`[data-cert-toggle="${certId}"]`)?.checked);
        const updated = window.APP_STORAGE.updateCertification(certId, {
          earned: checkedVal,
          score: scoreVal,
          proofUrl: proofVal
        });
        const statusEl = card.querySelector(`[data-cert-status="${certId}"]`);
        const saveBtn = card.querySelector(`[data-cert-save="${certId}"]`);
        if (statusEl) {
          statusEl.textContent = updated.earnedAt
            ? `Saved ✓ · Earned ${updated.earnedAt.slice(0, 10)}`
            : `Saved ✓ · ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
        }
        if (saveBtn) {
          saveBtn.textContent = "Saved ✓";
          saveBtn.style.borderColor = "#6ee7b7";
          saveBtn.style.color = "#047857";
        }
        if (triggerFullRefresh) {
          if (onChange) onChange();
          else buildCertifications({ resources, onChange });
        }
      }

      gridEl.querySelectorAll("[data-cert-toggle]").forEach((cb) => {
        cb.addEventListener("change", () => {
          saveCardFields(cb.dataset.certToggle, true);
        });
      });

      gridEl.querySelectorAll("[data-cert-proof], [data-cert-score]").forEach((input) => {
        const certId = input.dataset.certProof || input.dataset.certScore;
        input.addEventListener("input", () => {
          saveCardFields(certId, false);
        });
        input.addEventListener("change", () => {
          saveCardFields(certId, true);
        });
      });

      gridEl.querySelectorAll("[data-cert-save]").forEach((btn) => {
        btn.addEventListener("click", () => {
          saveCardFields(btn.dataset.certSave, true);
        });
      });
    }

    if (pillsWrap && !certPillsBound) {
      certPillsBound = true;
      pillsWrap.querySelectorAll("[data-cert-filter]").forEach((btn) => {
        btn.addEventListener("click", () => {
          certFilter = btn.dataset.certFilter || "all";
          pillsWrap.querySelectorAll("[data-cert-filter]").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          renderGrid();
        });
      });
    }

    if (resetBtn && !resetBtnBound) {
      resetBtnBound = true;
      resetBtn.addEventListener("click", () => {
        if (!window.confirm("Reset all marked certifications, scores, and verification links for this profile?")) return;
        window.APP_STORAGE.resetCertifications();
        if (onChange) onChange();
        else buildCertifications({ resources, onChange });
      });
    }

    renderGrid();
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
    buildResources,
    buildCertifications,
    buildRankingSystem,
    buildCertWarnings
  };
})();

