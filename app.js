(() => {
  const STORAGE_KEY_STATE = "haming_studio_state_v1";
  const STORAGE_KEY_FB = "haming_studio_fb_config_v1";

  const DEFAULT_STATE = {
    agents: [
      { id: "pickle", name: "라떼 (피클)", short: "라떼(피클)", badge: "ㄹ", avatarClass: "pickle", status: "working", role: "총괄 실장 · 청약/공모전/일정", room: "events" },
      { id: "muse", name: "뮤즈 (Muse)", short: "뮤즈", badge: "M", avatarClass: "muse", status: "done", role: "콘텐츠 · 인스타/릴스/제휴", room: "content" },
      { id: "claude", name: "클로드 (Claude)", short: "클로드", badge: "C", avatarClass: "claude", status: "working", role: "웹소설 집필·교정 파트너", room: "content" }
    ],
    messages: [
      {
        id: "m1",
        senderId: "pickle",
        senderName: "라떼 (피클)",
        badge: "ㄹ",
        avatarClass: "pickle",
        text: "12/17 공모전·이벤트 8건 대리 응모 완료! (누적 60건) · 맥미니 M6·M4 최저가 감시(1시간 주기)랑 프리라움 코치 통화/등원 문자 알림도 걸어 뒀어요.",
        time: "오후 2:08"
      },
      {
        id: "m2",
        senderId: "pickle",
        senderName: "라떼 (피클)",
        badge: "ㄹ",
        avatarClass: "pickle",
        text: "《사막에 떨어진 경리가 거상이 되었다》 7~8화 검수 완료! 9화 라힘 창고 대치 씬 + 10화 정산의 밤 엔딩 훅 대기 중입니다.",
        time: "오후 2:10"
      },
      {
        id: "m3",
        senderId: "muse",
        senderName: "뮤즈 (Muse)",
        badge: "M",
        avatarClass: "muse",
        text: "대표님, 하밍 스튜디오 오픈 축하드려요! 연동 완료되면 여기서 인스타·콘텐츠 협업 메모 바로 이어받을게요.",
        time: "오후 2:25"
      }
    ],
    tasks: {
      ceo: [
        { id: "t-ceo-1", title: "웹소설 《사막에 떨어진 경리가 거상이 되었다》 투고처 선택", owner: "대표(민영)", due: "진행 중", done: false },
        { id: "t-ceo-2", title: "와이즈만 서포터즈 '와이맘 17기' 지원서 제출", owner: "대표(민영)", due: "12/18(금) 마감", done: false },
        { id: "t-ceo-3", title: "국립항공박물관 방문 날짜·체험 확정", owner: "대표(민영)", due: "대기 중", done: false }
      ],
      content: [
        { id: "t-con-1", title: "웹소설 1~5화 수정 포인트 반영 (2화 화폐 단위·오타 3곳)", owner: "클로드 · 라떼", due: "투고 전", done: false },
        { id: "t-con-2", title: "웹소설 7~8화 검수 및 경영 중심 로판 노선 확정", owner: "라떼 (피클)", due: "오늘 완료", done: true },
        { id: "t-con-3", title: "네이버 블로그 공개 RSS 진단 (블로그 ID 입력 대기)", owner: "라떼 · 뮤즈", due: "대기 중", done: false }
      ],
      events: [
        { id: "t-evt-1", title: "12/17 공모전·이벤트 8건 대리 응모 완료 (누적 60건)", owner: "라떼 (피클)", due: "오늘 완료", done: true },
        { id: "t-evt-2", title: "서울·하남(교산 S-1 포함) 청약 1시간 주기 감시", owner: "라떼 (피클)", due: "상시 가동", done: false },
        { id: "t-evt-3", title: "맥미니 M6·M4 (16GB·1TB) 최저가 알림 감시", owner: "라떼 (피클)", due: "상시 가동", done: false }
      ],
      life: [
        { id: "t-lif-1", title: "승민이 일간신문 6호 · 영자신문 4호 발행 완료", owner: "라떼 (피클)", due: "매일 07:40", done: true },
        { id: "t-lif-2", title: "프리라움 수영 코치 선생님 통화 (오늘 20:00 알림)", owner: "라떼 (피클)", due: "오늘 20:00", done: false },
        { id: "t-lif-3", title: "프리라움 수영장 재등록 (12/18 09:00) · 등원 문자 (13:00)", owner: "라떼 (피클)", due: "내일", done: false }
      ]
    }
  };

  let state = loadLocalState();
  let activeSenderId = "ceo";
  let db = null;
  let isLiveFirebase = false;

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_STATE);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          agents: parsed.agents || DEFAULT_STATE.agents,
          messages: parsed.messages || DEFAULT_STATE.messages,
          tasks: parsed.tasks || DEFAULT_STATE.tasks
        };
      }
    } catch (_) {}
    return structuredClone(DEFAULT_STATE);
  }

  function saveLocalState() {
    try {
      localStorage.setItem(STORAGE_KEY_STATE, JSON.stringify(state));
    } catch (_) {}
  }

  function getFirebaseConfig() {
    if (window.HAMING_FIREBASE_CONFIG && window.HAMING_FIREBASE_CONFIG.apiKey) {
      return window.HAMING_FIREBASE_CONFIG;
    }
    try {
      const saved = localStorage.getItem(STORAGE_KEY_FB);
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return null;
  }

  function formatNowKorean() {
    const d = new Date();
    let h = d.getHours();
    const m = String(d.getMinutes()).padStart(2, "0");
    const ap = h >= 12 ? "오후" : "오전";
    h = h % 12 || 12;
    return `${ap} ${h}:${m}`;
  }

  function initFirebaseIfConfigured() {
    const cfg = getFirebaseConfig();
    const syncPill = document.getElementById("syncStatusPill");
    const syncText = document.getElementById("syncStatusText");

    if (!cfg || !window.firebase) {
      isLiveFirebase = false;
      syncPill.classList.remove("live");
      syncText.textContent = "로컬 모드";
      return;
    }

    try {
      if (!firebase.apps.length) {
        firebase.initializeApp(cfg);
      }
      db = firebase.database();
      isLiveFirebase = true;
      syncPill.classList.add("live");
      syncText.textContent = "Firebase 실시간";

      const rootRef = db.ref("haming_studio");
      rootRef.once("value", (snap) => {
        if (!snap.exists()) {
          rootRef.set(state);
        }
      });

      rootRef.on("value", (snap) => {
        const val = snap.val();
        if (!val) return;
        state = {
          agents: Array.isArray(val.agents) ? val.agents : Object.values(val.agents || DEFAULT_STATE.agents),
          messages: Array.isArray(val.messages) ? val.messages : Object.values(val.messages || DEFAULT_STATE.messages),
          tasks: val.tasks || DEFAULT_STATE.tasks
        };
        renderAll();
      });
    } catch (err) {
      console.error(err);
      isLiveFirebase = false;
      syncPill.classList.remove("live");
      syncText.textContent = "연결 오류";
    }
  }

  function persistState() {
    saveLocalState();
    if (isLiveFirebase && db) {
      db.ref("haming_studio").set(state);
    }
  }

  function renderStatus() {
    const workingCount = state.agents.filter((a) => a.status === "working").length;
    const totalAi = state.agents.length;
    const allTasks = Object.values(state.tasks).flat();
    const ceoPending = (state.tasks.ceo || []).filter((t) => !t.done).length;

    document.getElementById("aiCountText").textContent = totalAi;
    document.getElementById("totalMemberCount").textContent = totalAi + 1;
    document.getElementById("channelMemberCount").textContent = totalAi + 1;
    document.getElementById("kpiWorking").textContent = `${workingCount}/${totalAi}`;
    document.getElementById("kpiTodayTasks").textContent = allTasks.length;
    document.getElementById("kpiMyTurn").textContent = ceoPending;
    document.getElementById("kpiMemoCount").textContent = state.messages.length;

    const pillsEl = document.getElementById("agentPills");
    pillsEl.innerHTML = "";
    state.agents.forEach((agent) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `agent-pill ${agent.status === "done" ? "done" : ""}`;
      const dotClass = agent.status === "working" ? "green" : "pink";
      const statusLabel = agent.status === "working" ? "일하는 중" : "완료";
      btn.innerHTML = `<span class="dot ${dotClass}"></span><span>${escapeHtml(agent.name)} · ${statusLabel}</span>`;
      btn.addEventListener("click", () => {
        agent.status = agent.status === "working" ? "done" : "working";
        persistState();
        renderAll();
      });
      pillsEl.appendChild(btn);
    });
  }

  function renderSenders() {
    const row = document.getElementById("senderRow");
    row.innerHTML = "";
    const senders = [
      { id: "ceo", label: "대표(나)" },
      ...state.agents.map((a) => ({ id: a.id, label: a.short }))
    ];
    senders.forEach((s) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `sender-pill ${activeSenderId === s.id ? "active" : ""}`;
      btn.textContent = s.label;
      btn.addEventListener("click", () => {
        activeSenderId = s.id;
        renderSenders();
      });
      row.appendChild(btn);
    });
  }

  function renderMessages() {
    const feed = document.getElementById("chatFeed");
    feed.innerHTML = `<div class="date-divider">오늘 · ${new Date().getMonth() + 1}월 ${new Date().getDate()}일</div>`;
    state.messages.forEach((m) => {
      const row = document.createElement("div");
      row.className = `msg-row ${m.senderId === "ceo" ? "is-ceo" : ""}`;
      row.innerHTML = `
        <div class="msg-avatar ${escapeHtml(m.avatarClass || "")}">${escapeHtml(m.badge || "A")}</div>
        <div class="msg-body">
          <div class="msg-sender">${escapeHtml(m.senderName)}</div>
          <div class="msg-bubble">${escapeHtml(m.text)}</div>
          <div class="msg-time">${escapeHtml(m.time || "")}</div>
        </div>
      `;
      feed.appendChild(row);
    });
    feed.scrollTop = feed.scrollHeight;
  }

  function renderFloorPlan() {
    const rooms = [
      { key: "ceo", title: "👑 대표실", badge: "결정 대기" },
      { key: "content", title: "✍️ 콘텐츠팀", badge: "웹소설·블로그" },
      { key: "events", title: "🏆 이벤트·청약실", badge: "공모전·줍줍" },
      { key: "life", title: "🧸 아이들·살림실", badge: "신문·학원·수영" }
    ];
    const grid = document.getElementById("floorGrid");
    grid.innerHTML = "";

    rooms.forEach((r) => {
      const box = document.createElement("div");
      box.className = "room-box";
      const roomAgents = state.agents.filter((a) => a.room === r.key);
      const roomTasks = (state.tasks[r.key] || []).filter((t) => !t.done);

      let desksHtml = "";
      if (r.key === "ceo") {
        desksHtml += `
          <div class="desk-item">
            <div class="desk-who"><span class="dot green"></span> 대표 하민영</div>
            <div>총괄 의사결정 · 대기 ${roomTasks.length}건</div>
          </div>
        `;
      }
      roomAgents.forEach((a) => {
        desksHtml += `
          <div class="desk-item">
            <div class="desk-who"><span class="dot ${a.status === "working" ? "green" : "pink"}"></span> ${escapeHtml(a.name)}</div>
            <div>${escapeHtml(a.role)}</div>
          </div>
        `;
      });
      if (!desksHtml) {
        desksHtml = `<div class="desk-item">라떼(피클) 전담 관리 구역 · 진행 중 ${roomTasks.length}건</div>`;
      }

      box.innerHTML = `
        <div class="room-title-row">
          <span>${r.title}</span>
          <span class="room-badge">${r.badge}</span>
        </div>
        <div class="desk-list">${desksHtml}</div>
      `;
      grid.appendChild(box);
    });
  }

  function renderDepartment(key, containerId, title, subtitle) {
    const el = document.getElementById(containerId);
    const list = state.tasks[key] || [];
    el.innerHTML = `
      <div class="panel-head">
        <h3>${title}</h3>
        <p class="panel-sub">${subtitle}</p>
      </div>
      <div class="task-list" id="tasklist-${key}"></div>
    `;
    const listEl = el.querySelector(`#tasklist-${key}`);
    list.forEach((t) => {
      const item = document.createElement("div");
      item.className = `task-item ${t.done ? "done" : ""}`;
      item.innerHTML = `
        <div class="task-check">${t.done ? "✓" : ""}</div>
        <div>
          <div class="task-title">${escapeHtml(t.title)}</div>
          <div class="task-meta">${escapeHtml(t.owner)} · ${escapeHtml(t.due)}</div>
        </div>
      `;
      item.addEventListener("click", () => {
        t.done = !t.done;
        persistState();
        renderAll();
      });
      listEl.appendChild(item);
    });
  }

  function renderAll() {
    renderStatus();
    renderSenders();
    renderMessages();
    renderFloorPlan();
    renderDepartment("ceo", "dept-ceo", "👑 대표실", "대표님(민영님)의 결정이 필요한 안건이에요");
    renderDepartment("content", "dept-content", "✍️ 콘텐츠팀", "로판 웹소설 집필·블로그·네이버 클립");
    renderDepartment("events", "dept-events", "🏆 이벤트·청약", "공모전 대리 응모·서울/하남 청약·최저가 감시");
    renderDepartment("life", "dept-life", "🧸 아이들·살림", "승민이 신문·학원·수영장·생활 루틴");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-panel").forEach((p) => {
        const match = p.id === `panel-${tab}`;
        p.hidden = !match;
        p.classList.toggle("active", match);
      });
    });
  });

  // Chat submit
  document.getElementById("chatForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("chatInput");
    const text = input.value.trim();
    if (!text) return;

    let sender = { id: "ceo", name: "대표 하민영", badge: "민", avatarClass: "ceo" };
    if (activeSenderId !== "ceo") {
      const found = state.agents.find((a) => a.id === activeSenderId);
      if (found) {
        sender = { id: found.id, name: found.name, badge: found.badge, avatarClass: found.avatarClass };
      }
    }

    state.messages.push({
      id: "m-" + Date.now(),
      senderId: sender.id,
      senderName: sender.name,
      badge: sender.badge,
      avatarClass: sender.avatarClass,
      text,
      time: formatNowKorean()
    });
    input.value = "";
    persistState();
    renderAll();
  });

  document.querySelectorAll(".quick-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      const input = document.getElementById("chatInput");
      input.value = chip.dataset.quick;
      input.focus();
    });
  });

  // Modals
  document.getElementById("openSyncModalBtn").addEventListener("click", () => {
    document.getElementById("syncModalHint").textContent = "";
    document.getElementById("syncModal").hidden = false;
  });

  document.getElementById("openInviteModalBtn").addEventListener("click", () => {
    document.getElementById("inviteModal").hidden = false;
  });

  document.querySelectorAll("[data-close]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById(btn.dataset.close).hidden = true;
    });
  });

  document.getElementById("saveFirebaseBtn").addEventListener("click", () => {
    const raw = document.getElementById("firebaseConfigInput").value.trim();
    const hint = document.getElementById("syncModalHint");
    try {
      // Allow both JSON and JS object literal style
      const normalized = raw
        .replace(/const\s+\w+\s*=\s*/, "")
        .replace(/;$/, "")
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const cfg = JSON.parse(normalized);
      if (!cfg.apiKey || !cfg.databaseURL) {
        hint.textContent = "apiKey와 databaseURL이 모두 포함되어야 실시간 DB가 연결돼요.";
        return;
      }
      localStorage.setItem(STORAGE_KEY_FB, JSON.stringify(cfg));
      document.getElementById("syncModal").hidden = true;
      initFirebaseIfConfigured();
    } catch (_) {
      hint.textContent = "설정 형식을 확인해 주세요. (firebaseConfig 전체를 복사해 넣어 주세요)";
    }
  });

  document.getElementById("resetFirebaseBtn").addEventListener("click", () => {
    localStorage.removeItem(STORAGE_KEY_FB);
    document.getElementById("syncModal").hidden = true;
    initFirebaseIfConfigured();
  });

  document.getElementById("confirmInviteBtn").addEventListener("click", () => {
    const name = document.getElementById("newAiName").value.trim();
    const role = document.getElementById("newAiRole").value.trim() || "협업 지원";
    const badge = document.getElementById("newAiBadge").value.trim() || (name[0] || "A");
    if (!name) return;

    state.agents.push({
      id: "ai-" + Date.now(),
      name,
      short: name.split(" ")[0],
      badge,
      avatarClass: "",
      status: "working",
      role,
      room: "content"
    });
    document.getElementById("newAiName").value = "";
    document.getElementById("newAiRole").value = "";
    document.getElementById("newAiBadge").value = "";
    document.getElementById("inviteModal").hidden = true;
    persistState();
    renderAll();
  });

  renderAll();
  initFirebaseIfConfigured();
})();
