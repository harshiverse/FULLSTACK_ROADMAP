(function () {
  let editingCustomDate = null;
  let manualOverrideDate = null;

  function dateLabel(iso) {
    return new Date(iso + "T12:00:00").toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderManualForm({ date, existingItem, onChange }) {
    const el = document.getElementById("dayChecklistPanel");
    const isEditing = !!existingItem;
    const defaultChecklist = existingItem?.checklist?.length
      ? existingItem.checklist.join("\n")
      : [
          "10:00–11:30  Concept study & notes",
          "11:45–13:00  Hands-on Java / coding implementation",
          "14:00–15:45  Practice problems / feature build",
          "16:00–17:00  Catch-up & debugging",
          "17:00–17:30  Spaced revision & summary"
        ].join("\n");

    const existingQuestions = (existingItem?.questions || [])
      .map((q) => (typeof q === "string" ? q : q.name))
      .join(", ");

    const existingLink =
      existingItem?.blogs?.[0]?.url ||
      existingItem?.youtube?.[0]?.url ||
      existingItem?.pdfs?.[0]?.url ||
      "";

    const isFS = item.phase === "Full Stack";
    const subData = rec.submission || null;
    const isSubmitted = Boolean(
      subData && (subData.repoUrl || subData.liveUrl || (subData.files && subData.files.length) || subData.submittedAt)
    );
    const fsSubmissionCta = isFS
      ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
           <span class="status-badge ${isSubmitted ? "done" : "partial"}">
             ${isSubmitted ? "✓ Assignment Submitted" : "Assignment Upload Pending"}
           </span>
           <button type="button" class="action sm primary" id="scrollToUploadBtn">
             ${isSubmitted ? "View / Update Upload ↓" : "Upload Assignment ↓"}
           </button>
         </div>`
      : "";

    el.innerHTML = `
      <div class="detail-header">
        <div class="detail-date-row">
          <span class="detail-date">${dateLabel(date)}</span>
          <span class="status-badge">${isEditing ? "Edit Custom Day" : "Add Schedule"}</span>
        </div>
        <h2>${isEditing ? "Edit Manual Schedule" : "Add Study Schedule"}</h2>
        <p class="detail-topic">No blank days — create a study plan, checklist, or mark this date off.</p>
      </div>

      <div class="checklist-scroll">
        <form id="manualScheduleForm" class="manual-form">
          <div class="form-field">
            <label for="manualTitle">Schedule Title</label>
            <input type="text" id="manualTitle" required value="${escapeHtml(existingItem?.title || "")}" placeholder="e.g. Weekend Revision · Arrays & Binary Search">
          </div>

          <div class="form-field">
            <label for="manualTopic">Main Topic / Goal</label>
            <input type="text" id="manualTopic" required value="${escapeHtml(existingItem?.topic || "")}" placeholder="e.g. Solve 5 medium problems & review templates">
          </div>

          <div class="manual-form-row">
            <div class="form-field">
              <label for="manualPhase">Track</label>
              <select id="manualPhase">
                ${["DSA", "Full Stack", "Revision", "Project"].map(
                  (p) => `<option value="${p}" ${existingItem?.phase === p ? "selected" : ""}>${p}</option>`
                ).join("")}
              </select>
            </div>
            <div class="form-field">
              <label for="manualWeek">Week #</label>
              <input type="number" id="manualWeek" min="1" max="52" value="${existingItem?.week || 1}">
            </div>
          </div>

          <div class="form-field">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
              <label for="manualChecklist" style="margin:0;">Daily Checklist (one task per line)</label>
              <button type="button" class="action sm" id="prefillBlocksBtn">10:00–17:30 Blocks</button>
            </div>
            <textarea id="manualChecklist">${escapeHtml(defaultChecklist)}</textarea>
          </div>

          <div class="form-field">
            <label for="manualQuestions">LeetCode / Practice Problems (comma-separated, optional)</label>
            <input type="text" id="manualQuestions" value="${escapeHtml(existingQuestions)}" placeholder="e.g. Two Sum, Binary Search, Merge Intervals">
          </div>

          <div class="form-field">
            <label for="manualLink">Resource Link (YouTube / Doc / Blog URL, optional)</label>
            <input type="url" id="manualLink" value="${escapeHtml(existingLink)}" placeholder="https://...">
          </div>

          <div class="manual-form-actions">
            <div style="display:flex;gap:6px;flex-wrap:wrap;">
              ${
                isEditing
                  ? `<button type="button" class="action sm" id="cancelEditCustomBtn">Cancel</button>
                     <button type="button" class="action sm danger" id="deleteCustomBtn">Remove</button>`
                  : `<button type="button" class="action sm" id="quickHolidayBtn">Mark Holiday / Off</button>`
              }
            </div>
            <button type="submit" class="action primary sm">Save Schedule</button>
          </div>
        </form>
      </div>
    `;

    document.getElementById("prefillBlocksBtn")?.addEventListener("click", () => {
      document.getElementById("manualChecklist").value = [
        "10:00–11:30  Concept study & notes",
        "11:45–13:00  Hands-on Java / coding implementation",
        "14:00–15:45  Practice problems / feature build",
        "16:00–17:00  Catch-up & debugging",
        "17:00–17:30  Spaced revision & summary"
      ].join("\n");
    });

    document.getElementById("cancelEditCustomBtn")?.addEventListener("click", () => {
      editingCustomDate = null;
      onChange();
    });

    document.getElementById("deleteCustomBtn")?.addEventListener("click", () => {
      if (!window.confirm("Remove this custom schedule from " + date + "?")) return;
      editingCustomDate = null;
      window.APP_STORAGE.deleteCustomSchedule(date);
      onChange();
    });

    document.getElementById("quickHolidayBtn")?.addEventListener("click", () => {
      const reason = window.prompt("Holiday / Off-day reason (e.g. Sunday Rest, Family Event, Lohri):", "Holiday / Off");
      if (reason === null) return;
      const cleanReason = reason.trim() || "Holiday / Off";
      window.APP_STORAGE.saveCustomSchedule(date, {
        week: 1,
        phase: "Holiday",
        isHoliday: true,
        title: `${cleanReason} · Holiday`,
        topic: cleanReason,
        learn: `Marked as ${cleanReason}.`,
        checklist: [],
        questions: [],
        test: "Skipped / Off day",
        youtube: [],
        pdfs: [],
        blogs: []
      });
      window.APP_STORAGE.updateDayRecord(date, {
        done: false,
        skipped: true,
        skipType: "Holiday",
        skipReason: cleanReason
      });
      onChange();
    });

    document.getElementById("manualScheduleForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const title = document.getElementById("manualTitle").value.trim();
      const topic = document.getElementById("manualTopic").value.trim();
      const phase = document.getElementById("manualPhase").value;
      const week = Number(document.getElementById("manualWeek").value) || 1;
      const checklist = document
        .getElementById("manualChecklist")
        .value.split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      const questions = document
        .getElementById("manualQuestions")
        .value.split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const url = document.getElementById("manualLink").value.trim();

      const youtube = url && /youtube\.com|youtu\.be/i.test(url) ? [{ title: "Video Resource", url }] : [];
      const pdfs = url && /\.pdf($|\?)/i.test(url) ? [{ title: "PDF Resource", url }] : [];
      const blogs = url && !youtube.length && !pdfs.length ? [{ title: "Study Resource", url }] : [];

      window.APP_STORAGE.saveCustomSchedule(date, {
        week,
        phase,
        title,
        topic,
        learn: topic,
        checklist: checklist.length ? checklist : ["Complete planned study session"],
        questions,
        test: "Daily checkpoint: summarize key takeaways in Today's Notes.",
        youtube,
        pdfs,
        blogs
      });
      window.APP_STORAGE.updateDayRecord(date, { skipped: false });
      editingCustomDate = null;
      onChange();
    });
  }

  function nextSuggestedMakeupDate(iso) {
    const schedule = window.APP_STORAGE.getEffectiveSchedule();
    const byDate = Object.fromEntries(schedule.map((x) => [x.date, x]));
    const d = new Date(iso + "T12:00:00Z");
    for (let i = 1; i <= 14; i++) {
      d.setUTCDate(d.getUTCDate() + 1);
      const cand = d.toISOString().slice(0, 10);
      const dow = d.getUTCDay();
      if ((dow === 6 || dow === 0) && !byDate[cand]) return cand;
    }
    const next = new Date(iso + "T12:00:00Z");
    next.setUTCDate(next.getUTCDate() + 1);
    return next.toISOString().slice(0, 10);
  }

  function renderSundayPrepPanel({ date, prep, onChange }) {
    const el = document.getElementById("dayChecklistPanel");
    const isFS = item.phase === "Full Stack";
    const subData = rec.submission || null;
    const isSubmitted = Boolean(
      subData && (subData.repoUrl || subData.liveUrl || (subData.files && subData.files.length) || subData.submittedAt)
    );
    const fsSubmissionCta = isFS
      ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
           <span class="status-badge ${isSubmitted ? "done" : "partial"}">
             ${isSubmitted ? "✓ Assignment Submitted" : "Assignment Upload Pending"}
           </span>
           <button type="button" class="action sm primary" id="scrollToUploadBtn">
             ${isSubmitted ? "View / Update Upload ↓" : "Upload Assignment ↓"}
           </button>
         </div>`
      : "";

    el.innerHTML = `
      <div class="detail-header">
        <div class="detail-date-row">
          <span class="detail-date">${dateLabel(date)} · Week ${prep.week}</span>
          <span class="status-badge partial">Monday Exam Prep</span>
        </div>
        <h2>Sunday Revision &amp; Mock Prep</h2>
        <p class="detail-topic">Preparing for: ${escapeHtml(prep.examTitle)}</p>
        <div class="day-actions">
          <button type="button" class="action sm primary" id="adoptSundayPrepBtn">Start Sunday Prep Checklist</button>
          <button type="button" class="action sm" id="openSundayCustomFormBtn">Custom Form</button>
        </div>
      </div>

      <div class="checklist-scroll">
        <div class="checklist-section-title" style="margin-top:0;">Suggested Topics to Study (${prep.topics.length})</div>
        <ul style="padding-left:18px;margin:6px 0 12px;font-size:13px;">
          ${prep.topics.map((t) => `<li style="margin:4px 0;"><b>${escapeHtml(t.title)}</b> — ${escapeHtml(t.topic)}</li>`).join("")}
        </ul>

        <div class="checklist-section-title">Possible Sunday Prep Checklist (${prep.checklist.length})</div>
        ${prep.checklist
          .map(
            (c) => `
          <div class="checkline" style="cursor:default;">
            <span class="checkline-text">• ${escapeHtml(c)}</span>
          </div>`
          )
          .join("")}

        <div class="checklist-section-title">Mock Tests Available Below (${prep.mockTests.length})</div>
        <div class="callout" style="margin:6px 0 0;font-size:12px;">
          See the <strong>Sunday Mock Tests &amp; Revision Topics</strong> panel below for timed mock blueprints and direct practice links. Click <b>Start Sunday Prep Checklist</b> above to check off tasks interactively.
        </div>
      </div>
    `;

    document.getElementById("openSundayCustomFormBtn")?.addEventListener("click", () => {
      manualOverrideDate = date;
      renderManualForm({ date, existingItem: null, onChange });
    });

    document.getElementById("adoptSundayPrepBtn")?.addEventListener("click", () => {
      window.APP_STORAGE.saveCustomSchedule(date, {
        week: prep.week,
        phase: "Revision",
        isSundayPrep: true,
        title: `Sunday Exam Prep · Week ${prep.week}`,
        topic: `Revision & Mock Tests for ${prep.examTitle}`,
        learn: `Suggested Sunday exam preparation for Monday's assessment: ${prep.topics.map((t) => t.title).join(", ")}.`,
        checklist: prep.checklist,
        questions: prep.unsolvedQuestions.slice(0, 5),
        test: `Monday Exam Target: ${prep.examTitle}`,
        youtube: [
          { title: "Striver A2Z Revision Playlist", url: "https://www.youtube.com/@takeUforward" },
          { title: "NeetCode Pattern Walkthroughs", url: "https://www.youtube.com/@NeetCode" }
        ],
        pdfs: [
          { title: "NeetCode Roadmap", url: "https://neetcode.io/roadmap" },
          { title: "Dev.java Reference", url: "https://dev.java/learn/" }
        ],
        blogs: [
          { title: "LeetCode Weekly Contests", url: "https://leetcode.com/contest/" },
          { title: "Striver A2Z DSA Sheet", url: "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/" }
        ]
      });
      window.APP_STORAGE.updateDayRecord(date, { skipped: false });
      onChange();
    });
  }

  function renderChecklistPanel({ date, item, onChange, onJumpToDate }) {
    if (!item || (item.isCustom && editingCustomDate === date)) {
      if (!item) {
        const sundayPrep = window.APP_STORAGE.getSundayPrepData(date);
        if (sundayPrep && manualOverrideDate !== date) {
          renderSundayPrepPanel({ date, prep: sundayPrep, onChange });
          return;
        }
      }
      renderManualForm({ date, existingItem: item?.isCustom ? item : null, onChange });
      return;
    }
    manualOverrideDate = null;

    const el = document.getElementById("dayChecklistPanel");
    if (item.isHoliday) {
      const canUndo = window.APP_STORAGE.hasRescheduleBackup();
      const schedule = window.APP_STORAGE.getEffectiveSchedule();
      const nextMakeup = window.APP_STORAGE.findReclaimMakeupDay(schedule, date);

      const officialTargetMap = {
        "2027-01-14": "2027-01-16",
        "2027-01-15": "2027-01-23",
        "2027-01-26": "2027-01-30",
        "2027-03-10": "2027-03-13",
        "2027-03-23": "2027-03-27",
        "2027-03-26": "2027-03-28",
        "2027-04-14": "2027-04-17",
        "2027-04-15": "2027-04-18",
        "2027-04-19": "2027-04-24",
        "2027-05-17": "2027-05-22",
        "2027-05-20": "2027-05-23",
        "2027-06-16": "2027-06-19"
      };
      const shiftedTargetItem =
        schedule.find((x) => x.shiftedFrom === date && !x.isHoliday) ||
        (item.shiftedTo && schedule.find((x) => x.date === item.shiftedTo && !x.isHoliday)) ||
        (officialTargetMap[date] && schedule.find((x) => x.date === officialTargetMap[date] && !x.isHoliday));

      const shiftedBanner = shiftedTargetItem
        ? `
          <div class="callout" style="margin-top:0;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
            <div style="font-size:12.5px;">
              <strong>Schedule moved to:</strong> ${dateLabel(shiftedTargetItem.date)}<br>
              <span class="small">${escapeHtml(item.shiftedTitle || shiftedTargetItem.title)}</span>
            </div>
            <button type="button" class="action sm primary" id="jumpToShiftedDayBtn">
              Open Shifted Day (${shiftedTargetItem.date.slice(5)}) ↗
            </button>
          </div>`
        : "";

      const isFS = item.phase === "Full Stack";
    const subData = rec.submission || null;
    const isSubmitted = Boolean(
      subData && (subData.repoUrl || subData.liveUrl || (subData.files && subData.files.length) || subData.submittedAt)
    );
    const fsSubmissionCta = isFS
      ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
           <span class="status-badge ${isSubmitted ? "done" : "partial"}">
             ${isSubmitted ? "✓ Assignment Submitted" : "Assignment Upload Pending"}
           </span>
           <button type="button" class="action sm primary" id="scrollToUploadBtn">
             ${isSubmitted ? "View / Update Upload ↓" : "Upload Assignment ↓"}
           </button>
         </div>`
      : "";

    el.innerHTML = `
        <div class="detail-header">
          <div class="detail-date-row">
            <span class="detail-date">${dateLabel(date)}</span>
            <span class="status-badge skipped">Holiday</span>
          </div>
          <h2>${escapeHtml(item.title)}</h2>
          <p class="detail-topic">${escapeHtml(item.topic)}</p>
        </div>
        <div class="checklist-scroll">
          ${shiftedBanner}
          <div class="skip-box" style="margin-top:0;">
            <strong>${item.isCustom ? "Scheduled Holiday / Adjusted Day" : "Official Holiday — No classes scheduled"}</strong>
            <p style="margin:6px 0 0;">${escapeHtml(item.learn)}</p>
            <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
              ${
                nextMakeup
                  ? `<button type="button" class="action sm" id="reclaimHolidayBtn" title="Move ${nextMakeup.date} / shifted week back so this becomes a study day">Observe as Study Day (Free ${nextMakeup.date.slice(5)})</button>`
                  : ""
              }
              <button type="button" class="action sm" id="removeHolidayOnlyBtn">Remove Holiday &amp; Plan Day</button>
              ${canUndo ? `<button type="button" class="action sm" id="undoRescheduleBtn">↩ Undo Last Shift / Move</button>` : ""}
            </div>
          </div>
          <div class="callout">
            Not taking this holiday? Click <strong>Observe as Study Day</strong> to pull the shifted Working Saturday schedule back onto this date, or <strong>Remove Holiday &amp; Plan Day</strong> to add a custom study plan here.
          </div>
        </div>
      `;
      document.getElementById("jumpToShiftedDayBtn")?.addEventListener("click", () => {
        if (shiftedTargetItem && onJumpToDate) onJumpToDate(shiftedTargetItem.date);
      });
      document.getElementById("reclaimHolidayBtn")?.addEventListener("click", () => {
        const res = window.APP_STORAGE.reclaimHoliday(date);
        if (res.ok) onChange();
      });
      document.getElementById("removeHolidayOnlyBtn")?.addEventListener("click", () => {
        window.APP_STORAGE.removeHolidayOnly(date);
        onChange();
      });
      document.getElementById("undoRescheduleBtn")?.addEventListener("click", () => {
        const res = window.APP_STORAGE.undoLastReschedule();
        if (res.ok) onChange();
      });
      return;
    }

    const metrics = window.APP_STORAGE.getDayMetrics(date, item);
    const rec = metrics.record;

    let badgeText = "Planned";
    let badgeClass = "";
    if (metrics.status === "done") {
      badgeText = "Completed · 100%";
      badgeClass = "done";
    } else if (metrics.status === "partial") {
      badgeText = `In Progress · ${metrics.pct}%`;
      badgeClass = "partial";
    } else if (metrics.status === "skipped") {
      badgeText = `Skipped · ${metrics.skipType}`;
      badgeClass = "skipped";
    }

    const checklistItems = (item.checklist || []).map((text, idx) => {
      const checked = !!(rec.done || rec.checklist?.[idx]);
      return `
        <label class="checkline${checked ? " checked" : ""}">
          <input type="checkbox" data-check-idx="${idx}" ${checked ? "checked" : ""}>
          <span class="checkline-text">${escapeHtml(text)}</span>
        </label>
      `;
    }).join("");

    const qCountBadge = item.questions?.length
      ? `<div class="checklist-section-title">LeetCode Practice Sync (${metrics.solvedQuestions}/${metrics.totalQuestions})</div>
         <p class="small" style="margin:0 0 8px;">Check off individual LeetCode problems in the practice panel below, or mark the entire day complete above.</p>`
      : "";

    const suggestedDate = nextSuggestedMakeupDate(date);
    const skipEditor = metrics.isSkipped
      ? `
        <div class="skip-box">
          <strong>Day marked as skipped (${escapeHtml(metrics.skipType)})</strong>
          <div class="skip-controls">
            <select id="skipTypeSelect">
              ${["Holiday", "Event", "Function", "Personal"].map(
                (t) => `<option value="${t}" ${metrics.skipType === t ? "selected" : ""}>${t}</option>`
              ).join("")}
            </select>
            <input type="text" id="skipReasonInput" value="${escapeHtml(metrics.skipReason)}" placeholder="Reason (e.g. Diwali, Family function)">
          </div>

          <div class="reschedule-box">
            <div class="small" style="font-weight:750;color:var(--ink);margin-bottom:6px;">
              Move this day&apos;s plan or adjust Week ${item.week}:
            </div>
            <div class="skip-controls" style="margin-top:0;">
              <button type="button" class="action sm primary" id="shiftWeekBtn" title="Shift this day and remaining days of Week ${item.week} forward">
                Shift Week ${item.week} Forward ↗
              </button>
              <button type="button" class="action sm" id="restoreStudyBtn">Restore as study day</button>
            </div>
            <div class="skip-controls" style="margin-top:8px;">
              <input type="date" id="moveTargetDate" value="${suggestedDate}">
              <button type="button" class="action sm" id="moveDayBtn">Move Only This Day</button>
            </div>
          </div>
        </div>
      `
      : "";

    const isFS = item.phase === "Full Stack";
    const subData = rec.submission || null;
    const isSubmitted = Boolean(
      subData && (subData.repoUrl || subData.liveUrl || (subData.files && subData.files.length) || subData.submittedAt)
    );
    const fsSubmissionCta = isFS
      ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:8px;">
           <span class="status-badge ${isSubmitted ? "done" : "partial"}">
             ${isSubmitted ? "✓ Assignment Submitted" : "Assignment Upload Pending"}
           </span>
           <button type="button" class="action sm primary" id="scrollToUploadBtn">
             ${isSubmitted ? "View / Update Upload ↓" : "Upload Assignment ↓"}
           </button>
         </div>`
      : "";

    el.innerHTML = `
      <div class="detail-header">
        <div class="detail-date-row">
          <span class="detail-date">${dateLabel(date)} · Week ${item.week}</span>
          <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
            ${item.shiftedFrom ? `<button type="button" class="status-badge" id="jumpFromShiftedBtn" style="border:none;cursor:pointer;" title="Open original date ${item.shiftedFrom}">← From ${item.shiftedFrom.slice(5)}</button>` : ""}
            ${item.isCustom && !item.shiftedFrom ? `<span class="status-badge">Custom</span>` : ""}
            ${item.isWorkingSaturday ? `<span class="status-badge partial">Working Saturday</span>` : ""}
            ${item.isWorkingSunday ? `<span class="status-badge partial">Working Sunday</span>` : ""}
            <span class="status-badge ${badgeClass}">${badgeText}</span>
          </div>
        </div>
        <h2>${escapeHtml(item.title)}</h2>
        <p class="detail-topic">${escapeHtml(item.topic)}</p>

        <div class="day-actions">
          <button type="button" class="action sm ${metrics.status === "done" ? "primary" : ""}" id="toggleDoneAllBtn">
            ${metrics.status === "done" ? "✓ Day Completed" : "Mark Day Complete"}
          </button>
          <button type="button" class="action sm ${metrics.isSkipped ? "danger" : ""}" id="toggleSkipBtn">
            ${metrics.isSkipped ? "Skipped (Holiday/Event)" : "Mark Holiday / Skip"}
          </button>
          ${item.isCustom ? `<button type="button" class="action sm" id="editCustomScheduleBtn">Edit</button>` : ""}
        </div>
      </div>

      <div class="checklist-scroll">
        <div class="checklist-progress-row">
          <span>Daily Checklist Progress</span>
          <span>${metrics.completedItems} of ${metrics.totalItems} tasks (${metrics.pct}%)</span>
        </div>
        <div class="progress" style="margin-top:0;margin-bottom:12px;">
          <i style="width:${metrics.pct}%"></i>
        </div>

        ${skipEditor}

        <div class="checklist-section-title">Daily Study Blocks (${metrics.doneChecklist}/${metrics.totalChecklist}) · Break 13:00–14:00</div>
        ${checklistItems}

        ${qCountBadge}

        <div class="checklist-section-title">${item.test ? "Daily Checkpoint" : "End-of-Day Project Deliverable"}</div>
        <div class="callout" style="margin:6px 0 0;font-size:12px;">
          ${escapeHtml(item.test || item.deliverable || "Complete the hands-on daily assignment and push clean commits to GitHub.")}
          ${fsSubmissionCta}
        </div>
      </div>
    `;

    document.getElementById("scrollToUploadBtn")?.addEventListener("click", () => {
      const box = document.getElementById("assignmentUploadBox");
      if (box) {
        box.scrollIntoView({ behavior: "smooth", block: "center" });
        document.getElementById("subRepoUrlInput")?.focus();
      }
    });

    document.getElementById("jumpFromShiftedBtn")?.addEventListener("click", () => {
      if (item.shiftedFrom && onJumpToDate) onJumpToDate(item.shiftedFrom);
    });

    document.getElementById("editCustomScheduleBtn")?.addEventListener("click", () => {
      editingCustomDate = date;
      renderManualForm({ date, existingItem: item, onChange });
    });

    el.querySelectorAll("input[data-check-idx]").forEach((input) => {
      input.addEventListener("change", (e) => {
        const idx = Number(e.target.dataset.checkIdx);
        const nextChecklist = { ...(rec.checklist || {}), [idx]: e.target.checked };
        if (rec.done && !e.target.checked) {
          (item.checklist || []).forEach((_, i) => {
            if (i !== idx) nextChecklist[i] = true;
          });
          const nextQ = {};
          (item.questions || []).forEach((q) => {
            const name = typeof q === "string" ? q : q.name;
            nextQ[name] = true;
          });
          window.APP_STORAGE.updateDayRecord(date, {
            done: false,
            skipped: false,
            checklist: nextChecklist,
            questions: { ...nextQ, ...(rec.questions || {}) }
          });
        } else {
          const allChecked =
            (item.checklist || []).every((_, i) => nextChecklist[i]) &&
            (item.questions || []).every((q) => {
              const name = typeof q === "string" ? q : q.name;
              return rec.questions?.[name];
            });
          window.APP_STORAGE.updateDayRecord(date, {
            done: allChecked,
            skipped: false,
            checklist: nextChecklist
          });
        }
        onChange();
      });
    });

    document.getElementById("toggleDoneAllBtn").addEventListener("click", () => {
      const nextDone = metrics.status !== "done";
      const nextChecklist = {};
      (item.checklist || []).forEach((_, i) => {
        nextChecklist[i] = nextDone;
      });
      const nextQuestions = {};
      (item.questions || []).forEach((q) => {
        const name = typeof q === "string" ? q : q.name;
        nextQuestions[name] = nextDone;
      });
      window.APP_STORAGE.updateDayRecord(date, {
        done: nextDone,
        skipped: false,
        checklist: nextChecklist,
        questions: nextQuestions
      });
      onChange();
    });

    document.getElementById("toggleSkipBtn").addEventListener("click", () => {
      window.APP_STORAGE.updateDayRecord(date, {
        skipped: !metrics.isSkipped,
        done: false,
        skipType: rec.skipType || "Holiday",
        skipReason: rec.skipReason || ""
      });
      onChange();
    });

    document.getElementById("restoreStudyBtn")?.addEventListener("click", () => {
      window.APP_STORAGE.updateDayRecord(date, { skipped: false });
      onChange();
    });

    document.getElementById("skipTypeSelect")?.addEventListener("change", (e) => {
      window.APP_STORAGE.updateDayRecord(date, { skipType: e.target.value });
      onChange();
    });

    document.getElementById("skipReasonInput")?.addEventListener("input", (e) => {
      const reason = e.target.value;
      window.APP_STORAGE.updateDayRecord(date, { skipReason: reason });
      const selectedCell = document.querySelector("#monthGrid .day.selected");
      if (selectedCell) {
        const skipType = document.getElementById("skipTypeSelect")?.value || "Holiday";
        const label = reason.trim() || skipType;
        const tagEl = selectedCell.querySelector(".tag");
        if (tagEl) tagEl.textContent = label;
        selectedCell.title = `${skipType}: ${label}`;
      }
    });

    document.getElementById("skipReasonInput")?.addEventListener("change", () => {
      onChange();
    });

    document.getElementById("shiftWeekBtn")?.addEventListener("click", () => {
      const skipType = document.getElementById("skipTypeSelect")?.value || "Holiday";
      const skipReason = document.getElementById("skipReasonInput")?.value || "";
      const res = window.APP_STORAGE.shiftWeekFromDate(date, skipType, skipReason);
      if (!res.ok) window.alert(res.error);
      else onChange();
    });

    document.getElementById("moveDayBtn")?.addEventListener("click", () => {
      const toDate = document.getElementById("moveTargetDate")?.value;
      const skipType = document.getElementById("skipTypeSelect")?.value || "Holiday";
      const skipReason = document.getElementById("skipReasonInput")?.value || "";
      if (!toDate) {
        window.alert("Please pick a target date.");
        return;
      }
      const existingTarget = window.APP_STORAGE.getEffectiveSchedule().find((x) => x.date === toDate);
      if (
        existingTarget &&
        !existingTarget.isHoliday &&
        !window.confirm(`${toDate} already has "${existingTarget.title}". Replace it with this day's plan? (Tip: use "Shift Week Forward" to ripple instead.)`)
      ) {
        return;
      }
      const res = window.APP_STORAGE.moveDayToDate(date, toDate, skipType, skipReason);
      if (!res.ok) window.alert(res.error);
      else onChange();
    });
  }

  window.APP_DETAIL = { renderChecklistPanel, dateLabel, escapeHtml };
})();
