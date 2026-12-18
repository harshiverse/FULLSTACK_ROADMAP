(function () {
  const STORE_KEY = "engTrainingProfiles_v1";
  const LEGACY_KEY = "engTrainingState";
  const IDB_NAME = "engTrainingFiles_v1";
  const IDB_STORE = "files";

  function localIsoDate(d = new Date()) {
    const dt = d instanceof Date ? d : new Date(d);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, "0");
    const day = String(dt.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
  }

  function generatePinSalt() {
    return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  }

  function hashPin(pin, salt) {
    const input = `${String(salt || "")}::${String(pin || "")}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let round = 0; round < 64; round++) {
      for (let i = 0; i < input.length; i++) {
        const ch = input.charCodeAt(i) ^ (round * 13);
        h1 ^= ch;
        h1 = Math.imul(h1, 0x01000193);
        h2 ^= (ch + i + round);
        h2 = Math.imul(h2, 0x85ebca6b);
      }
    }
    return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
  }

  function openFilesDb() {
    return new Promise((resolve, reject) => {
      if (typeof indexedDB === "undefined") {
        reject(new Error("IndexedDB unavailable"));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error || new Error("IndexedDB open failed"));
    });
  }

  async function idbSaveFile(fileId, dataUrl) {
    try {
      const db = await openFilesDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).put(dataUrl, fileId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
      return true;
    } catch (_) {
      return false;
    }
  }

  async function idbGetFile(fileId) {
    try {
      const db = await openFilesDb();
      return await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readonly");
        const req = tx.objectStore(IDB_STORE).get(fileId);
        req.onsuccess = () => resolve(req.result || "");
        req.onerror = () => resolve("");
      });
    } catch (_) {
      return "";
    }
  }

  async function idbDeleteFile(fileId) {
    try {
      const db = await openFilesDb();
      await new Promise((resolve) => {
        const tx = db.transaction(IDB_STORE, "readwrite");
        tx.objectStore(IDB_STORE).delete(fileId);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    } catch (_) {
      // Ignore IndexedDB cleanup errors
    }
  }

  function makeInitialDays() {
    const days = {};
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || "{}");
      Object.entries(legacy).forEach(([date, val]) => {
        if (val && val.done) {
          days[date] = {
            ...(days[date] || {}),
            done: true,
            skipped: false,
            checklist: {},
            questions: {}
          };
        }
      });
    } catch (_) {
      // Ignore corrupt legacy state
    }
    return days;
  }

  function createDefaultStore() {
    const id = "user_default";
    return {
      activeUserId: id,
      users: {
        [id]: {
          id,
          name: "Learner",
          role: "Full-Stack Engineering Trainee",
          pin: "",
          createdAt: new Date().toISOString(),
          days: makeInitialDays()
        }
      }
    };
  }

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.users && parsed.activeUserId && parsed.users[parsed.activeUserId]) {
          // Clean up stale placeholder Spring Break entry & legacy non-holiday Holiday entries
          Object.values(parsed.users).forEach((u) => {
            if (u.days?.["2027-03-22"]?.skipReason === "Spring Break / Buffer Day") {
              delete u.days["2027-03-22"];
            }
            Object.entries(u.customSchedules || {}).forEach(([d, cs]) => {
              if (cs && cs.phase === "Holiday" && !cs.isHoliday) {
                cs.isHoliday = true;
                cs.checklist = [];
                cs.questions = [];
                if (u.days?.[d]) u.days[d].skipped = true;
              }
            });
            // Repair legacy partial reclaim on 2027-01-15 where 2027-01-18 Kadane had stayed in Week 2
            if (
              u.customSchedules?.["2027-01-15"]?.shiftedFrom === "2027-01-16" &&
              u.removedDates?.["2027-01-16"] &&
              !u.customSchedules?.["2027-01-18"]
            ) {
              const base = window.APP_DATA?.schedule || [];
              const baseMap = Object.fromEntries(base.map((x) => [x.date, x]));
              const chainSrc = ["2027-01-18", "2027-01-19", "2027-01-20", "2027-01-21", "2027-01-22", "2027-01-23"];
              const chainDest = ["2027-01-16", "2027-01-18", "2027-01-19", "2027-01-20", "2027-01-21", "2027-01-22"];
              delete u.removedDates["2027-01-16"];
              chainSrc.forEach((srcDate, idx) => {
                const destDate = chainDest[idx];
                const srcItem = baseMap[srcDate];
                if (!srcItem) return;
                const dow = new Date(destDate + "T12:00:00Z").getUTCDay();
                u.customSchedules[destDate] = {
                  ...JSON.parse(JSON.stringify(srcItem)),
                  date: destDate,
                  isCustom: true,
                  isHoliday: false,
                  shiftedFrom: srcDate,
                  isWorkingSaturday: dow === 6,
                  isWorkingSunday: dow === 0
                };
              });
              delete u.customSchedules["2027-01-23"];
              u.removedDates["2027-01-23"] = true;
            }
            // Sync originalDate / shiftedFrom / isCustom / title on customSchedules matching base curriculum
            const baseList = window.APP_DATA?.schedule || [];
            Object.entries(u.customSchedules || {}).forEach(([d, cs]) => {
              if (!cs || cs.isHoliday) return;
              const match = baseList.find((b) => !b.isHoliday && b.topic === cs.topic);
              if (match) {
                cs.title = match.title;
                if (match.originalDate) {
                  cs.originalDate = match.originalDate;
                  const backHome = d === match.originalDate;
                  cs.shiftedFrom = backHome ? "" : match.originalDate;
                  cs.isCustom = !backHome;
                }
              }
            });
            // Migrate legacy plain-text PIN to salted hash
            if (u.pin) {
              u.pinSalt = generatePinSalt();
              u.pinHash = hashPin(u.pin, u.pinSalt);
              delete u.pin;
            }
          });
          saveStore(parsed);
          return parsed;
        }
      }
    } catch (_) {
      // Fall back to fresh store
    }
    const fresh = createDefaultStore();
    saveStore(fresh);
    return fresh;
  }

  function showStorageErrorBanner(msg) {
    if (typeof document === "undefined") return;
    let banner = document.getElementById("storageErrorBanner");
    if (!banner) {
      const main = document.querySelector("main") || document.body;
      if (!main) return;
      banner = document.createElement("div");
      banner.id = "storageErrorBanner";
      banner.className = "warning-banner";
      banner.style.cssText =
        "display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin:0 0 14px;border-color:#fca5a5;background:#fef2f2;color:#991b1b;";
      main.prepend(banner);
    }
    banner.innerHTML = `
      <span><strong>Save Warning:</strong> ${msg}</span>
      <button type="button" class="action sm primary" id="emergencyExportBtn">Export JSON Backup Now</button>
    `;
    const btn = document.getElementById("emergencyExportBtn");
    if (btn) {
      btn.onclick = () => {
        const active = getActiveUser();
        const data = exportActiveProfile();
        const blob = new Blob([data], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `training-backup-${(active?.name || "profile").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.json`;
        a.click();
        URL.revokeObjectURL(url);
      };
    }
  }

  function clearStorageErrorBanner() {
    if (typeof document === "undefined") return;
    const el = document.getElementById("storageErrorBanner");
    if (el && typeof el.remove === "function") el.remove();
  }

  function saveStore(targetStore) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(targetStore));
    } catch (err) {
      console.warn("Storage save warning:", err);
      showStorageErrorBanner(
        "Browser localStorage is full or blocked, so your latest change could not be saved. Export a JSON backup now to avoid losing progress."
      );
      return false;
    }
    clearStorageErrorBanner();
    return true;
  }

  let store = loadStore();

  function getActiveUser() {
    return store.users[store.activeUserId];
  }

  function getAllUsers() {
    return Object.values(store.users);
  }

  function getDayRecord(date) {
    const user = getActiveUser();
    return user.days[date] || {
      done: false,
      skipped: false,
      skipType: "Holiday",
      skipReason: "",
      checklist: {},
      questions: {},
      notes: "",
      hours: "",
      submission: null
    };
  }

  function updateDayRecord(date, patch) {
    const user = getActiveUser();
    const prev = getDayRecord(date);
    user.days[date] = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString()
    };
    saveStore(store);
  }

  function getDayMetrics(date, item) {
    const rec = getDayRecord(date);
    if (item?.isHoliday) {
      const official = window.APP_DATA?.officialHolidays?.[date];
      return {
        status: "skipped",
        pct: 0,
        isSkipped: true,
        isOfficialHoliday: true,
        skipType: "Holiday",
        skipReason: official?.reason || item.topic,
        doneChecklist: 0,
        totalChecklist: 0,
        solvedQuestions: 0,
        totalQuestions: 0,
        completedItems: 0,
        totalItems: 0,
        notes: rec.notes || "",
        hours: rec.hours || "",
        updatedAt: rec.updatedAt || "",
        record: rec
      };
    }

    const totalChecklist = item?.checklist?.length || 0;
    const totalQuestions = item?.questions?.length || 0;
    const totalItems = totalChecklist + totalQuestions;

    let doneChecklist = 0;
    if (item?.checklist) {
      item.checklist.forEach((_, i) => {
        if (rec.done || rec.checklist?.[i]) doneChecklist += 1;
      });
    }

    let solvedQuestions = 0;
    if (item?.questions) {
      item.questions.forEach((q) => {
        const name = typeof q === "string" ? q : q.name;
        if (rec.done || rec.questions?.[name]) solvedQuestions += 1;
      });
    }

    const completedItems = doneChecklist + solvedQuestions;
    const isSkipped = !!rec.skipped;

    let pct = 0;
    if (!isSkipped) {
      if (rec.done) {
        pct = 100;
      } else if (totalItems > 0) {
        pct = Math.round((completedItems / totalItems) * 100);
      }
    }

    let status = "planned";
    if (isSkipped) status = "skipped";
    else if (pct >= 100 || rec.done) status = "done";
    else if (pct > 0) status = "partial";

    return {
      status,
      pct,
      isSkipped,
      skipType: rec.skipType || "Holiday",
      skipReason: rec.skipReason || "",
      doneChecklist,
      totalChecklist,
      solvedQuestions,
      totalQuestions,
      completedItems,
      totalItems,
      notes: rec.notes || "",
      hours: rec.hours || "",
      updatedAt: rec.updatedAt || "",
      record: rec
    };
  }

  function getEffectiveSchedule() {
    const user = getActiveUser();
    const base = window.APP_DATA?.schedule || [];
    const custom = user?.customSchedules || {};
    const removed = user?.removedDates || {};
    const map = new Map();
    base.forEach((item) => {
      if (!removed[item.date]) map.set(item.date, item);
    });
    Object.entries(custom).forEach(([date, item]) => {
      map.set(date, { ...item, date, isCustom: item.isCustom !== false });
    });
    return [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  function saveCustomSchedule(date, payload) {
    const user = getActiveUser();
    if (!user.customSchedules) user.customSchedules = {};
    if (user.removedDates && user.removedDates[date]) {
      delete user.removedDates[date];
    }
    user.customSchedules[date] = {
      ...payload,
      date,
      isCustom: true
    };
    saveStore(store);
  }

  function deleteCustomSchedule(date) {
    const user = getActiveUser();
    if (user.customSchedules && user.customSchedules[date]) {
      delete user.customSchedules[date];
      saveStore(store);
    }
  }

  function computeOverallStats() {
    const schedule = getEffectiveSchedule();
    let completedDays = 0;
    let partialDays = 0;
    let skippedDays = 0;
    let totalQuestions = 0;
    let solvedQuestions = 0;
    let dsaTotal = 0;
    let dsaDoneSum = 0;
    let fsTotal = 0;
    let fsDoneSum = 0;
    let activePctSum = 0;
    let streak = 0;
    let maxStreak = 0;

    const uniqueQuestionMap = new Map();

    schedule.forEach((item) => {
      const m = getDayMetrics(item.date, item);
      (item.questions || []).forEach((q) => {
        const qName = typeof q === "string" ? q : q.name;
        const norm = String(qName || "").replace(/^\d+\.\s*/, "").trim().toLowerCase();
        if (!norm) return;
        const isSolved = Boolean(m.record?.done || m.record?.questions?.[qName]);
        uniqueQuestionMap.set(norm, Boolean(uniqueQuestionMap.get(norm)) || isSolved);
      });

      if (m.isSkipped) {
        skippedDays += 1;
      } else {
        activePctSum += m.pct;
        if (m.status === "done") {
          completedDays += 1;
          streak += 1;
          if (streak > maxStreak) maxStreak = streak;
        } else {
          if (m.status === "partial") partialDays += 1;
          streak = 0;
        }
        if (item.phase === "DSA") {
          dsaTotal += 1;
          dsaDoneSum += m.pct;
        } else if (item.phase === "Full Stack") {
          fsTotal += 1;
          fsDoneSum += m.pct;
        }
      }
    });

    totalQuestions = uniqueQuestionMap.size;
    solvedQuestions = [...uniqueQuestionMap.values()].filter(Boolean).length;

    const activeDays = Math.max(0, schedule.length - skippedDays);
    const overallPct = activeDays > 0 ? Math.round(activePctSum / activeDays) : 0;
    const remainingDays = Math.max(0, activeDays - completedDays);

    return {
      totalScheduled: schedule.length,
      activeDays,
      completedDays,
      partialDays,
      skippedDays,
      remainingDays,
      overallPct,
      totalQuestions,
      solvedQuestions,
      dsaPct: dsaTotal > 0 ? Math.round(dsaDoneSum / dsaTotal) : 0,
      fullstackPct: fsTotal > 0 ? Math.round(fsDoneSum / fsTotal) : 0,
      maxStreak
    };
  }

  function createProfile({ name, role, pin }) {
    const cleanName = (name || "").trim();
    if (!cleanName) return { ok: false, error: "Please enter a display name." };
    const cleanPin = (pin || "").trim();
    const id = "user_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    const nextUser = {
      id,
      name: cleanName,
      role: (role || "Full-Stack Engineering Trainee").trim(),
      createdAt: new Date().toISOString(),
      days: {}
    };
    if (cleanPin) {
      nextUser.pinSalt = generatePinSalt();
      nextUser.pinHash = hashPin(cleanPin, nextUser.pinSalt);
    }
    store.users[id] = nextUser;
    store.activeUserId = id;
    saveStore(store);
    return { ok: true, user: store.users[id] };
  }

  function switchProfile(userId, pinAttempt = "") {
    const target = store.users[userId];
    if (!target) return { ok: false, error: "Profile not found." };
    if (target.pinHash) {
      if (hashPin(pinAttempt, target.pinSalt) !== target.pinHash) {
        return { ok: false, requiresPin: true, error: "Incorrect PIN for this profile." };
      }
    } else if (target.pin && target.pin !== pinAttempt) {
      return { ok: false, requiresPin: true, error: "Incorrect PIN for this profile." };
    }
    store.activeUserId = userId;
    saveStore(store);
    return { ok: true, user: target };
  }

  function deleteProfile(userId) {
    const ids = Object.keys(store.users);
    if (ids.length <= 1) return { ok: false, error: "At least one profile must remain." };
    delete store.users[userId];
    if (store.activeUserId === userId) {
      store.activeUserId = Object.keys(store.users)[0];
    }
    saveStore(store);
    return { ok: true };
  }

  function exportActiveProfile() {
    const user = JSON.parse(JSON.stringify(getActiveUser() || {}));
    delete user.pin;
    delete user.pinHash;
    delete user.pinSalt;
    return JSON.stringify({ exportedAt: new Date().toISOString(), profile: user }, null, 2);
  }

  function importProfileJson(jsonText) {
    try {
      const parsed = JSON.parse(jsonText);
      const profile = parsed.profile || parsed;
      if (!profile || typeof profile.days !== "object" || !profile.name) {
        return { ok: false, error: "Invalid profile backup JSON." };
      }
      const user = getActiveUser();
      user.days = profile.days;
      if (profile.customSchedules && typeof profile.customSchedules === "object") {
        user.customSchedules = profile.customSchedules;
      }
      if (profile.removedDates && typeof profile.removedDates === "object") {
        user.removedDates = profile.removedDates;
      }
      if (profile.certifications && typeof profile.certifications === "object") {
        user.certifications = profile.certifications;
      }
      if (profile.ranking && typeof profile.ranking === "object") {
        user.ranking = profile.ranking;
      }
      if (profile.role) user.role = profile.role;
      saveStore(store);
      return { ok: true };
    } catch (_) {
      return { ok: false, error: "Could not parse JSON file." };
    }
  }

  function addDaysIso(iso, n) {
    const d = new Date(iso + "T12:00:00Z");
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }

  function snapshotForUndo(user) {
    user.lastScheduleBackup = {
      savedAt: new Date().toISOString(),
      customSchedules: JSON.parse(JSON.stringify(user.customSchedules || {})),
      removedDates: JSON.parse(JSON.stringify(user.removedDates || {})),
      days: JSON.parse(JSON.stringify(user.days || {}))
    };
  }

  function hasRescheduleBackup() {
    return !!getActiveUser()?.lastScheduleBackup;
  }

  function undoLastReschedule() {
    const user = getActiveUser();
    if (!user?.lastScheduleBackup) return { ok: false, error: "Nothing to undo." };
    user.customSchedules = user.lastScheduleBackup.customSchedules || {};
    user.removedDates = user.lastScheduleBackup.removedDates || {};
    user.days = user.lastScheduleBackup.days || {};
    delete user.lastScheduleBackup;
    saveStore(store);
    return { ok: true };
  }

  function makeHolidayOverride(week, date, skipType, skipReason, noteText, shiftedTo = "", shiftedTitle = "") {
    const cleanReason = (skipReason || "").trim();
    const typeLabel = skipType || "Holiday";
    const title = cleanReason
      ? cleanReason.toLowerCase().includes(typeLabel.toLowerCase())
        ? cleanReason
        : `${cleanReason} · ${typeLabel}`
      : `Scheduled ${typeLabel}`;
    return {
      date,
      week,
      phase: "Holiday",
      isHoliday: true,
      isCustom: true,
      shiftedTo,
      shiftedTitle,
      title,
      topic: noteText || `${cleanReason || typeLabel} — study plan adjusted`,
      learn: `Marked as ${typeLabel}${cleanReason ? ` (${cleanReason})` : ""}. ${noteText || ""}`.trim(),
      checklist: [],
      questions: [],
      test: "Holiday / Off day",
      youtube: [],
      pdfs: [],
      blogs: []
    };
  }

  function buildMovedLesson(lesson, destDate) {
    const dow = new Date(destDate + "T12:00:00Z").getUTCDay();
    const orig = lesson.originalDate || lesson.date;
    const isBackHome = destDate === orig;
    return {
      ...JSON.parse(JSON.stringify(lesson)),
      date: destDate,
      originalDate: orig,
      isCustom: !isBackHome,
      isHoliday: false,
      shiftedFrom: isBackHome ? "" : orig,
      isWorkingSaturday: dow === 6,
      isWorkingSunday: dow === 0
    };
  }

  function shiftWeekFromDate(fromDate, skipType = "Holiday", skipReason = "") {
    const user = getActiveUser();
    const schedule = getEffectiveSchedule();
    const byDate = Object.fromEntries(schedule.map((x) => [x.date, x]));
    const startItem = byDate[fromDate];
    if (!startItem || startItem.isHoliday) {
      return { ok: false, error: "No active study plan on this date to shift." };
    }

    const weekNum = startItem.week;
    const itemsToShift = schedule.filter(
      (x) => x.week === weekNum && x.date >= fromDate && !x.isHoliday
    );
    if (!itemsToShift.length) {
      return { ok: false, error: "No remaining lessons in this week to shift." };
    }

    snapshotForUndo(user);
    if (!user.customSchedules) user.customSchedules = {};

    // Find next N available dates after fromDate that are not holidays or already user-skipped
    const targetDates = [];
    let cursor = fromDate;
    for (let guard = 0; guard < 21 && targetDates.length < itemsToShift.length; guard++) {
      cursor = addDaysIso(cursor, 1);
      const existing = byDate[cursor];
      const rec = user.days?.[cursor];
      if (existing?.isHoliday || rec?.skipped) continue;
      targetDates.push(cursor);
    }

    if (targetDates.length < itemsToShift.length) {
      return { ok: false, error: "Could not find enough available days to shift." };
    }

    const oldDaysSnapshot = JSON.parse(JSON.stringify(user.days || {}));

    // Place each shifted lesson onto its new date
    itemsToShift.forEach((lesson, idx) => {
      const destDate = targetDates[idx];
      user.customSchedules[destDate] = buildMovedLesson(lesson, destDate);
      // Carry over non-skip progress from lesson's previous date if present
      const prevRec = oldDaysSnapshot[lesson.date];
      if (prevRec && (prevRec.done || Object.keys(prevRec.checklist || {}).length || Object.keys(prevRec.questions || {}).length || prevRec.notes)) {
        user.days[destDate] = {
          ...prevRec,
          skipped: false
        };
      } else if (user.days[destDate]) {
        user.days[destDate].skipped = false;
      }
    });

    // Mark fromDate as a Holiday
    const summaryText = `Shifted Week ${weekNum} forward (${fromDate.slice(5)} → ${targetDates[0].slice(5)}..${targetDates[targetDates.length - 1].slice(5)})`;
    user.customSchedules[fromDate] = makeHolidayOverride(
      weekNum,
      fromDate,
      skipType,
      skipReason,
      summaryText,
      targetDates[0],
      startItem.title
    );
    user.days[fromDate] = {
      ...(user.days[fromDate] || {}),
      done: false,
      skipped: true,
      skipType: skipType || "Holiday",
      skipReason: skipReason || ""
    };

    saveStore(store);
    return { ok: true, shiftedCount: itemsToShift.length, lastTarget: targetDates[targetDates.length - 1] };
  }

  function moveDayToDate(fromDate, toDate, skipType = "Holiday", skipReason = "") {
    if (!toDate || toDate === fromDate) {
      return { ok: false, error: "Please choose a different target date." };
    }
    const user = getActiveUser();
    const schedule = getEffectiveSchedule();
    const byDate = Object.fromEntries(schedule.map((x) => [x.date, x]));
    const sourceItem = byDate[fromDate];
    if (!sourceItem || sourceItem.isHoliday) {
      return { ok: false, error: "No active study plan on this date to move." };
    }

    snapshotForUndo(user);
    if (!user.customSchedules) user.customSchedules = {};

    const oldRec = user.days?.[fromDate] ? JSON.parse(JSON.stringify(user.days[fromDate])) : null;

    user.customSchedules[toDate] = buildMovedLesson(sourceItem, toDate);

    if (oldRec && (oldRec.done || Object.keys(oldRec.checklist || {}).length || Object.keys(oldRec.questions || {}).length || oldRec.notes)) {
      user.days[toDate] = { ...oldRec, skipped: false };
    } else if (user.days[toDate]) {
      user.days[toDate].skipped = false;
    }

    user.customSchedules[fromDate] = makeHolidayOverride(
      sourceItem.week,
      fromDate,
      skipType,
      skipReason,
      `Study plan moved to ${toDate}`,
      toDate,
      sourceItem.title
    );
    user.days[fromDate] = {
      ...(user.days[fromDate] || {}),
      done: false,
      skipped: true,
      skipType: skipType || "Holiday",
      skipReason: skipReason || ""
    };

    saveStore(store);
    return { ok: true, toDate };
  }

  function removeHolidayOnly(holidayDate) {
    const user = getActiveUser();
    snapshotForUndo(user);
    if (!user.removedDates) user.removedDates = {};
    if (user.customSchedules && user.customSchedules[holidayDate]) {
      delete user.customSchedules[holidayDate];
    }
    user.removedDates[holidayDate] = true;
    if (user.days && user.days[holidayDate]) {
      user.days[holidayDate].skipped = false;
      user.days[holidayDate].skipReason = "";
    }
    saveStore(store);
    return { ok: true };
  }

  function findReclaimMakeupDay(schedule, holidayDate) {
    let cursorDate = holidayDate;
    let chosen = null;

    for (let guard = 0; guard < 10; guard++) {
      const nextMakeup = schedule.find(
        (x) => !x.isHoliday && (x.isWorkingSaturday || x.isWorkingSunday) && x.date > cursorDate
      );
      if (!nextMakeup) break;
      chosen = nextMakeup;

      // Check if the week on this makeup day still spills onto dates after nextMakeup.date
      const spillsFurther = schedule.some(
        (x) => !x.isHoliday && x.week === nextMakeup.week && x.date > nextMakeup.date
      );
      if (!spillsFurther) break;
      cursorDate = nextMakeup.date;
    }

    return chosen;
  }

  function reclaimHoliday(holidayDate) {
    const user = getActiveUser();
    const schedule = getEffectiveSchedule();
    const byDate = Object.fromEntries(schedule.map((x) => [x.date, x]));
    const holidayItem = byDate[holidayDate];
    if (!holidayItem || !holidayItem.isHoliday) {
      return { ok: false, error: "This date is not marked as a holiday." };
    }

    const makeupDay = findReclaimMakeupDay(schedule, holidayDate);
    if (!makeupDay) {
      return removeHolidayOnly(holidayDate);
    }

    const items = schedule.filter(
      (x) => !x.isHoliday && x.date > holidayDate && x.date <= makeupDay.date
    );
    if (!items.length) {
      return removeHolidayOnly(holidayDate);
    }

    snapshotForUndo(user);
    if (!user.customSchedules) user.customSchedules = {};
    if (!user.removedDates) user.removedDates = {};

    const oldDaysSnapshot = JSON.parse(JSON.stringify(user.days || {}));
    const destSlots = [holidayDate, ...items.slice(0, -1).map((x) => x.date)];

    items.forEach((lesson, idx) => {
      const destDate = destSlots[idx];
      delete user.removedDates[destDate];
      user.customSchedules[destDate] = buildMovedLesson(lesson, destDate);
      const prevRec = oldDaysSnapshot[lesson.date];
      if (prevRec && (prevRec.done || Object.keys(prevRec.checklist || {}).length || Object.keys(prevRec.questions || {}).length || prevRec.notes)) {
        user.days[destDate] = { ...prevRec, skipped: false };
      } else if (user.days[destDate]) {
        user.days[destDate].skipped = false;
      }
    });

    // Free up the makeup Saturday/Sunday
    delete user.customSchedules[makeupDay.date];
    user.removedDates[makeupDay.date] = true;
    if (user.days && user.days[makeupDay.date]) {
      delete user.days[makeupDay.date];
    }

    saveStore(store);
    return { ok: true, reclaimedDate: holidayDate, freedDate: makeupDay.date };
  }

  function getSundayPrepData(sundayDate) {
    const dow = new Date(sundayDate + "T12:00:00Z").getUTCDay();
    if (dow !== 0) return null;

    const schedule = getEffectiveSchedule();
    const tests = window.APP_DATA?.tests || [];
    const mondayDate = addDaysIso(sundayDate, 1);
    const weekStart = addDaysIso(sundayDate, -6);

    const prevWeekItems = schedule.filter(
      (x) => !x.isHoliday && x.date >= weekStart && x.date < sundayDate
    );

    // Find matching Monday assessment
    let nextTest = tests.find((t) => t.test_date === mondayDate);
    if (!nextTest && prevWeekItems.length) {
      const targetWeek = prevWeekItems[prevWeekItems.length - 1].week;
      nextTest = tests.find((t) => t.week === targetWeek);
    }

    // Special kickoff Sunday (2027-01-10) before Week 1 begins
    if (!prevWeekItems.length && sundayDate <= "2027-01-10") {
      return {
        sundayDate,
        mondayDate,
        week: 1,
        examTitle: "Week 1 Kickoff & Diagnostic Baseline (Mon, 11 Jan)",
        topics: [
          { title: "Java Setup & JDK/JRE/JVM", topic: "Install JDK, configure IDE/VS Code, compile & run HelloWorld.java" },
          { title: "Java Primitives & Control Flow", topic: "int/long/double/char/boolean, casting, if-else, switch, loops" },
          { title: "Methods & Basic OOP", topic: "Method overloading, pass-by-value, classes & constructors" },
          { title: "Array & Complexity Warmup", topic: "1D arrays, linear traversal, Big-O intuition" }
        ],
        checklist: [
          "Verify Java JDK compiles and runs cleanly from terminal / IDE",
          "Set up LeetCode account and GitHub repository for daily commits",
          "Review Java primitive types, loops, and method syntax",
          "Solve 2 warmup Easy array problems without hints",
          "Read Monday's Week 1 Day 1 schedule (starts 10:00 AM)"
        ],
        unsolvedQuestions: ["Running Sum of 1d Array", "Two Sum"],
        mockTests: [
          {
            name: "Diagnostic Java Syntax & Warmup Check",
            duration: "30 mins",
            focus: "Write even/odd, prime check, and array max from a blank file",
            url: "https://dev.java/learn/",
            sections: ["Compile & run 3 basic Java programs", "Trace time complexity of a simple loop"]
          },
          {
            name: "LeetCode Easy Warmup Set",
            duration: "45 mins",
            focus: "Running Sum of 1d Array, Concatenation of Array, Two Sum",
            url: "https://leetcode.com/problemset/",
            sections: ["Solve 2 Easy problems", "Write brute-force first, then optimize"]
          }
        ]
      };
    }

    const weekNum = nextTest?.week || prevWeekItems[prevWeekItems.length - 1]?.week || 1;
    const isDSA = prevWeekItems.some((x) => x.phase === "DSA") || weekNum <= 10;

    // Collect unsolved LeetCode questions from this week
    const unsolvedQuestions = [];
    prevWeekItems.forEach((day) => {
      const rec = getDayRecord(day.date);
      (day.questions || []).forEach((q) => {
        const name = typeof q === "string" ? q : q.name;
        if (!rec.done && !rec.questions?.[name]) {
          unsolvedQuestions.push(name);
        }
      });
    });

    const topics = prevWeekItems.map((x) => ({
      date: x.date,
      title: x.title,
      topic: x.topic,
      phase: x.phase
    }));

    const checklist = [
      `Revise all ${topics.length || 5} topics from Week ${weekNum} notes & error log`,
      isDSA
        ? `Rewrite Week ${weekNum} core Java templates from a blank file (no notes)`
        : `Rebuild Week ${weekNum} core feature/lab concept without copy-pasting`,
      unsolvedQuestions.length
        ? `Re-attempt ${Math.min(3, unsolvedQuestions.length)} unsolved/missed problems from this week`
        : "Re-solve 2 previously solved medium problems under a timer",
      `Complete 1 timed 70-mark mock test matching Monday's assessment format`,
      "Write complexity (Time & Space) and edge cases for every mock solution",
      "Light evening rest before Monday's 10:00 AM exam"
    ];

    const mockTests = [
      {
        name: nextTest?.title || `Week ${weekNum} Formal Mock Exam`,
        duration: "75 mins · 70 marks",
        focus: nextTest?.pass || "Minimum 50/70; explain complexity and trade-offs",
        url: isDSA ? "https://leetcode.com/contest/" : "https://developer.mozilla.org/",
        sections: nextTest?.sections || [
          "Concept recall questions (20 marks)",
          "Practical implementation without notes (30 marks)",
          "Debugging, edge cases & complexity analysis (20 marks)"
        ]
      },
      isDSA
        ? {
            name: `LeetCode Weekly / Biweekly Virtual Contest (Week ${weekNum} Drill)`,
            duration: "60 mins",
            focus: "Simulate exam pressure: 1 Easy + 1–2 Medium problems in Java without hints",
            url: "https://leetcode.com/contest/",
            sections: [
              "Q1 Easy: Target < 15 mins with O(n) or O(log n)",
              "Q2 Medium: State invariant, write brute force, then optimize"
            ]
          }
        : {
            name: `Week ${weekNum} Hands-On Build & Architecture Mock`,
            duration: "60 mins",
            focus: "Build a minimal working feature from scratch and explain trade-offs aloud",
            url: "https://react.dev/learn",
            sections: [
              "10-min recall quiz on key APIs and edge cases",
              "40-min clean implementation from empty files",
              "10-min debugging & architecture explanation"
            ]
          },
      {
        name: "Blank-File Template & Complexity Speed Test",
        duration: "30 mins",
        focus: isDSA
          ? "Reproduce this week's Java code templates from memory and state Time/Space Big-O"
          : "Reproduce this week's core patterns/configs and verify edge cases",
        url: isDSA
          ? "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2/"
          : "https://roadmap.sh/",
        sections: [
          "Write code without autocomplete or notes",
          "Dry-run with empty, single-element, and boundary inputs"
        ]
      }
    ];

    return {
      sundayDate,
      mondayDate,
      week: weekNum,
      examTitle: nextTest?.title || `Week ${weekNum} Monday Assessment`,
      topics,
      checklist,
      unsolvedQuestions,
      mockTests
    };
  }

  function resetScheduleOverrides() {
    const user = getActiveUser();
    snapshotForUndo(user);
    user.customSchedules = {};
    user.removedDates = {};
    saveStore(store);
    return { ok: true };
  }

  function getCertifications() {
    const user = getActiveUser();
    return user.certifications || {};
  }

  function updateCertification(certId, patch) {
    const user = getActiveUser();
    user.certifications = user.certifications || {};
    const prev = user.certifications[certId] || { earned: false, proofUrl: "", score: "", earnedAt: "" };
    const next = {
      ...prev,
      ...patch,
      updatedAt: new Date().toISOString()
    };
    if (next.earned && !next.earnedAt) {
      next.earnedAt = new Date().toISOString();
    } else if (!next.earned && patch.earned === false) {
      next.earnedAt = "";
    }
    user.certifications[certId] = next;
    saveStore(store);
    return next;
  }

  function resetCertifications() {
    const user = getActiveUser();
    user.certifications = {};
    saveStore(store);
    return {};
  }

  function getRankingState() {
    const user = getActiveUser();
    const def = {
      goldProjectDone: false,
      platinumDeployDone: false,
      diamondDefenceDone: false,
      substantialProjects: 0,
      verifiedDeployments: 0,
      mockInterviews: 0,
      techDocsCount: 0,
      passedAssessments: {}
    };
    return { ...def, ...(user.ranking || {}) };
  }

  function updateRankingState(patch) {
    const user = getActiveUser();
    const cur = getRankingState();
    user.ranking = {
      ...cur,
      ...patch,
      passedAssessments: {
        ...(cur.passedAssessments || {}),
        ...(patch.passedAssessments || {})
      }
    };
    // Keep gates aligned cleanly when user checks higher gates
    if (user.ranking.diamondDefenceDone) {
      user.ranking.platinumDeployDone = true;
      user.ranking.goldProjectDone = true;
    } else if (user.ranking.platinumDeployDone) {
      user.ranking.goldProjectDone = true;
    }
    saveStore(store);
    return user.ranking;
  }

  function computeRankingScore() {
    const user = getActiveUser();
    const stats = computeOverallStats();
    const rankState = getRankingState();
    const certMap = getCertifications();
    const certs = window.APP_DATA?.resources?.certifications || [];
    const schedule = getEffectiveSchedule();

    // 1. Verified Certificates & Badges (max 200 pts)
    let rawCertPts = 0;
    let earnedCertCount = 0;
    let priorityEarnedCount = 0;
    const priorityList = certs.filter((c) => c.priority13);
    certs.forEach((c) => {
      if (certMap[c.id]?.earned) {
        earnedCertCount += 1;
        rawCertPts += Number(c.points || 0);
        if (c.priority13) priorityEarnedCount += 1;
      }
    });
    const certsPts = Math.min(200, rawCertPts);

    // 2. DSA & Coding Challenges (max 150 pts @ 1 pt each)
    const dsaPts = Math.min(150, stats.solvedQuestions);

    // 3. Practical Projects (max 300 pts)
    let submittedBuilds = 0;
    schedule.forEach((item) => {
      const rec = user.days?.[item.date];
      if (!rec || rec.skipped) return;
      const sub = rec.submission;
      const hasSub = Boolean(
        sub &&
          ((sub.repoUrl || sub.githubUrl || "").trim() ||
            (sub.liveUrl || "").trim() ||
            (sub.files || []).length ||
            sub.submittedAt)
      );
      if (hasSub) submittedBuilds += 1;
    });
    const substantialCount = Math.max(
      Number(rankState.substantialProjects || 0),
      (rankState.goldProjectDone ? 1 : 0) + (rankState.platinumDeployDone ? 1 : 0) + (rankState.diamondDefenceDone ? 1 : 0)
    );
    const deploymentsCount = Math.max(Number(rankState.verifiedDeployments || 0), rankState.platinumDeployDone ? 1 : 0);
    const projectsPts = Math.min(
      300,
      Math.min(100, submittedBuilds * 10) + Math.min(160, substantialCount * 40) + Math.min(80, deploymentsCount * 20)
    );

    // 4. Technical Assessments (max 250 pts: 20 pts per weekly assessment + 10 pts per mock interview)
    const passedTestsCount = Object.values(rankState.passedAssessments || {}).filter(Boolean).length;
    const mockCount = Math.max(Number(rankState.mockInterviews || 0), rankState.diamondDefenceDone ? 1 : 0);
    const assessmentsPts = Math.min(250, Math.min(200, passedTestsCount * 20) + Math.min(50, mockCount * 10));

    // 5. GitHub, Documentation & Consistency (max 100 pts)
    const docsPts = Math.min(30, Number(rankState.techDocsCount || 0) * 5);
    const activityPts = Math.min(50, submittedBuilds * 5 + stats.completedDays);
    const streakPts = Math.min(20, stats.maxStreak * 4);
    const githubPts = Math.min(100, docsPts + activityPts + streakPts);

    const totalPts = Math.min(1000, projectsPts + assessmentsPts + certsPts + dsaPts + githubPts);

    const ranks = window.APP_DATA?.resources?.rankingSystem?.ranks || [
      { name: "Bronze Developer", min: 0, max: 199, summary: "Foundations completed. Basic coding and introductory credentials.", gate: "None" },
      { name: "Silver Developer", min: 200, max: 399, summary: "Can independently implement common frontend and backend features.", gate: "None" },
      { name: "Gold Developer", min: 400, max: 599, summary: "Can build and test complete applications with database integration.", gate: "Requires at least 1 completed Full-Stack project" },
      { name: "Platinum Developer", min: 600, max: 799, summary: "Can deploy, debug, secure and explain production-style applications.", gate: "Requires a deployed, tested project" },
      { name: "Diamond Developer", min: 800, max: 1000, summary: "Strong practical portfolio, verified credentials, technical assessments and interview readiness.", gate: "Requires a successful capstone defence & mock interview" }
    ];

    const gateUnlocked = {
      "Bronze Developer": true,
      "Silver Developer": true,
      "Gold Developer": Boolean(rankState.goldProjectDone),
      "Platinum Developer": Boolean(rankState.goldProjectDone && rankState.platinumDeployDone),
      "Diamond Developer": Boolean(rankState.goldProjectDone && rankState.platinumDeployDone && rankState.diamondDefenceDone)
    };

    const scoreTier = [...ranks].reverse().find((r) => totalPts >= r.min) || ranks[0];
    const unlockedTier = [...ranks].reverse().find((r) => totalPts >= r.min && gateUnlocked[r.name]) || ranks[0];
    const nextTier = ranks[ranks.indexOf(unlockedTier) + 1] || null;

    let blockedReason = "";
    if (scoreTier.name !== unlockedTier.name) {
      blockedReason = `Points qualify for ${scoreTier.name} (${scoreTier.min}+ pts), locked until gate met: ${scoreTier.gate}.`;
    }

    return {
      totalPts,
      maxPoints: 1000,
      breakdown: {
        projects: { pts: projectsPts, max: 300, submittedBuilds, substantialCount, deploymentsCount },
        assessments: { pts: assessmentsPts, max: 250, passedTestsCount, mockCount },
        certificates: { pts: certsPts, max: 200, rawCertPts, earnedCertCount, totalCerts: certs.length, priorityEarnedCount, priorityTotal: priorityList.length },
        dsa: { pts: dsaPts, max: 150, solvedQuestions: stats.solvedQuestions },
        github: { pts: githubPts, max: 100, docsCount: Number(rankState.techDocsCount || 0), maxStreak: stats.maxStreak }
      },
      rank: unlockedTier,
      scoreTier,
      nextRank: nextTier,
      gateUnlocked,
      blockedReason,
      rankState
    };
  }

  window.APP_STORAGE = {
    getActiveUser,
    localIsoDate,
    idbSaveFile,
    idbGetFile,
    idbDeleteFile,
    getAllUsers,
    getEffectiveSchedule,
    saveCustomSchedule,
    deleteCustomSchedule,
    shiftWeekFromDate,
    moveDayToDate,
    removeHolidayOnly,
    reclaimHoliday,
    findReclaimMakeupDay,
    resetScheduleOverrides,
    undoLastReschedule,
    hasRescheduleBackup,
    getSundayPrepData,
    getDayRecord,
    updateDayRecord,
    getCertifications,
    updateCertification,
    resetCertifications,
    getRankingState,
    updateRankingState,
    computeRankingScore,
    getDayMetrics,
    computeOverallStats,
    createProfile,
    switchProfile,
    deleteProfile,
    exportActiveProfile,
    importProfileJson
  };
})();
