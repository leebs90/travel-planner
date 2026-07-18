/* 나만의 여행 플래너 — 순수 JS + localStorage */
(function () {
  "use strict";

  const STORAGE_KEY = "travelPlanner.v1";
  const CATEGORIES = ["교통", "숙박", "식비", "관광", "쇼핑", "기타"];
  const CAT_COLORS = {
    교통: "#2f6fed", 숙박: "#8b5cf6", 식비: "#f59e0b",
    관광: "#10b981", 쇼핑: "#ec4899", 기타: "#6b7280",
  };

  /* ---------- 상태 ---------- */
  let state = load();
  let currentTripId = null;
  let activeTab = "itinerary";

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : { trips: [] };
    } catch (e) {
      console.error("저장된 데이터를 읽지 못했습니다.", e);
      return { trips: [] };
    }
  }
  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
  function currentTrip() {
    return state.trips.find((t) => t.id === currentTripId) || null;
  }

  /* ---------- 유틸 ---------- */
  const won = (n) => "₩" + (Number(n) || 0).toLocaleString("ko-KR");

  function fmtDate(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T00:00:00");
    const days = ["일", "월", "화", "수", "목", "금", "토"];
    return `${d.getMonth() + 1}.${d.getDate()}(${days[d.getDay()]})`;
  }

  function eachDate(start, end) {
    const out = [];
    if (!start || !end) return out;
    const s = new Date(start + "T00:00:00");
    const e = new Date(end + "T00:00:00");
    if (e < s) return out;
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
      out.push(d.toISOString().slice(0, 10));
    }
    return out;
  }

  function nights(start, end) {
    const list = eachDate(start, end);
    if (!list.length) return "";
    const n = list.length - 1;
    return `${n}박 ${list.length}일`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
    );
  }

  /* ---------- 렌더링 ---------- */
  const listView = document.getElementById("tripListView");
  const detailView = document.getElementById("tripDetailView");

  function render() {
    if (currentTripId) {
      listView.hidden = true;
      detailView.hidden = false;
      renderDetail();
    } else {
      listView.hidden = false;
      detailView.hidden = true;
      renderTripList();
    }
  }

  function renderTripList() {
    const list = document.getElementById("tripList");
    const empty = document.getElementById("emptyTrips");
    const count = document.getElementById("tripCount");
    const trips = state.trips;

    count.textContent = trips.length ? `${trips.length}개` : "";
    empty.hidden = trips.length > 0;
    list.innerHTML = "";

    // 시작일 기준 정렬
    [...trips]
      .sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""))
      .forEach((t) => {
        const spent = (t.expenses || []).reduce((s, e) => s + Number(e.amount || 0), 0);
        const card = document.createElement("div");
        card.className = "trip-card";
        card.dataset.tripId = t.id;
        card.innerHTML = `
          <h3>${escapeHtml(t.name)}</h3>
          <div class="dest">${escapeHtml(t.destination || "여행지 미정")}</div>
          <div class="dates">${fmtDate(t.startDate)} – ${fmtDate(t.endDate)} · ${nights(t.startDate, t.endDate)}</div>
          <span class="badge">지출 ${won(spent)}</span>`;
        card.addEventListener("click", () => {
          currentTripId = t.id;
          activeTab = "itinerary";
          render();
        });
        list.appendChild(card);
      });
  }

  function renderDetail() {
    const t = currentTrip();
    if (!t) { currentTripId = null; return render(); }

    document.getElementById("detailName").textContent = t.name;
    document.getElementById("detailMeta").textContent =
      `${t.destination ? t.destination + " · " : ""}${fmtDate(t.startDate)} – ${fmtDate(t.endDate)} · ${nights(t.startDate, t.endDate)}`;

    // 탭 표시
    document.querySelectorAll(".tab").forEach((tab) =>
      tab.classList.toggle("active", tab.dataset.tab === activeTab)
    );
    document.getElementById("tab-itinerary").hidden = activeTab !== "itinerary";
    document.getElementById("tab-budget").hidden = activeTab !== "budget";

    if (activeTab === "itinerary") renderItinerary(t);
    else renderBudget(t);
  }

  function renderItinerary(t) {
    const container = document.getElementById("dayList");
    container.innerHTML = "";
    const dates = eachDate(t.startDate, t.endDate);

    if (!dates.length) {
      container.innerHTML = `<div class="empty"><p>여행 기간을 설정하면 날짜별 일정이 표시됩니다.</p></div>`;
      return;
    }

    dates.forEach((date, i) => {
      const items = (t.items || [])
        .filter((it) => it.date === date)
        .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

      const card = document.createElement("div");
      card.className = "day-card";

      const itemsHtml = items.length
        ? `<ul class="day-items">${items.map((it) => `
            <li class="day-item">
              <span class="time">${it.time || "–"}</span>
              <div class="body">
                <div class="place">${escapeHtml(it.place)}</div>
                ${it.memo ? `<div class="memo">${escapeHtml(it.memo)}</div>` : ""}
              </div>
              <div class="item-actions">
                <button class="icon-btn" data-edit-item="${it.id}">✏️</button>
                <button class="icon-btn" data-del-item="${it.id}">🗑️</button>
              </div>
            </li>`).join("")}</ul>`
        : `<div class="day-empty">등록된 일정이 없어요.</div>`;

      card.innerHTML = `
        <div class="day-head">
          <div class="day-title">Day ${i + 1}<small>${fmtDate(date)}</small></div>
        </div>
        ${itemsHtml}
        <div class="day-add">
          <button class="btn btn-ghost btn-sm" data-add-item="${date}">+ 일정 추가</button>
        </div>`;
      container.appendChild(card);
    });
  }

  function renderBudget(t) {
    const expenses = t.expenses || [];
    const spent = expenses.reduce((s, e) => s + Number(e.amount || 0), 0);
    const budget = Number(t.budget || 0);

    document.getElementById("budgetTotal").textContent = budget ? won(budget) : "미설정";
    document.getElementById("spentTotal").textContent = won(spent);

    const remainEl = document.getElementById("remainTotal");
    if (budget) {
      const remain = budget - spent;
      remainEl.textContent = won(remain);
      remainEl.classList.toggle("over", remain < 0);
    } else {
      remainEl.textContent = "-";
      remainEl.classList.remove("over");
    }

    // 카테고리별 막대
    const bars = document.getElementById("budgetBars");
    const byCat = {};
    CATEGORIES.forEach((c) => (byCat[c] = 0));
    expenses.forEach((e) => (byCat[e.category] = (byCat[e.category] || 0) + Number(e.amount || 0)));
    const maxCat = Math.max(1, ...Object.values(byCat));

    bars.innerHTML = CATEGORIES.filter((c) => byCat[c] > 0)
      .map((c) => {
        const pct = Math.round((byCat[c] / maxCat) * 100);
        const share = spent ? Math.round((byCat[c] / spent) * 100) : 0;
        return `<div class="cat-bar">
          <div class="cat-bar-head"><span>${c}</span><span>${won(byCat[c])} · ${share}%</span></div>
          <div class="cat-bar-track"><div class="cat-bar-fill" style="width:${pct}%;background:${CAT_COLORS[c]}"></div></div>
        </div>`;
      }).join("") || `<p class="muted">아직 지출 내역이 없어요.</p>`;

    // 지출 리스트
    const listEl = document.getElementById("expenseList");
    listEl.innerHTML = [...expenses]
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .map((e) => `
        <div class="expense-row">
          <span class="cat-tag" style="color:${CAT_COLORS[e.category]}">${escapeHtml(e.category)}</span>
          <div class="exp-body">
            <div class="exp-title">${escapeHtml(e.title)}</div>
            <div class="exp-sub">${e.date ? fmtDate(e.date) : ""}${e.memo ? " · " + escapeHtml(e.memo) : ""}</div>
          </div>
          <span class="exp-amount">${won(e.amount)}</span>
          <div class="item-actions">
            <button class="icon-btn" data-edit-exp="${e.id}">✏️</button>
            <button class="icon-btn" data-del-exp="${e.id}">🗑️</button>
          </div>
        </div>`).join("") || `<p class="muted">지출을 추가해 보세요.</p>`;
  }

  /* ---------- 모달 헬퍼 ---------- */
  function openModal(id) { document.getElementById(id).hidden = false; }
  function closeModals() {
    document.querySelectorAll(".modal").forEach((m) => (m.hidden = true));
  }

  /* ---------- 여행 생성/편집 ---------- */
  const tripForm = document.getElementById("tripForm");
  let editingTripId = null;

  function openTripModal(trip) {
    editingTripId = trip ? trip.id : null;
    document.getElementById("tripModalTitle").textContent = trip ? "여행 편집" : "새 여행";
    tripForm.name.value = trip?.name || "";
    tripForm.destination.value = trip?.destination || "";
    tripForm.startDate.value = trip?.startDate || "";
    tripForm.endDate.value = trip?.endDate || "";
    tripForm.budget.value = trip?.budget || "";
    openModal("tripModal");
    tripForm.name.focus();
  }

  tripForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = {
      name: tripForm.name.value.trim(),
      destination: tripForm.destination.value.trim(),
      startDate: tripForm.startDate.value,
      endDate: tripForm.endDate.value,
      budget: tripForm.budget.value ? Number(tripForm.budget.value) : 0,
    };
    if (data.endDate < data.startDate) {
      alert("종료일이 시작일보다 빠를 수 없어요.");
      return;
    }
    if (editingTripId) {
      Object.assign(currentTrip(), data);
    } else {
      const trip = { id: uid(), ...data, items: [], expenses: [] };
      state.trips.push(trip);
      currentTripId = trip.id;
    }
    save();
    closeModals();
    render();
  });

  /* ---------- 일정 항목 ---------- */
  const itemForm = document.getElementById("itemForm");

  function openItemModal(date, item) {
    document.getElementById("itemModalTitle").textContent = item ? "일정 편집" : "일정 추가";
    itemForm.date.value = date;
    itemForm.id.value = item?.id || "";
    itemForm.time.value = item?.time || "";
    itemForm.place.value = item?.place || "";
    itemForm.memo.value = item?.memo || "";
    openModal("itemModal");
    itemForm.place.focus();
  }

  itemForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = currentTrip();
    t.items = t.items || [];
    const data = {
      date: itemForm.date.value,
      time: itemForm.time.value,
      place: itemForm.place.value.trim(),
      memo: itemForm.memo.value.trim(),
    };
    const id = itemForm.id.value;
    if (id) {
      Object.assign(t.items.find((it) => it.id === id), data);
    } else {
      t.items.push({ id: uid(), ...data });
    }
    save();
    closeModals();
    renderDetail();
  });

  /* ---------- 지출 ---------- */
  const expenseForm = document.getElementById("expenseForm");

  function openExpenseModal(exp) {
    const t = currentTrip();
    document.getElementById("expenseModalTitle").textContent = exp ? "지출 편집" : "지출 추가";
    expenseForm.id.value = exp?.id || "";
    expenseForm.date.value = exp?.date || t.startDate || "";
    expenseForm.category.value = exp?.category || "식비";
    expenseForm.title.value = exp?.title || "";
    expenseForm.amount.value = exp?.amount || "";
    expenseForm.memo.value = exp?.memo || "";
    openModal("expenseModal");
    expenseForm.title.focus();
  }

  expenseForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const t = currentTrip();
    t.expenses = t.expenses || [];
    const data = {
      date: expenseForm.date.value,
      category: expenseForm.category.value,
      title: expenseForm.title.value.trim(),
      amount: Number(expenseForm.amount.value || 0),
      memo: expenseForm.memo.value.trim(),
    };
    const id = expenseForm.id.value;
    if (id) {
      Object.assign(t.expenses.find((x) => x.id === id), data);
    } else {
      t.expenses.push({ id: uid(), ...data });
    }
    save();
    closeModals();
    renderDetail();
  });

  /* ---------- 내보내기/가져오기 ---------- */
  function exportData() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "travel-planner-backup.json";
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const importInput = document.getElementById("importFile");
  importInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(reader.result);
        if (!data.trips) throw new Error("형식 오류");
        if (confirm("현재 데이터를 덮어씁니다. 계속할까요?")) {
          state = data;
          currentTripId = null;
          save();
          render();
        }
      } catch (err) {
        alert("가져오기에 실패했습니다: " + err.message);
      }
      importInput.value = "";
    };
    reader.readAsText(file);
  });

  /* ---------- 이벤트 위임 ---------- */
  document.getElementById("newTripBtn").addEventListener("click", () => openTripModal());

  document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-action]");
    if (el) {
      const action = el.dataset.action;
      if (action === "new-trip") openTripModal();
      else if (action === "back") { currentTripId = null; render(); }
      else if (action === "edit-trip") openTripModal(currentTrip());
      else if (action === "delete-trip") {
        if (confirm(`'${currentTrip().name}' 여행을 삭제할까요?`)) {
          state.trips = state.trips.filter((t) => t.id !== currentTripId);
          currentTripId = null;
          save();
          render();
        }
      }
      else if (action === "add-expense") openExpenseModal();
      else if (action === "close-modal") closeModals();
      else if (action === "export") exportData();
      else if (action === "import") importInput.click();
      return;
    }

    // 일정/지출 항목 버튼
    const t = currentTrip();
    if (t) {
      const addItem = e.target.closest("[data-add-item]");
      if (addItem) return openItemModal(addItem.dataset.addItem);

      const editItem = e.target.closest("[data-edit-item]");
      if (editItem) {
        const it = t.items.find((x) => x.id === editItem.dataset.editItem);
        return openItemModal(it.date, it);
      }
      const delItem = e.target.closest("[data-del-item]");
      if (delItem) {
        if (confirm("이 일정을 삭제할까요?")) {
          t.items = t.items.filter((x) => x.id !== delItem.dataset.delItem);
          save();
          renderDetail();
        }
        return;
      }
      const editExp = e.target.closest("[data-edit-exp]");
      if (editExp) return openExpenseModal(t.expenses.find((x) => x.id === editExp.dataset.editExp));

      const delExp = e.target.closest("[data-del-exp]");
      if (delExp) {
        if (confirm("이 지출을 삭제할까요?")) {
          t.expenses = t.expenses.filter((x) => x.id !== delExp.dataset.delExp);
          save();
          renderDetail();
        }
        return;
      }
    }
  });

  // 탭 전환
  document.querySelectorAll(".tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      activeTab = tab.dataset.tab;
      renderDetail();
    });
  });

  // 모달 바깥 클릭 시 닫기
  document.querySelectorAll(".modal").forEach((m) => {
    m.addEventListener("click", (e) => { if (e.target === m) closeModals(); });
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModals(); });

  /* ---------- 시작 ---------- */
  render();
})();
