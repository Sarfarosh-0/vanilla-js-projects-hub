(() => {
  const STORAGE_KEY = "habit-tracker:data";
  const LEGACY_V2_STORAGE_KEY = "cadence_habit_tracker_v2";
  const LEGACY_STORAGE_KEY = "cadence_habit_tracker_v1";
  const LEGACY_SAMPLE_IDS = new Set(["h_water", "h_read", "h_move", "h_focus"]);
  const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  // State
  let state = loadState();
  let weekOffset = 0; // 0 = current week, -1 = previous, +1 = next
  let selectedColor = "#10b981";
  let editingHabitId = null;
  let editColor = "#10b981";
  let inspectedDayIndex = null;

  // DOM Elements
  const weekRangeLabel = document.getElementById("weekRangeLabel");
  const todayWeekBtn = document.getElementById("todayWeekBtn");
  const prevWeekBtn = document.getElementById("prevWeekBtn");
  const nextWeekBtn = document.getElementById("nextWeekBtn");

  const overallPercent = document.getElementById("overallPercent");
  const overallProgressTrack = document.getElementById("overallProgressTrack");
  const overallProgressFill = document.getElementById("overallProgressFill");
  const overallCounts = document.getElementById("overallCounts");
  const goalsMetCount = document.getElementById("goalsMetCount");
  const dailyBars = document.getElementById("dailyBars");
  const bestDayLabel = document.getElementById("bestDayLabel");
  const activeHabitsCount = document.getElementById("activeHabitsCount");
  const todayCompletionStat = document.getElementById("todayCompletionStat");
  const topStreakStat = document.getElementById("topStreakStat");

  const habitForm = document.getElementById("habitForm");
  const habitNameInput = document.getElementById("habitNameInput");
  const habitGoalSelect = document.getElementById("habitGoalSelect");
  const colorPicker = document.getElementById("colorPicker");

  const habitTable = document.getElementById("habitTable");
  const tableHeaderRow = document.getElementById("tableHeaderRow");
  const habitTableBody = document.getElementById("habitTableBody");
  const habitTableFoot = document.getElementById("habitTableFoot");
  const mobileHabitList = document.getElementById("mobileHabitList");
  const emptyState = document.getElementById("emptyState");
  const storageStatus = document.getElementById("storageStatus");
  const gridCard = document.querySelector(".grid-card");

  const clearWeekBtn = document.getElementById("clearWeekBtn");

  const editDialog = document.getElementById("editDialog");
  const editHabitForm = document.getElementById("editHabitForm");
  const editHabitName = document.getElementById("editHabitName");
  const editHabitGoal = document.getElementById("editHabitGoal");
  const editColorPicker = document.getElementById("editColorPicker");
  const closeEditDialogBtn = document.getElementById("closeEditDialogBtn");
  const cancelEditBtn = document.getElementById("cancelEditBtn");
  const deleteFromDialogBtn = document.getElementById("deleteFromDialogBtn");

  // Date Utilities (Local timezone safe)
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getMondayOfWeek(offsetWeeks = 0) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const day = today.getDay(); // 0 = Sun, 1 = Mon ... 6 = Sat
    const diffToMonday = day === 0 ? -6 : 1 - day;
    const monday = new Date(today);
    monday.setDate(today.getDate() + diffToMonday + offsetWeeks * 7);
    return monday;
  }

  function getWeekDays(offsetWeeks = 0) {
    const monday = getMondayOfWeek(offsetWeeks);
    const todayKey = toDateKey(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const key = toDateKey(date);
      return {
        index: i,
        name: DAY_NAMES[i],
        date,
        key,
        dayNum: date.getDate(),
        isToday: key === todayKey
      };
    });
  }

  function formatWeekRange(days) {
    const first = days[0].date;
    const last = days[6].date;
    const sameMonth = first.getMonth() === last.getMonth();
    const sameYear = first.getFullYear() === last.getFullYear();

    const firstFmt = first.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric"
    });
    const lastFmt = last.toLocaleDateString(undefined, {
      month: sameMonth ? undefined : "short",
      day: "numeric",
      year: "numeric"
    });

    if (sameYear && sameMonth) {
      return `${firstFmt} – ${last.getDate()}, ${last.getFullYear()}`;
    }
    return `${firstFmt} – ${lastFmt}`;
  }

  // Persistence
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          habits: Array.isArray(parsed.habits) ? parsed.habits : [],
          completions: parsed.completions && typeof parsed.completions === "object" ? parsed.completions : {}
        };
      }

      // Move data saved under the pre-prefix v2 key to the scoped key, once
      // Corrupt or non-object values are skipped so the v1 check below still runs
      const legacyV2Raw = localStorage.getItem(LEGACY_V2_STORAGE_KEY);
      let v2 = null;
      try {
        v2 = JSON.parse(legacyV2Raw);
      } catch {
        v2 = null;
      }
      if (v2 && typeof v2 === "object") {
        const migratedV2 = {
          habits: Array.isArray(v2.habits) ? v2.habits : [],
          completions: v2.completions && typeof v2.completions === "object" ? v2.completions : {}
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedV2));
        localStorage.removeItem(LEGACY_V2_STORAGE_KEY);
        return migratedV2;
      }

      // Migrate any user-created habits from v1 while dropping seeded sample habits
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        const legacy = JSON.parse(legacyRaw);
        const habits = Array.isArray(legacy.habits)
          ? legacy.habits.filter((h) => h && !LEGACY_SAMPLE_IDS.has(h.id))
          : [];
        const completions = {};
        if (legacy.completions && typeof legacy.completions === "object") {
          habits.forEach((h) => {
            if (legacy.completions[h.id]) {
              completions[h.id] = legacy.completions[h.id];
            }
          });
        }
        const migrated = { habits, completions };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return migrated;
      }

      const empty = { habits: [], completions: {} };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(empty));
      return empty;
    } catch {
      return { habits: [], completions: {} };
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      flashSavedIndicator();
    } catch {
      storageStatus.textContent = "Storage unavailable";
    }
  }

  let saveTimer = null;
  function flashSavedIndicator() {
    storageStatus.innerHTML = '<span class="storage-dot"></span>Saved';
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      storageStatus.innerHTML = '<span class="storage-dot"></span>Saved locally';
    }, 1200);
  }

  // Helpers
  function isCompleted(habitId, dateKey) {
    return Boolean(state.completions[habitId]?.[dateKey]);
  }

  function toggleCompletion(habitId, dateKey) {
    if (!state.completions[habitId]) {
      state.completions[habitId] = {};
    }
    if (state.completions[habitId][dateKey]) {
      delete state.completions[habitId][dateKey];
    } else {
      state.completions[habitId][dateKey] = true;
    }
    saveState();
    render();
  }

  function computeHabitStreak(habitId) {
    const map = state.completions[habitId] || {};
    let streak = 0;
    const cursor = new Date();
    cursor.setHours(0, 0, 0, 0);

    // If today is not yet checked, allow streak to continue from yesterday
    if (!map[toDateKey(cursor)]) {
      cursor.setDate(cursor.getDate() - 1);
    }

    while (map[toDateKey(cursor)]) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function createHabit(name, goal, color) {
    const id = "h_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    state.habits.push({
      id,
      name: name.trim(),
      goal: Number(goal) || 7,
      color
    });
    saveState();
    render();
  }

  function updateHabit(id, name, goal, color) {
    const habit = state.habits.find((h) => h.id === id);
    if (!habit) return;
    habit.name = name.trim();
    habit.goal = Number(goal) || 7;
    habit.color = color;
    saveState();
    render();
  }

  function deleteHabit(id) {
    state.habits = state.habits.filter((h) => h.id !== id);
    delete state.completions[id];
    saveState();
    render();
  }

  function clearCurrentWeek(days) {
    const keys = new Set(days.map((d) => d.key));
    state.habits.forEach((habit) => {
      const map = state.completions[habit.id];
      if (!map) return;
      keys.forEach((k) => {
        delete map[k];
      });
    });
    saveState();
    render();
  }

  // Rendering
  function render() {
    const days = getWeekDays(weekOffset);
    weekRangeLabel.textContent = formatWeekRange(days);
    todayWeekBtn.hidden = weekOffset === 0;

    renderSummary(days);
    renderMatrix(days);
  }

  function renderSummary(days) {
    const habits = state.habits;
    const habitCount = habits.length;
    activeHabitsCount.textContent = String(habitCount);

    let totalDone = 0;
    let cappedDone = 0;
    let totalTarget = 0;
    let goalsMet = 0;
    let bestStreak = 0;

    const dailyCounts = days.map((day) => {
      let count = 0;
      habits.forEach((habit) => {
        if (isCompleted(habit.id, day.key)) count += 1;
      });
      return count;
    });

    habits.forEach((habit) => {
      let weekDone = 0;
      days.forEach((day) => {
        if (isCompleted(habit.id, day.key)) weekDone += 1;
      });
      totalDone += weekDone;
      cappedDone += Math.min(weekDone, habit.goal);
      totalTarget += habit.goal;
      if (weekDone >= habit.goal) goalsMet += 1;
      const streak = computeHabitStreak(habit.id);
      if (streak > bestStreak) bestStreak = streak;
    });

    const pct = totalTarget > 0 ? Math.min(100, Math.round((cappedDone / totalTarget) * 100)) : 0;
    overallPercent.textContent = `${pct}%`;
    overallProgressFill.style.width = `${pct}%`;
    overallProgressTrack.setAttribute("aria-valuenow", String(pct));
    overallCounts.textContent = `${totalDone} check-ins · ${totalTarget} goal`;
    goalsMetCount.textContent = `${goalsMet} ${goalsMet === 1 ? "goal" : "goals"} hit`;

    // Today stat
    const todayKey = toDateKey(new Date());
    const todayDone = habits.reduce((acc, h) => acc + (isCompleted(h.id, todayKey) ? 1 : 0), 0);
    todayCompletionStat.textContent = `${todayDone}/${habitCount}`;
    topStreakStat.textContent = `${bestStreak}d`;

    // Daily momentum bars
    dailyBars.innerHTML = "";
    let bestDayIdx = -1;
    let bestDayVal = 0;

    dailyCounts.forEach((count, idx) => {
      if (count > bestDayVal) {
        bestDayVal = count;
        bestDayIdx = idx;
      }

      const dayPct = habitCount > 0 ? Math.round((count / habitCount) * 100) : 0;
      const item = document.createElement("button");
      item.type = "button";
      item.className = `daily-bar-item${days[idx].isToday ? " is-today" : ""}${inspectedDayIndex === idx ? " is-selected" : ""}`;
      item.title = `${days[idx].name}: ${count}/${habitCount} (${dayPct}%)`;
      item.setAttribute("aria-label", `${days[idx].name}: ${count} of ${habitCount} completed`);

      const track = document.createElement("div");
      track.className = "daily-bar-track";

      const fill = document.createElement("div");
      fill.className = "daily-bar-fill";
      fill.style.height = `${dayPct}%`;

      const label = document.createElement("span");
      label.className = "daily-bar-label";
      label.textContent = days[idx].name.slice(0, 1);

      track.appendChild(fill);
      item.append(track, label);
      item.addEventListener("click", () => {
        inspectedDayIndex = inspectedDayIndex === idx ? null : idx;
        renderSummary(days);
      });
      dailyBars.appendChild(item);
    });

    if (inspectedDayIndex !== null && days[inspectedDayIndex]) {
      const d = days[inspectedDayIndex];
      const count = dailyCounts[inspectedDayIndex];
      bestDayLabel.textContent = `${d.name} ${d.dayNum}: ${count}/${habitCount}`;
    } else {
      bestDayLabel.textContent =
        bestDayIdx >= 0 && bestDayVal > 0
          ? `Best: ${days[bestDayIdx].name} (${bestDayVal}/${habitCount})`
          : "No check-ins";
    }
  }

  function buildHabitIdentity(habit) {
    const streak = computeHabitStreak(habit.id);
    const nameCell = document.createElement("div");
    nameCell.className = "habit-name-cell";

    const dot = document.createElement("span");
    dot.className = "habit-dot";
    dot.style.background = habit.color;

    const textWrap = document.createElement("div");
    textWrap.className = "habit-text-wrap";

    const nameEl = document.createElement("span");
    nameEl.className = "habit-name";
    nameEl.textContent = habit.name;

    const metaEl = document.createElement("span");
    metaEl.className = "habit-meta";
    metaEl.textContent = `Goal: ${habit.goal}d/wk${streak > 0 ? ` · ${streak}d streak` : ""}`;

    textWrap.append(nameEl, metaEl);
    nameCell.append(dot, textWrap);
    return nameCell;
  }

  function buildRowProgress(habit, weekDone) {
    const pct = Math.min(100, Math.round((weekDone / habit.goal) * 100));
    const goalMet = weekDone >= habit.goal;

    const progWrap = document.createElement("div");
    progWrap.className = "row-progress";
    progWrap.style.setProperty("--habit-color", habit.color);

    const progTop = document.createElement("div");
    progTop.className = "row-progress__top";

    const ratioSpan = document.createElement("span");
    ratioSpan.className = `row-progress__ratio${goalMet ? " is-goal-met" : ""}`;
    ratioSpan.textContent = `${weekDone}/${habit.goal} days`;

    const pctSpan = document.createElement("span");
    pctSpan.textContent = `${pct}%`;

    progTop.append(ratioSpan, pctSpan);

    const track = document.createElement("div");
    track.className = "progress-track";
    const fill = document.createElement("div");
    fill.className = "progress-fill";
    fill.style.width = `${pct}%`;
    track.appendChild(fill);

    progWrap.append(progTop, track);
    return progWrap;
  }

  function buildRowActions(habit) {
    const actWrap = document.createElement("div");
    actWrap.className = "row-actions";

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "row-action-btn";
    editBtn.title = "Edit habit";
    editBtn.setAttribute("aria-label", `Edit ${habit.name}`);
    editBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`;
    editBtn.addEventListener("click", () => openEditDialog(habit));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "row-action-btn row-action-btn--delete";
    delBtn.title = "Delete habit";
    delBtn.setAttribute("aria-label", `Delete ${habit.name}`);
    delBtn.innerHTML = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path></svg>`;
    delBtn.addEventListener("click", () => deleteHabit(habit.id));

    actWrap.append(editBtn, delBtn);
    return actWrap;
  }

  function renderMatrix(days) {
    const hasHabits = state.habits.length > 0;
    habitTable.hidden = !hasHabits;
    mobileHabitList.hidden = !hasHabits;
    emptyState.hidden = hasHabits;
    clearWeekBtn.disabled = !hasHabits;

    if (!hasHabits) {
      tableHeaderRow.innerHTML = "";
      habitTableBody.innerHTML = "";
      habitTableFoot.innerHTML = "";
      mobileHabitList.innerHTML = "";
      return;
    }

    // Desktop Table Header
    tableHeaderRow.innerHTML = "";
    const habitTh = document.createElement("th");
    habitTh.className = "col-habit";
    habitTh.textContent = "Habit";
    tableHeaderRow.appendChild(habitTh);

    days.forEach((day) => {
      const th = document.createElement("th");
      if (day.isToday) th.className = "day-col-today";
      th.innerHTML = `
        <div class="day-header">
          <span class="day-header__name">${day.name}</span>
          <span class="day-header__date">${day.dayNum}</span>
        </div>
      `;
      tableHeaderRow.appendChild(th);
    });

    const progTh = document.createElement("th");
    progTh.className = "col-progress";
    progTh.textContent = "Weekly Progress";
    tableHeaderRow.appendChild(progTh);

    const actTh = document.createElement("th");
    actTh.className = "col-actions";
    actTh.textContent = "";
    tableHeaderRow.appendChild(actTh);

    // Desktop Table Body & Mobile Cards
    habitTableBody.innerHTML = "";
    mobileHabitList.innerHTML = "";

    state.habits.forEach((habit) => {
      const tr = document.createElement("tr");
      tr.className = "habit-row";

      const nameTd = document.createElement("td");
      nameTd.className = "col-habit";
      nameTd.appendChild(buildHabitIdentity(habit));
      tr.appendChild(nameTd);

      const card = document.createElement("article");
      card.className = "mobile-habit-card";

      const cardHeader = document.createElement("div");
      cardHeader.className = "mobile-habit-card__header";
      cardHeader.append(buildHabitIdentity(habit), buildRowActions(habit));

      const mobileDaysGrid = document.createElement("div");
      mobileDaysGrid.className = "mobile-days-grid";

      let weekDone = 0;
      days.forEach((day) => {
        const checked = isCompleted(habit.id, day.key);
        if (checked) weekDone += 1;

        const ariaLabel = `${habit.name} on ${day.name} ${day.date.toLocaleDateString()}: ${checked ? "completed" : "not completed"}`;

        // Desktop cell
        const td = document.createElement("td");
        if (day.isToday) td.className = "day-col-today";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `check-cell-btn${checked ? " is-checked" : ""}`;
        btn.style.setProperty("--habit-color", habit.color);
        btn.setAttribute("aria-pressed", String(checked));
        btn.setAttribute("aria-label", ariaLabel);
        btn.innerHTML = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
        btn.addEventListener("click", () => toggleCompletion(habit.id, day.key));
        td.appendChild(btn);
        tr.appendChild(td);

        // Mobile day pill
        const mBtn = document.createElement("button");
        mBtn.type = "button";
        mBtn.className = `mobile-day-btn${checked ? " is-checked" : ""}${day.isToday ? " is-today" : ""}`;
        mBtn.style.setProperty("--habit-color", habit.color);
        mBtn.setAttribute("aria-pressed", String(checked));
        mBtn.setAttribute("aria-label", ariaLabel);
        mBtn.innerHTML = `
          <span class="mobile-day-btn__name">${day.name.slice(0, 1)}</span>
          <span class="mobile-day-btn__num">${day.dayNum}</span>
          <span class="mobile-day-btn__check" aria-hidden="true">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </span>
        `;
        mBtn.addEventListener("click", () => toggleCompletion(habit.id, day.key));
        mobileDaysGrid.appendChild(mBtn);
      });

      const progTd = document.createElement("td");
      progTd.className = "col-progress";
      progTd.appendChild(buildRowProgress(habit, weekDone));
      tr.appendChild(progTd);

      const actTd = document.createElement("td");
      actTd.className = "col-actions";
      actTd.appendChild(buildRowActions(habit));
      tr.appendChild(actTd);

      habitTableBody.appendChild(tr);

      card.append(cardHeader, mobileDaysGrid, buildRowProgress(habit, weekDone));
      mobileHabitList.appendChild(card);
    });

    const swipeHint = document.createElement("div");
    swipeHint.className = "mobile-swipe-hint";
    swipeHint.textContent = "Tap any day to check in · Swipe left or right to change weeks";
    mobileHabitList.appendChild(swipeHint);

    // Desktop Footer (Daily Totals)
    habitTableFoot.innerHTML = "";
    const footRow = document.createElement("tr");
    const footLabel = document.createElement("td");
    footLabel.className = "col-habit";
    footLabel.textContent = "Daily Total";
    footRow.appendChild(footLabel);

    const totalHabits = state.habits.length;
    days.forEach((day) => {
      const td = document.createElement("td");
      if (day.isToday) td.className = "day-col-today";
      const done = state.habits.reduce((acc, h) => acc + (isCompleted(h.id, day.key) ? 1 : 0), 0);
      const pill = document.createElement("span");
      pill.className = `day-total-pill${totalHabits > 0 && done === totalHabits ? " is-complete" : ""}`;
      pill.textContent = `${done}/${totalHabits}`;
      td.appendChild(pill);
      footRow.appendChild(td);
    });

    const spacer1 = document.createElement("td");
    const spacer2 = document.createElement("td");
    footRow.append(spacer1, spacer2);
    habitTableFoot.appendChild(footRow);
  }

  // Color picker binding helper
  function bindColorPicker(container, onSelect) {
    container.addEventListener("click", (e) => {
      const btn = e.target.closest(".color-swatch");
      if (!btn) return;
      const color = btn.dataset.color;
      setPickerColor(container, color);
      onSelect(color);
    });
  }

  function setPickerColor(container, color) {
    container.querySelectorAll(".color-swatch").forEach((swatch) => {
      const match = swatch.dataset.color === color;
      swatch.classList.toggle("is-selected", match);
      swatch.setAttribute("aria-checked", String(match));
    });
  }

  // Edit Dialog
  function openEditDialog(habit) {
    editingHabitId = habit.id;
    editHabitName.value = habit.name;
    editHabitGoal.value = String(habit.goal);
    editColor = habit.color;
    setPickerColor(editColorPicker, editColor);
    editDialog.showModal();
    editHabitName.focus();
  }

  function closeEditDialog() {
    editingHabitId = null;
    editDialog.close();
  }

  // Event Listeners
  bindColorPicker(colorPicker, (color) => {
    selectedColor = color;
  });

  bindColorPicker(editColorPicker, (color) => {
    editColor = color;
  });

  habitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = habitNameInput.value.trim();
    if (!name) return;
    createHabit(name, habitGoalSelect.value, selectedColor);
    habitNameInput.value = "";
    habitNameInput.focus();
  });

  prevWeekBtn.addEventListener("click", () => {
    weekOffset -= 1;
    inspectedDayIndex = null;
    render();
  });

  nextWeekBtn.addEventListener("click", () => {
    weekOffset += 1;
    inspectedDayIndex = null;
    render();
  });

  todayWeekBtn.addEventListener("click", () => {
    weekOffset = 0;
    inspectedDayIndex = null;
    render();
  });

  // Mobile horizontal swipe navigation on weekly grid
  let touchStartX = 0;
  let touchStartY = 0;
  gridCard.addEventListener(
    "touchstart",
    (e) => {
      if (e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  gridCard.addEventListener(
    "touchend",
    (e) => {
      if (e.changedTouches.length !== 1) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.6) {
        weekOffset += dx < 0 ? 1 : -1;
        inspectedDayIndex = null;
        render();
      }
    },
    { passive: true }
  );

  clearWeekBtn.addEventListener("click", () => {
    const days = getWeekDays(weekOffset);
    clearCurrentWeek(days);
  });

  editDialog.addEventListener("close", () => {
    editingHabitId = null;
  });

  editHabitForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!editingHabitId) return;
    const name = editHabitName.value.trim();
    if (!name) return;
    updateHabit(editingHabitId, name, editHabitGoal.value, editColor);
    closeEditDialog();
  });

  closeEditDialogBtn.addEventListener("click", closeEditDialog);
  cancelEditBtn.addEventListener("click", closeEditDialog);

  deleteFromDialogBtn.addEventListener("click", () => {
    if (!editingHabitId) return;
    const id = editingHabitId;
    closeEditDialog();
    deleteHabit(id);
  });

  // Initial Render
  render();
})();
