(function () {
  function initials(name) {
    return (name || "U")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || "")
      .join("") || "U";
  }

  function renderProfileUI({ onProfileChange }) {
    const user = window.APP_STORAGE.getActiveUser();
    const users = window.APP_STORAGE.getAllUsers();
    const stats = window.APP_STORAGE.computeOverallStats();
    const rankScore = window.APP_STORAGE.computeRankingScore();
    const escape = window.APP_DETAIL.escapeHtml;

    const navAvatar = document.getElementById("navAvatar");
    const navName = document.getElementById("navUserName");
    const navPct = document.getElementById("navUserPct");
    if (navAvatar) navAvatar.textContent = initials(user.name);
    if (navName) navName.textContent = user.name;
    if (navPct) navPct.textContent = `${rankScore.rank.name.replace(" Developer", "")} · ${rankScore.totalPts}/1000 pts`;

    const body = document.getElementById("profileDrawerBody");
    if (!body) return;

    const usersHtml = users
      .map((u) => {
        const isActive = u.id === user.id;
        return `
          <div class="user-list-item ${isActive ? "active" : ""}">
            <div style="display:flex;align-items:center;gap:10px;min-width:0;">
              <div class="avatar-circle">${initials(u.name)}</div>
              <div style="min-width:0;">
                <div style="font-weight:750;font-size:13px;">${escape(u.name)} ${u.pinHash || u.pin ? "🔒" : ""}</div>
                <div class="small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escape(u.role)}</div>
              </div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              ${
                isActive
                  ? `<span class="status-badge done">Active</span>`
                  : `<button type="button" class="action sm" data-switch-id="${u.id}">Sign in</button>`
              }
              ${
                users.length > 1
                  ? `<button type="button" class="action sm danger" data-delete-id="${u.id}" title="Delete profile">×</button>`
                  : ""
              }
            </div>
          </div>
        `;
      })
      .join("");

    body.innerHTML = `
      <div class="profile-hero-card">
        <div class="avatar-circle lg">${initials(user.name)}</div>
        <div>
          <h3>${escape(user.name)}</h3>
          <p>${escape(user.role)}</p>
          <span class="tag" style="margin-top:4px;display:inline-block;">${escape(rankScore.rank.name)} · ${rankScore.totalPts}/1,000 pts</span>
        </div>
      </div>

      <div class="profile-metrics">
        <div class="mini-metric">
          <span>Cleared</span>
          <b>${stats.overallPct}%</b>
        </div>
        <div class="mini-metric">
          <span>Rank Score</span>
          <b>${rankScore.totalPts}/1000</b>
        </div>
        <div class="mini-metric">
          <span>Core Certs</span>
          <b>${rankScore.breakdown.certificates.priorityEarnedCount}/13</b>
        </div>
        <div class="mini-metric">
          <span>LeetCode Solved</span>
          <b>${stats.solvedQuestions}/${stats.totalQuestions}</b>
        </div>
      </div>

      <div class="profile-section" style="margin-top:4px;padding-top:12px;">
        <h4>Track Progress</h4>
        <div class="checklist-progress-row">
          <span>DSA Track</span>
          <span>${stats.dsaPct}%</span>
        </div>
        <div class="progress" style="margin-bottom:12px;"><i style="width:${stats.dsaPct}%"></i></div>

        <div class="checklist-progress-row">
          <span>Full Stack Track</span>
          <span>${stats.fullstackPct}%</span>
        </div>
        <div class="progress"><i style="width:${stats.fullstackPct}%"></i></div>
        <p class="small" style="margin-top:10px;">Best streak: <strong>${stats.maxStreak} study days</strong> · Partial days: <strong>${stats.partialDays}</strong></p>
      </div>

      <div class="profile-section">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;">
          <h4 style="margin:0;">User Profiles</h4>
          <button type="button" class="action sm primary" id="openNewProfileModalBtn">+ New Profile</button>
        </div>
        ${usersHtml}
      </div>

      <div class="profile-section">
        <h4>Backup & Sync</h4>
        <p class="small" style="margin:0 0 10px;">Export your progress, notes, and holiday log as a JSON backup or restore from a file.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="action sm" id="exportProfileBtn">Export JSON</button>
          <label class="action sm" style="display:inline-flex;align-items:center;cursor:pointer;">
            Import JSON
            <input type="file" id="importProfileInput" accept="application/json" style="display:none;">
          </label>
          <button type="button" class="action sm danger" id="resetScheduleBtn">Reset Shifts</button>
        </div>
      </div>
    `;

    body.querySelectorAll("[data-switch-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const uid = btn.dataset.switchId;
        let res = window.APP_STORAGE.switchProfile(uid, "");
        if (!res.ok && res.requiresPin) {
          const pin = window.prompt("Enter PIN for this profile:");
          if (pin === null) return;
          res = window.APP_STORAGE.switchProfile(uid, pin);
        }
        if (!res.ok) {
          window.alert(res.error);
          return;
        }
        onProfileChange();
      });
    });

    body.querySelectorAll("[data-delete-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!window.confirm("Delete this user profile and all its local progress?")) return;
        const res = window.APP_STORAGE.deleteProfile(btn.dataset.deleteId);
        if (!res.ok) window.alert(res.error);
        else onProfileChange();
      });
    });

    document.getElementById("openNewProfileModalBtn")?.addEventListener("click", () => {
      openProfileModal();
    });

    document.getElementById("exportProfileBtn")?.addEventListener("click", () => {
      const data = window.APP_STORAGE.exportActiveProfile();
      const blob = new Blob([data], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `training-backup-${user.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
      a.click();
      URL.revokeObjectURL(url);
    });

    document.getElementById("importProfileInput")?.addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const res = window.APP_STORAGE.importProfileJson(reader.result);
        if (!res.ok) window.alert(res.error);
        else onProfileChange();
      };
      reader.readAsText(file);
    });

    document.getElementById("resetScheduleBtn")?.addEventListener("click", () => {
      if (!window.confirm("Reset all manual schedule shifts & custom days back to the default curriculum? (Your notes and completed checkmarks are kept.)")) return;
      window.APP_STORAGE.resetScheduleOverrides();
      onProfileChange();
    });
  }

  function openDrawer() {
    document.getElementById("profileDrawer")?.classList.add("open");
    document.getElementById("drawerBackdrop")?.classList.add("open");
  }

  function closeDrawer() {
    document.getElementById("profileDrawer")?.classList.remove("open");
    document.getElementById("drawerBackdrop")?.classList.remove("open");
  }

  function openProfileModal() {
    document.getElementById("profileModalBackdrop")?.classList.add("open");
  }

  function closeProfileModal() {
    document.getElementById("profileModalBackdrop")?.classList.remove("open");
  }

  function initProfileControls({ onProfileChange }) {
    document.getElementById("openProfileBtn")?.addEventListener("click", openDrawer);
    document.getElementById("closeProfileBtn")?.addEventListener("click", closeDrawer);
    document.getElementById("drawerBackdrop")?.addEventListener("click", closeDrawer);

    document.getElementById("cancelModalBtn")?.addEventListener("click", closeProfileModal);
    document.getElementById("profileModalBackdrop")?.addEventListener("click", (e) => {
      if (e.target.id === "profileModalBackdrop") closeProfileModal();
    });

    document.getElementById("createProfileForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("newProfileName").value;
      const role = document.getElementById("newProfileRole").value;
      const pin = document.getElementById("newProfilePin").value;
      const res = window.APP_STORAGE.createProfile({ name, role, pin });
      if (!res.ok) {
        window.alert(res.error);
        return;
      }
      e.target.reset();
      closeProfileModal();
      onProfileChange();
    });
  }

  window.APP_PROFILE = {
    renderProfileUI,
    initProfileControls,
    openDrawer,
    closeDrawer
  };
})();
