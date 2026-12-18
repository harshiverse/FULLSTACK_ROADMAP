(function () {
  function buildWeekCertificationsHtml(weekNum) {
    const escape = window.APP_DETAIL.escapeHtml;
    const allCerts = window.APP_DATA?.resources?.certifications || [];
    const weekCerts = allCerts.filter((c) => Array.isArray(c.weeks) && c.weeks.includes(weekNum));
    const displayCerts = weekCerts.length ? weekCerts : allCerts.filter((c) => c.priority13).slice(0, 4);
    const certMap = window.APP_STORAGE.getCertifications();
    const earnedCount = displayCerts.filter((c) => certMap[c.id]?.earned).length;
    const sectionTarget = (window.APP_DATA?.resources?.rankingSystem?.sectionPlan || []).find((s) => {
      if (weekNum <= 10) return s.section.startsWith("Weeks 1–10");
      if (weekNum <= 12) return s.section.startsWith("Weeks 11–12");
      if (weekNum <= 16) return s.section.startsWith("Weeks 13–16");
      if (weekNum <= 20) return s.section.startsWith("Weeks 17–20");
      if (weekNum <= 22) return s.section.startsWith("Weeks 21–22");
      if (weekNum <= 24) return s.section.startsWith("Weeks 23–24");
      return s.section.startsWith(`Week ${weekNum}:`);
    });

    const cardsHtml = displayCerts
      .map((c) => {
        const rec = certMap[c.id] || {};
        const earned = Boolean(rec.earned);
        return `
          <div class="question" style="align-items:flex-start;flex-direction:column;gap:8px;${earned ? "background:#f6fef9;border-color:#a7f3d0;" : ""}">
            <div style="width:100%;display:flex;justify-content:space-between;align-items:flex-start;gap:10px;">
              <div>
                <div class="cert-provider-row" style="margin-bottom:3px;">
                  <span>${escape(c.provider)}</span>
                  <span class="cert-points-pill">+${Number(c.points || 0)} pts</span>
                  <span class="cert-free-pill">${escape(c.cost || "Free")}</span>
                  ${c.priority13 ? `<span class="tag">Core 13</span>` : ""}
                </div>
                <div style="font-weight:750;font-size:13px;color:var(--ink);">${escape(c.title)}</div>
                <div class="small">${escape(c.proofType || "Verified Free Certificate")}</div>
              </div>
              <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                <label class="small" style="display:flex;align-items:center;gap:5px;cursor:pointer;font-weight:700;color:${earned ? "#047857" : "var(--ink)"};">
                  <input type="checkbox" data-day-cert-toggle="${escape(c.id)}" ${earned ? "checked" : ""}>
                  ${earned ? "Earned ✓" : "Earned"}
                </label>
                <a class="action sm" href="${escape(c.url)}" target="_blank" rel="noopener noreferrer">Claim / Start ↗</a>
              </div>
            </div>
          </div>
        `;
      })
      .join("");

    return {
      earnedCount,
      totalCount: displayCerts.length,
      html: `
        ${sectionTarget ? `<div class="callout" style="margin:0 0 10px;font-size:12.5px;"><strong>${escape(sectionTarget.section)} Target:</strong> ${escape(sectionTarget.target)}</div>` : ""}
        <p class="small" style="margin:0 0 10px;">Only genuinely free credentials or assessed skill badges count toward the 1,000-point ranking (no points for simply enrolling or watching videos).</p>
        ${cardsHtml}
        <div style="margin-top:10px;display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
          <button type="button" class="action sm" id="openRankingPageBtn">Open 1,000-Pt Ranking Page ↗</button>
          <button type="button" class="action sm primary" id="openAllCertsBtn">View All ${allCerts.length} Free Certifications ↗</button>
        </div>
      `
    };
  }

  function formatBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function extractAssignmentBullets(item) {
    const practical = (item.sessions || []).filter((s) =>
      /daily assignment|practical|mini project|capstone|implementation|weekly project/i.test(s.name)
    );
    const pts = [];
    practical.forEach((s) => {
      (s.points || []).forEach((p) => {
        if (pts.length < 5) pts.push(p);
      });
    });
    if (!pts.length && Array.isArray(item.checklist)) {
      item.checklist.slice(-3).forEach((c) => pts.push(c));
    }
    return pts;
  }

  function buildCtaSpotlightHtml(item, rec) {
    const escape = window.APP_DETAIL.escapeHtml;
    const sub = rec.submission || {};
    const files = Array.isArray(sub.files) ? sub.files : [];
    const hasSubmission = Boolean(sub.repoUrl || sub.liveUrl || files.length || sub.submittedAt);
    const statusLabel = sub.submittedAt
      ? `✓ Submitted · ${new Date(sub.submittedAt).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`
      : hasSubmission
      ? "✓ Draft Saved"
      : "Pending Submission";

    const bullets = extractAssignmentBullets(item);
    const bulletsHtml = bullets.length
      ? `<ul class="cta-task-list">${bullets.map((b) => `<li>${escape(b)}</li>`).join("")}</ul>`
      : "";

    const attachmentsHtml = files.length
      ? files
          .map(
            (f, idx) => `
          <div class="attachment-chip">
            <div class="attachment-meta">
              ${
                f.dataUrl
                  ? `<img class="attachment-thumb" src="${f.dataUrl}" alt="${escape(f.name)}">`
                  : f.id && f.hasThumb
                  ? `<img class="attachment-thumb" data-idb-thumb="${escape(f.id)}" alt="${escape(f.name)}">`
                  : `<span>📎</span>`
              }
              <span class="attachment-name" title="${escape(f.name)}">${escape(f.name)}</span>
              <span class="small">(${escape(f.sizeLabel || "")})</span>
            </div>
            <button type="button" class="action sm" data-remove-file="${idx}" aria-label="Remove file">✕</button>
          </div>`
          )
          .join("")
      : `<p class="small" style="margin:0;">No files attached yet.</p>`;

    return `
      <section class="cta-spotlight" aria-label="Daily Assignment and Deliverable Submission">
        <div class="cta-spotlight-grid">
          <div>
            <span class="cta-eyebrow">🎯 Today&apos;s Assignment &amp; Deliverable</span>
            <h3 class="cta-deliverable-title">${escape(item.deliverable || item.topic)}</h3>
            ${bulletsHtml}
          </div>

          <div class="submission-box" id="assignmentUploadBox">
            <div class="submission-head">
              <h3>Upload &amp; Submit Assignment</h3>
              <span class="status-badge ${hasSubmission ? "done" : "partial"}" id="submissionStatusBadge">${escape(statusLabel)}</span>
            </div>

            <div class="submission-fields">
              <div class="submission-url-row">
                <input type="url" id="subRepoUrlInput" value="${escape(sub.repoUrl || "")}" placeholder="GitHub Repo / PR URL (https://github.com/...)">
                ${sub.repoUrl ? `<a class="action sm" href="${escape(sub.repoUrl)}" target="_blank" rel="noopener noreferrer">Open ↗</a>` : `<span class="small">GitHub</span>`}
              </div>

              <div class="submission-url-row">
                <input type="url" id="subLiveUrlInput" value="${escape(sub.liveUrl || "")}" placeholder="Live Demo / Deployed URL (optional)">
                ${sub.liveUrl ? `<a class="action sm" href="${escape(sub.liveUrl)}" target="_blank" rel="noopener noreferrer">Live ↗</a>` : `<span class="small">Demo</span>`}
              </div>

              <div class="upload-dropzone" id="subDropzone">
                <label class="upload-dropzone-label" for="subFilesInput">
                  + Upload Assignment Files / Project Screenshots
                  <span class="upload-dropzone-sub">Click or drop code files, PDFs, ZIPs, or screenshots (saved per profile)</span>
                </label>
                <input type="file" id="subFilesInput" multiple>
              </div>

              <div class="attachment-list" id="subAttachmentList">
                ${attachmentsHtml}
              </div>

              <textarea id="subNoteInput" placeholder="What you shipped, commit summary, or self-review notes...">${escape(sub.note || "")}</textarea>

              <div class="submission-actions">
                <button type="button" class="action sm primary" id="saveSubmissionBtn">✓ Save &amp; Submit Assignment</button>
                <button type="button" class="action sm" id="clearSubmissionBtn">Clear</button>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function wireSubmissionControls({ date, rec, onChange }) {
    const box = document.getElementById("assignmentUploadBox");
    if (!box) return;

    const repoInput = document.getElementById("subRepoUrlInput");
    const liveInput = document.getElementById("subLiveUrlInput");
    const noteInput = document.getElementById("subNoteInput");
    const filesInput = document.getElementById("subFilesInput");
    const dropzone = document.getElementById("subDropzone");
    const saveBtn = document.getElementById("saveSubmissionBtn");
    const clearBtn = document.getElementById("clearSubmissionBtn");

    function currentSub() {
      const latest = window.APP_STORAGE.getDayRecord(date).submission || {};
      return {
        repoUrl: (repoInput?.value || "").trim(),
        liveUrl: (liveInput?.value || "").trim(),
        note: (noteInput?.value || "").trim(),
        files: Array.isArray(latest.files) ? latest.files : [],
        submittedAt: latest.submittedAt || ""
      };
    }

    function persistSub(markSubmitted) {
      const sub = currentSub();
      if (markSubmitted) {
        sub.submittedAt = new Date().toISOString();
      }
      window.APP_STORAGE.updateDayRecord(date, { submission: sub });
      onChange();
    }

    function readFilesAndAttach(fileList) {
      const incoming = Array.from(fileList || []);
      if (!incoming.length) return;
      const latest = window.APP_STORAGE.getDayRecord(date).submission || {};
      const existing = Array.isArray(latest.files) ? [...latest.files] : [];

      let pending = incoming.length;
      const finishOne = () => {
        pending -= 1;
        if (pending === 0) {
          const nextSub = { ...currentSub(), files: existing, submittedAt: new Date().toISOString() };
          window.APP_STORAGE.updateDayRecord(date, { submission: nextSub });
          onChange();
        }
      };

      incoming.forEach((file) => {
        const isImage = /^image\//i.test(file.type) && file.size <= 5 * 1024 * 1024;
        const fileId = `att_${date}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        if (isImage) {
          const reader = new FileReader();
          reader.onload = async () => {
            const dataUrl = String(reader.result || "");
            const savedInIdb = await window.APP_STORAGE.idbSaveFile(fileId, dataUrl);
            existing.push({
              id: savedInIdb ? fileId : "",
              hasThumb: savedInIdb || file.size <= 120 * 1024,
              name: file.name,
              size: file.size,
              sizeLabel: formatBytes(file.size),
              type: file.type || "image",
              dataUrl: savedInIdb ? "" : file.size <= 120 * 1024 ? dataUrl : "",
              uploadedAt: new Date().toISOString()
            });
            finishOne();
          };
          reader.readAsDataURL(file);
        } else {
          existing.push({
            id: fileId,
            hasThumb: false,
            name: file.name,
            size: file.size,
            sizeLabel: formatBytes(file.size),
            type: file.type || "file",
            dataUrl: "",
            uploadedAt: new Date().toISOString()
          });
          finishOne();
        }
      });
    }

    filesInput?.addEventListener("change", (e) => readFilesAndAttach(e.target.files));

    dropzone?.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("dragover");
    });
    dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));
    dropzone?.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("dragover");
      readFilesAndAttach(e.dataTransfer?.files);
    });

    box.querySelectorAll("[data-idb-thumb]").forEach((img) => {
      const id = img.dataset.idbThumb;
      if (!id) return;
      window.APP_STORAGE.idbGetFile(id).then((url) => {
        if (url && document.body.contains(img)) img.src = url;
      });
    });

    box.querySelectorAll("[data-remove-file]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.removeFile);
        const latest = window.APP_STORAGE.getDayRecord(date).submission || {};
        const files = Array.isArray(latest.files) ? [...latest.files] : [];
        const [removed] = files.splice(idx, 1);
        if (removed?.id) window.APP_STORAGE.idbDeleteFile(removed.id);
        window.APP_STORAGE.updateDayRecord(date, {
          submission: { ...currentSub(), files }
        });
        onChange();
      });
    });

    saveBtn?.addEventListener("click", () => persistSub(true));
    clearBtn?.addEventListener("click", () => {
      const latest = window.APP_STORAGE.getDayRecord(date).submission || {};
      (latest.files || []).forEach((f) => {
        if (f?.id) window.APP_STORAGE.idbDeleteFile(f.id);
      });
      window.APP_STORAGE.updateDayRecord(date, { submission: null });
      onChange();
    });
  }

  function slug(name) {
    return String(name || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  }

  function qUrl(q) {
    if (typeof q === "object" && q.url) return q.url;
    const name = typeof q === "string" ? q : q.name;
    return `https://leetcode.com/problems/${slug(name)}/`;
  }

  function renderResourceGroup(title, icon, items) {
    const list = (items || []).length
      ? items
          .map(
            (r) =>
              `<a href="${window.APP_DETAIL.escapeHtml(r.url)}" target="_blank" rel="noopener noreferrer">
                <span>${window.APP_DETAIL.escapeHtml(r.title)}</span>
                <span class="qmeta">Open ↗</span>
              </a>`
          )
          .join("")
      : `<p class="small" style="margin:0;">No links added for this category yet.</p>`;

    return `
      <div class="res-card">
        <h3><span>${icon}</span> ${title}</h3>
        ${list}
      </div>
    `;
  }

  function renderSessionsHtml(item, filterPredicate) {
    const escape = window.APP_DETAIL.escapeHtml;
    const sessions = (item.sessions || []).filter(filterPredicate);
    if (!sessions.length) return "";
    return sessions
      .map(
        (s) => `
        <div class="session-block">
          <h4>${escape(s.name)}</h4>
          <ul>${(s.points || []).map((pt) => `<li>${escape(pt)}</li>`).join("")}</ul>
        </div>
      `
      )
      .join("");
  }

  function renderWorkspacePanel({ date, item, onChange }) {
    if (window.APP_SPEECH.isRecording()) {
      window.APP_SPEECH.stop();
    }

    const escape = window.APP_DETAIL.escapeHtml;
    const el = document.getElementById("dayWorkspacePanel");
    if (!item || item.isHoliday) {
      const sundayPrep = !item ? window.APP_STORAGE.getSundayPrepData(date) : null;
      const metrics = window.APP_STORAGE.getDayMetrics(date, item || { checklist: [], questions: [] });
      const heading = item?.isHoliday
        ? escape(item.title)
        : sundayPrep
        ? `Sunday Exam Prep · Topics & Mock Tests (${window.APP_DETAIL.dateLabel(date)})`
        : `Custom Workspace & Voice Notes · ${window.APP_DETAIL.dateLabel(date)}`;
      const sub = item?.isHoliday
        ? `${escape(item.topic)}. Select the Working Saturday on the calendar to view shifted sessions, or record optional notes below.`
        : sundayPrep
        ? `Monday Exam: ${escape(sundayPrep.examTitle)}. Revise the topics below, run a timed mock test, and log your weak areas.`
        : "No preset plan on this date yet. Use the Schedule Builder on the right to add daily tasks, project milestones, or study notes below.";
      const savedTime = metrics.updatedAt
        ? `Saved ${new Date(metrics.updatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
        : "Auto-saves as you type or speak";

      const sundayLeftHtml = sundayPrep
        ? `
          <div>
            <div class="leetcode-box" style="margin-bottom:14px;">
              <h3>Topics to Study for Monday&apos;s Exam (${sundayPrep.topics.length})</h3>
              ${sundayPrep.topics
                .map(
                  (t) => `
                <div class="question" style="align-items:flex-start;">
                  <div>
                    <div style="font-weight:750;font-size:13px;">${escape(t.title)}</div>
                    <div class="small">${escape(t.topic)}</div>
                  </div>
                  ${t.date ? `<span class="qmeta">${t.date.slice(5)}</span>` : ""}
                </div>`
                )
                .join("")}
              ${
                sundayPrep.unsolvedQuestions.length
                  ? `<div class="callout" style="margin:12px 0 0;font-size:12px;">
                       <strong>Pending / Unsolved Problems to Revisit:</strong> ${sundayPrep.unsolvedQuestions.slice(0, 8).map(escape).join(", ")}${sundayPrep.unsolvedQuestions.length > 8 ? ` (+${sundayPrep.unsolvedQuestions.length - 8} more)` : ""}
                     </div>`
                  : ""
              }
            </div>

            <div class="leetcode-box">
              <h3>Recommended Mock Tests &amp; Timed Drills (${sundayPrep.mockTests.length})</h3>
              ${sundayPrep.mockTests
                .map(
                  (m) => `
                <div class="question" style="align-items:flex-start;flex-direction:column;gap:6px;">
                  <div style="width:100%;display:flex;justify-content:space-between;align-items:center;gap:10px;">
                    <a href="${escape(m.url)}" target="_blank" rel="noopener noreferrer">${escape(m.name)} ↗</a>
                    <span class="status-badge partial">${escape(m.duration)}</span>
                  </div>
                  <div class="small">${escape(m.focus)}</div>
                  <ul style="margin:2px 0 0;padding-left:18px;font-size:12px;color:var(--muted);">
                    ${(m.sections || []).map((s) => `<li>${escape(s)}</li>`).join("")}
                  </ul>
                </div>`
                )
                .join("")}
            </div>
          </div>`
        : "";

      const notesBlockHtml = `
        <div class="notes-card">
          <div class="notes-head">
            <h3>${sundayPrep ? "Sunday Mock Review & Notes" : "Notes & What I Worked On"}</h3>
            <div class="voice-controls">
              <select id="voiceLang" class="action sm" title="Voice recognition language">
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (US)</option>
              </select>
              <button type="button" id="speakNotesBtn" class="mic-btn">
                <span class="mic-dot"></span>
                <span id="speakBtnLabel">Speak Note</span>
              </button>
            </div>
          </div>
          <textarea
            id="dailyNotesInput"
            class="notes-textarea"
            placeholder="Tap 'Speak Note' to dictate or type your mock test score, weak topics, or revision notes..."
          >${escape(metrics.notes)}</textarea>
          <div id="voiceStatusLine" class="small" style="min-height:18px;margin-top:6px;"></div>
          <div class="notes-meta-row">
            <label class="hours-input-wrap">
              Hours studied:
              <input type="number" id="hoursStudiedInput" min="0" max="16" step="0.5" placeholder="2.0" value="${escape(metrics.hours)}">
            </label>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="small" id="notesSavedStatus">${savedTime}</span>
              <button type="button" id="saveNotesBtn" class="action sm primary">Save Note</button>
              <button type="button" id="clearNotesBtn" class="action sm">Clear</button>
            </div>
          </div>
        </div>
      `;

      el.innerHTML = `
        <div class="workspace-head">
          <div>
            <h2>${heading}</h2>
            <p>${sub}</p>
          </div>
          ${
            item?.isHoliday
              ? `<span class="status-badge skipped">Holiday</span>`
              : sundayPrep
              ? `<span class="status-badge partial">Sunday Exam Prep</span>`
              : `<span class="status-badge">Manual / Open Day</span>`
          }
        </div>
        ${sundayPrep ? `<div class="workspace-grid">${sundayLeftHtml}${notesBlockHtml}</div>` : notesBlockHtml}
      `;

      const notesInput = document.getElementById("dailyNotesInput");
      const savedStatus = document.getElementById("notesSavedStatus");
      const hoursInput = document.getElementById("hoursStudiedInput");
      const speakBtn = document.getElementById("speakNotesBtn");
      const speakLabel = document.getElementById("speakBtnLabel");
      const voiceLang = document.getElementById("voiceLang");
      const voiceStatus = document.getElementById("voiceStatusLine");
      const saveBtn = document.getElementById("saveNotesBtn");
      const clearBtn = document.getElementById("clearNotesBtn");

      function persistSimpleNotes(text) {
        window.APP_STORAGE.updateDayRecord(date, { notes: text, hours: hoursInput.value });
        savedStatus.textContent = `Saved ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
      }

      if (saveBtn) {
        saveBtn.addEventListener("click", () => {
          persistSimpleNotes(notesInput.value);
          saveBtn.textContent = "Saved ✓";
          setTimeout(() => {
            if (document.body.contains(saveBtn)) saveBtn.textContent = "Save Note";
          }, 1500);
        });
      }

      notesInput.addEventListener("input", (e) => persistSimpleNotes(e.target.value));
      hoursInput.addEventListener("input", (e) => {
        window.APP_STORAGE.updateDayRecord(date, { hours: e.target.value });
        savedStatus.textContent = `Saved ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
      });
      clearBtn.addEventListener("click", () => {
        notesInput.value = "";
        persistSimpleNotes("");
      });
      if (!window.APP_SPEECH.isSupported()) {
        voiceStatus.textContent = "Note: Voice dictation requires Chrome, Edge, or Safari.";
      }
      speakBtn.addEventListener("click", () => {
        if (window.APP_SPEECH.isRecording()) {
          window.APP_SPEECH.stop();
          return;
        }
        window.APP_SPEECH.start({
          lang: voiceLang.value,
          onTranscript: (chunk) => {
            const cur = notesInput.value.trim();
            const next = cur ? `${cur} ${chunk}` : chunk;
            notesInput.value = next;
            persistSimpleNotes(next);
          },
          onInterim: (interim) => {
            if (window.APP_SPEECH.isRecording()) {
              voiceStatus.textContent = interim ? `Hearing: "${interim}"` : "Listening… speak naturally";
            }
          },
          onStatus: (recording, msg) => {
            speakBtn.classList.toggle("recording", recording);
            speakLabel.textContent = recording ? "Stop Speaking" : "Speak Note";
            voiceStatus.textContent = msg;
          }
        });
      });
      return;
    }

    const metrics = window.APP_STORAGE.getDayMetrics(date, item);
    const rec = metrics.record;
    const isFullStack = item.phase === "Full Stack";

    const conceptSessionsHtml = renderSessionsHtml(
      item,
      (s) => !/practical|implementation|leetcode|daily assignment|assessment/i.test(s.name)
    );
    const practicalSessionsHtml = renderSessionsHtml(item, (s) =>
      /practical|implementation|daily assignment|analysis|revision/i.test(s.name)
    );

    const questionsHtml = (item.questions || []).length
      ? item.questions
          .map((q, idx) => {
            const name = typeof q === "string" ? q : q.name;
            const diff = typeof q === "object" && q.difficulty ? q.difficulty : "";
            const diffClass = diff ? diff.toLowerCase() : "";
            const checked = !!(rec.done || rec.questions?.[name]);
            return `
              <div class="question">
                <div class="question-left">
                  <input type="checkbox" data-q-idx="${idx}" data-q-name="${escape(name)}" ${checked ? "checked" : ""}>
                  <a href="${escape(qUrl(q))}" target="_blank" rel="noopener noreferrer">${escape(name)}</a>
                  ${diff ? `<span class="diff-badge ${diffClass}">${escape(diff)}</span>` : ""}
                </div>
                <span class="qmeta">LeetCode ↗</span>
              </div>
            `;
          })
          .join("")
      : `<p class="small" style="margin:0;">Project-based day: complete the hands-on build tasks in your checklist and push your commit to GitHub.</p>`;

    const mergedDocs = [];
    const seenDocUrls = new Set();
    [...(item.pdfs || []), ...(item.blogs || [])].forEach((doc) => {
      if (doc && doc.url && !seenDocUrls.has(doc.url)) {
        seenDocUrls.add(doc.url);
        mergedDocs.push(doc);
      }
    });

    const resourceColumnsHtml = isFullStack
      ? `
        <div class="resource-columns fullstack-grid">
          ${renderResourceGroup("YouTube Links", "▶", item.youtube)}
          ${renderResourceGroup("Docs, Guides & Articles", "📄", mergedDocs)}
          ${renderResourceGroup("GitHub Reference Repos", "💻", item.github)}
          ${renderResourceGroup("Component Libraries & Live Sites", "🌐", item.showcase)}
        </div>
      `
      : `
        <div class="resource-columns">
          ${renderResourceGroup("YouTube Links", "▶", item.youtube)}
          ${renderResourceGroup("PDFs & Guides", "📄", item.pdfs)}
          ${renderResourceGroup("Blogs & Articles", "✍", item.blogs)}
        </div>
      `;

    const fullStackProjectHtml = `
      ${item.deliverable ? `<div class="callout" style="margin:0 0 12px;"><b>Daily Project Deliverable:</b> ${escape(item.deliverable)}</div>` : ""}
      ${
        (item.github || []).length
          ? `<div style="margin-bottom:10px;">
               <div class="small" style="font-weight:750;color:var(--ink);margin-bottom:6px;">GitHub Reference Repositories</div>
               ${item.github
                 .map(
                   (g) => `
                 <div class="question">
                   <a href="${escape(g.url)}" target="_blank" rel="noopener noreferrer">${escape(g.title)}</a>
                   <span class="qmeta">GitHub ↗</span>
                 </div>`
                 )
                 .join("")}
             </div>`
          : ""
      }
      ${
        (item.showcase || []).length
          ? `<div>
               <div class="small" style="font-weight:750;color:var(--ink);margin-bottom:6px;">Component Websites &amp; Live Production Sites Using Them</div>
               ${item.showcase
                 .map(
                   (s) => `
                 <div class="question">
                   <a href="${escape(s.url)}" target="_blank" rel="noopener noreferrer">${escape(s.title)}</a>
                   <span class="qmeta">Website ↗</span>
                 </div>`
                 )
                 .join("")}
             </div>`
          : `<p class="small" style="margin:0;">Push your completed daily build and clean commits to GitHub before wrapping up.</p>`
      }
    `;

    const weekCertData = buildWeekCertificationsHtml(item.week);

    const accordionsHtml = isFullStack
      ? `
        <div class="accordion-stack">
          <details class="day-accordion" open>
            <summary>1. Concepts &amp; Architecture (${item.sessions?.length ? "Teaching sessions" : "Overview"})</summary>
            <div class="day-accordion-body">
              ${conceptSessionsHtml || `<p style="margin:0;">${escape(item.learn)}</p>`}
            </div>
          </details>

          <details class="day-accordion" open>
            <summary>2. Daily Assignment &amp; Hands-On Implementation</summary>
            <div class="day-accordion-body">
              ${practicalSessionsHtml || `<ul>${(item.checklist || []).map((c) => `<li>${escape(c)}</li>`).join("")}</ul>`}
            </div>
          </details>

          <details class="day-accordion" open>
            <summary>3. Project Deliverable, GitHub &amp; Component Showcase</summary>
            <div class="day-accordion-body">
              ${fullStackProjectHtml}
            </div>
          </details>

          <details class="day-accordion">
            <summary>4. Assessment &amp; Spaced Revision Checkpoint</summary>
            <div class="day-accordion-body">
              <p style="margin:0 0 8px;">${escape(item.test || item.deliverable || "Verify clean build, zero console/type errors, and push today's deliverable to GitHub.")}</p>
              <p class="small" style="margin:0;">Full-Stack review cycle: Same day (rebuild feature from blank file) → Next day (review architecture & edge cases) → End of week (deploy & run production build checks).</p>
            </div>
          </details>

          <details class="day-accordion">
            <summary>5. Gain Free Certifications · Proof for This Week (${weekCertData.earnedCount}/${weekCertData.totalCount} earned)</summary>
            <div class="day-accordion-body">
              ${weekCertData.html}
            </div>
          </details>
        </div>
      `
      : `
        <div class="accordion-stack">
          <details class="day-accordion" open>
            <summary>1. Concepts to learn (${item.sessions?.length ? "Teaching sessions" : "Overview"})</summary>
            <div class="day-accordion-body">
              ${conceptSessionsHtml || `<p style="margin:0;">${escape(item.learn)}</p>`}
            </div>
          </details>

          <details class="day-accordion">
            <summary>2. Practical implementation &amp; deliverable</summary>
            <div class="day-accordion-body">
              ${practicalSessionsHtml || `<ul>${(item.checklist || []).map((c) => `<li>${escape(c)}</li>`).join("")}</ul>`}
              ${item.deliverable ? `<div class="callout" style="margin:10px 0 0;"><b>End-of-day deliverable:</b> ${escape(item.deliverable)}</div>` : ""}
            </div>
          </details>

          <details class="day-accordion" open>
            <summary>3. LeetCode assignments (${metrics.solvedQuestions}/${metrics.totalQuestions} solved)</summary>
            <div class="day-accordion-body">
              ${questionsHtml}
            </div>
          </details>

          <details class="day-accordion">
            <summary>4. Assessment &amp; revision checkpoint</summary>
            <div class="day-accordion-body">
              <p style="margin:0 0 8px;">${escape(item.test)}</p>
              <p class="small" style="margin:0;">Spaced revision: Same day (rewrite template) → Next day (15–20m recall) → Day 3 (2 solved Qs from memory) → Day 7 (mixed quiz) → Day 14 (new pattern problem).</p>
            </div>
          </details>

          <details class="day-accordion">
            <summary>5. Gain Free Certifications · Target Credentials (${weekCertData.earnedCount}/${weekCertData.totalCount} earned)</summary>
            <div class="day-accordion-body">
              ${weekCertData.html}
            </div>
          </details>
        </div>
      `;

    const savedNoteTime = metrics.updatedAt
      ? `Saved ${new Date(metrics.updatedAt).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`
      : "Auto-saves as you type or speak";

    const workspaceTitle = isFullStack
      ? "Resources, Project Deliverables & GitHub References"
      : "Resources, LeetCode Practice & Today's Notes";

    const ctaSpotlightHtml = isFullStack ? buildCtaSpotlightHtml(item, rec) : "";

    el.innerHTML = `
      <div class="workspace-head">
        <div>
          <h2>${workspaceTitle}</h2>
          <p><strong>${escape(item.topic)}</strong> — ${escape(item.learn)}</p>
        </div>
        <span class="status-badge">${escape(item.phase)} · Week ${item.week}</span>
      </div>

      ${ctaSpotlightHtml}

      <div class="workspace-grid">
        <div>
          ${resourceColumnsHtml}
          ${accordionsHtml}
        </div>

        <div class="notes-card">
          <div class="notes-head">
            <h3>Today's Notes & What I Completed</h3>
            <div class="voice-controls">
              <select id="voiceLang" class="action sm" title="Voice recognition language">
                <option value="en-IN">English (India)</option>
                <option value="en-US">English (US)</option>
              </select>
              <button type="button" id="speakNotesBtn" class="mic-btn">
                <span class="mic-dot"></span>
                <span id="speakBtnLabel">Speak Note</span>
              </button>
            </div>
          </div>

          <textarea
            id="dailyNotesInput"
            class="notes-textarea"
            placeholder="Tap 'Speak Note' to dictate or type what you learned today, questions solved, mistakes, or why a day was skipped..."
          >${escape(metrics.notes)}</textarea>

          <div id="voiceStatusLine" class="small" style="min-height:18px;margin-top:6px;"></div>

          <div class="notes-meta-row">
            <label class="hours-input-wrap">
              Hours studied:
              <input type="number" id="hoursStudiedInput" min="0" max="16" step="0.5" placeholder="6.5" value="${escape(metrics.hours)}">
            </label>
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span class="small" id="notesSavedStatus">${savedNoteTime}</span>
              <button type="button" id="saveNotesBtn" class="action sm primary">Save Note</button>
              <button type="button" id="clearNotesBtn" class="action sm">Clear</button>
            </div>
          </div>
        </div>
      </div>
    `;

    el.querySelectorAll("input[data-q-name]").forEach((cb) => {
      cb.addEventListener("change", (e) => {
        const qName = e.target.dataset.qName;
        const nextQuestions = { ...(rec.questions || {}), [qName]: e.target.checked };
        if (rec.done && !e.target.checked) {
          const nextChecklist = {};
          (item.checklist || []).forEach((_, i) => {
            nextChecklist[i] = true;
          });
          (item.questions || []).forEach((q) => {
            const name = typeof q === "string" ? q : q.name;
            if (name !== qName) nextQuestions[name] = true;
          });
          window.APP_STORAGE.updateDayRecord(date, {
            done: false,
            skipped: false,
            checklist: { ...nextChecklist, ...(rec.checklist || {}) },
            questions: nextQuestions
          });
        } else {
          const allChecked =
            (item.checklist || []).every((_, i) => rec.checklist?.[i]) &&
            (item.questions || []).every((q) => {
              const name = typeof q === "string" ? q : q.name;
              return nextQuestions[name];
            });
          window.APP_STORAGE.updateDayRecord(date, {
            done: allChecked,
            skipped: false,
            questions: nextQuestions
          });
        }
        onChange();
      });
    });

    const notesInput = document.getElementById("dailyNotesInput");
    const savedStatus = document.getElementById("notesSavedStatus");
    const hoursInput = document.getElementById("hoursStudiedInput");
    const speakBtn = document.getElementById("speakNotesBtn");
    const speakLabel = document.getElementById("speakBtnLabel");
    const voiceLang = document.getElementById("voiceLang");
    const voiceStatus = document.getElementById("voiceStatusLine");
    const saveBtn = document.getElementById("saveNotesBtn");
    const clearBtn = document.getElementById("clearNotesBtn");

    function persistNotes(text) {
      window.APP_STORAGE.updateDayRecord(date, { notes: text, hours: hoursInput.value });
      savedStatus.textContent = `Saved ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        persistNotes(notesInput.value);
        saveBtn.textContent = "Saved ✓";
        setTimeout(() => {
          if (document.body.contains(saveBtn)) saveBtn.textContent = "Save Note";
        }, 1500);
      });
    }

    notesInput.addEventListener("input", (e) => {
      persistNotes(e.target.value);
    });

    hoursInput.addEventListener("input", (e) => {
      window.APP_STORAGE.updateDayRecord(date, { hours: e.target.value });
      savedStatus.textContent = `Saved ${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
    });

    clearBtn.addEventListener("click", () => {
      notesInput.value = "";
      persistNotes("");
    });

    if (!window.APP_SPEECH.isSupported()) {
      voiceStatus.textContent = "Note: Voice dictation requires Chrome, Edge, or Safari.";
    }

    speakBtn.addEventListener("click", () => {
      if (window.APP_SPEECH.isRecording()) {
        window.APP_SPEECH.stop();
        return;
      }
      window.APP_SPEECH.start({
        lang: voiceLang.value,
        onTranscript: (chunk) => {
          const cur = notesInput.value.trim();
          const next = cur ? `${cur} ${chunk}` : chunk;
          notesInput.value = next;
          persistNotes(next);
        },
        onInterim: (interim) => {
          if (window.APP_SPEECH.isRecording()) {
            voiceStatus.textContent = interim ? `Hearing: "${interim}"` : "Listening… speak naturally";
          }
        },
        onStatus: (recording, msg) => {
          speakBtn.classList.toggle("recording", recording);
          speakLabel.textContent = recording ? "Stop Speaking" : "Speak Note";
          voiceStatus.textContent = msg;
        }
      });
    });

    el.querySelectorAll("[data-day-cert-toggle]").forEach((cb) => {
      cb.addEventListener("change", () => {
        window.APP_STORAGE.updateCertification(cb.dataset.dayCertToggle, { earned: cb.checked });
        onChange();
      });
    });

    const openRankingPageBtn = document.getElementById("openRankingPageBtn");
    if (openRankingPageBtn) {
      openRankingPageBtn.addEventListener("click", () => {
        document.querySelector('.tab[data-view="ranking"]')?.click();
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    const openAllCertsBtn = document.getElementById("openAllCertsBtn");
    if (openAllCertsBtn) {
      openAllCertsBtn.addEventListener("click", () => {
        document.querySelector('.tab[data-view="resources"]')?.click();
        document.getElementById("certificationsHubPanel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }

    wireSubmissionControls({ date, rec, onChange });
  }

  window.APP_WORKSPACE = { renderWorkspacePanel };
})();
