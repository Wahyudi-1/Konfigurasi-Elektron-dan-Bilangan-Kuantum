(function (global) {
  "use strict";

  var STORAGE_KEY = "lab_maya_konfigurasi_elektron_v1";

  var STEPS = [
    { id: "cover", label: "Laman Muka" },
    { id: "panduan", label: "Teori & Panduan" },
    { id: "simulasi", label: "Simulasi" },
    { id: "lkpd", label: "LKPD & Evaluasi" },
    { id: "kreator", label: "Kreator" }
  ];

  var OBSERVATION_HEADERS = [
    "No",
    "Unsur (Z)",
    "Konfigurasi Elektron",
    "Orbital Valensi / Dipilih",
    "Bilangan Kuantum (n, l, m, s)",
    "Status Aturan"
  ];

  var DEFAULT_REFLECTIONS = [
    {
      id: "r1",
      question: "Mengapa subkulit 4s diisi lebih dahulu daripada 3d menurut aturan Aufbau? Berikan contoh unsurnya dari hasil percobaanmu.",
      answer: ""
    },
    {
      id: "r2",
      question: "Bandingkan konfigurasi Aufbau dasar dan kondisi stabil eksperimen pada Cr (Z = 24) atau Cu (Z = 29). Mengapa hal itu terjadi?",
      answer: ""
    },
    {
      id: "r3",
      question: "Jelaskan peran keempat bilangan kuantum (n, l, m, s) dalam menentukan posisi elektron pada salah satu unsur yang kamu catat.",
      answer: ""
    }
  ];

  var DEFAULT_QUIZ = [
    {
      id: "q1",
      prompt: "Menurut aturan Aufbau, setelah subkulit 3p terisi penuh, elektron berikutnya akan mengisi subkulit...",
      options: [
        "3d karena kulit n = 3 harus dituntaskan dulu",
        "4s karena nilai (n + l) = 4 lebih kecil dari 3d (n + l = 5)",
        "4p karena energinya paling rendah",
        "4d karena berbentuk empat lobus"
      ],
      correctIndex: 1,
      explanation: "Subkulit 4s memiliki n + l = 4 + 0 = 4, lebih rendah dibanding 3d (3 + 2 = 5), sehingga 4s diisi terlebih dahulu."
    },
    {
      id: "q2",
      prompt: "Pengisian elektron subkulit 2p untuk atom Nitrogen (Z = 7) yang memenuhi kaidah Hund dan larangan Pauli adalah...",
      options: [
        "Satu kotak berisi dua panah searah (\u2191\u2191), satu kotak \u2191",
        "Satu kotak berisi pasangan (\u2191\u2193), satu kotak \u2191, satu kotak kosong",
        "Tiga kotak masing-masing berisi satu panah searah (\u2191 | \u2191 | \u2191)",
        "Satu kotak berisi tiga elektron (\u2191\u2193\u2191)"
      ],
      correctIndex: 2,
      explanation: "Kaidah Hund mengharuskan setiap kotak orbital setara diisi satu elektron dengan spin sejajar sebelum berpasangan."
    },
    {
      id: "q3",
      prompt: "Bilangan kuantum untuk elektron terakhir (ke-26) pada atom Besi Fe (Z = 26, konfigurasi [Ar] 4s\u00b2 3d\u2076) adalah...",
      options: [
        "n = 3, l = 2, m = -2, s = -1/2",
        "n = 3, l = 2, m = +2, s = +1/2",
        "n = 4, l = 0, m = 0, s = -1/2",
        "n = 3, l = 1, m = -1, s = +1/2"
      ],
      correctIndex: 0,
      explanation: "Pada 3d\u2076, lima elektron pertama mengisi m = -2, -1, 0, +1, +2 (spin +1/2), lalu elektron ke-6 berpasangan di m = -2 dengan spin -1/2."
    },
    {
      id: "q4",
      prompt: "Konfigurasi elektron kondisi dasar paling stabil untuk atom Kromium Cr (Z = 24) adalah...",
      options: [
        "[Ar] 4s\u00b2 3d\u2074",
        "[Ar] 4s\u00b9 3d\u2075",
        "[Ar] 4s\u2070 3d\u2076",
        "[Ar] 3d\u2076 4p\u2070"
      ],
      correctIndex: 1,
      explanation: "Cr mengalami perpindahan 1 elektron dari 4s ke 3d agar kedua subkulit setengah penuh ([Ar] 4s\u00b9 3d\u2075) yang lebih stabil."
    },
    {
      id: "q5",
      prompt: "Elektron terakhir suatu atom berada pada posisi n = 3, l = 1, m = 0, s = -1/2. Nomor atom (Z) unsur tersebut adalah...",
      options: [
        "14 (Si)",
        "15 (P)",
        "16 (S)",
        "17 (Cl)"
      ],
      correctIndex: 3,
      explanation: "n = 3, l = 1 berarti subkulit 3p. Tiga elektron pertama mengisi m = -1, 0, +1 (+1/2); elektron ke-4 di m = -1 (-1/2); elektron ke-5 di m = 0 (-1/2). Jadi 3p\u2075 \u2192 Z = 17 (Cl)."
    }
  ];

  var state = {
    currentStepIndex: 0,
    subPageIndex: {
      panduan: 0,
      lkpd: 0
    },
    simulation: {
      z: 6,
      mode: "build",
      missionIndex: 0,
      selectedSpin: "up",
      notation: "full",
      useStabilityRule: true
    },
    observationHeaders: OBSERVATION_HEADERS.slice(),
    observations: [],
    reflections: DEFAULT_REFLECTIONS.map(function (r) {
      return { id: r.id, question: r.question, answer: r.answer };
    }),
    quizQuestions: DEFAULT_QUIZ,
    quizAnswers: {},
    studentName: "",
    groupName: "",
    audioMuted: false
  };

  var confirmCallback = null;
  var resizeTimer = null;

  function escapeHtml(text) {
    var safe = text == null ? "" : String(text);
    return safe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeSave(key, data) {
    try {
      global.localStorage.setItem(key, JSON.stringify(data));
    } catch (_) {}
  }

  function safeLoad(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (_) {
      return fallback;
    }
  }

  function saveState() {
    var payload = {
      observations: state.observations,
      reflections: state.reflections.map(function (r) {
        return { id: r.id, answer: r.answer };
      }),
      quizAnswers: state.quizAnswers,
      studentName: state.studentName,
      groupName: state.groupName,
      audioMuted: state.audioMuted
    };
    safeSave(STORAGE_KEY, payload);
  }

  function loadPersistedState() {
    var saved = safeLoad(STORAGE_KEY, null);
    if (!saved || typeof saved !== "object") return;

    if (Array.isArray(saved.observations)) {
      state.observations = saved.observations.filter(function (row) {
        return Array.isArray(row) && row.length === OBSERVATION_HEADERS.length;
      });
    }
    if (Array.isArray(saved.reflections)) {
      for (var i = 0; i < state.reflections.length; i++) {
        for (var j = 0; j < saved.reflections.length; j++) {
          if (saved.reflections[j] && saved.reflections[j].id === state.reflections[i].id) {
            state.reflections[i].answer = String(saved.reflections[j].answer || "");
          }
        }
      }
    }
    if (saved.quizAnswers && typeof saved.quizAnswers === "object") {
      state.quizAnswers = saved.quizAnswers;
    }
    if (typeof saved.studentName === "string") {
      state.studentName = saved.studentName;
    }
    if (typeof saved.groupName === "string") {
      state.groupName = saved.groupName;
    }
    if (typeof saved.audioMuted === "boolean") {
      state.audioMuted = saved.audioMuted;
    }
  }

  function playSfx(kind) {
    if (global.LabAudio && typeof global.LabAudio.play === "function") {
      global.LabAudio.play(kind);
    }
  }

  function fitStage16x9() {
    var stage = document.getElementById("lab-stage");
    if (!stage) return;

    var vw = document.documentElement.clientWidth || global.innerWidth || 1280;
    var vh = document.documentElement.clientHeight || global.innerHeight || 720;
    var isNarrowPortrait = vw < 640 && vh > vw;

    if (isNarrowPortrait) {
      stage.classList.add("is-compact-portrait");
      stage.style.width = vw + "px";
      stage.style.height = vh + "px";
      stage.style.fontSize = Math.max(12, Math.min(16, vw / 28)).toFixed(2) + "px";
    } else {
      stage.classList.remove("is-compact-portrait");
      var targetRatio = 16 / 9;
      var stageW = vw;
      var stageH = stageW / targetRatio;

      if (stageH > vh) {
        stageH = vh;
        stageW = stageH * targetRatio;
      }

      stage.style.width = Math.floor(stageW) + "px";
      stage.style.height = Math.floor(stageH) + "px";
      /* ~16px pada 1280x720 | ~24px pada 1920x1080 (IFP 75") | ~48px pada 3840x2160 */
      var baseFont = Math.max(11, Math.min(48, stageW / 80));
      stage.style.fontSize = baseFont.toFixed(2) + "px";
    }

    if (global.LabSim && typeof global.LabSim.resize === "function") {
      global.LabSim.resize();
    }
  }

  function resizeHiDpiCanvas(canvas, drawCallback) {
    if (!canvas || !canvas.parentNode) return null;
    var rect = canvas.parentNode.getBoundingClientRect();
    var cssW = Math.floor(rect.width);
    var cssH = Math.floor(rect.height);
    if (cssW <= 0 || cssH <= 0) return null;

    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var targetW = Math.round(cssW * dpr);
    var targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    var ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (typeof drawCallback === "function") {
        drawCallback(ctx, cssW, cssH);
      }
    }
    return { ctx: ctx, width: cssW, height: cssH, dpr: dpr };
  }

  function renderSubPage(screenEl, targetIndex) {
    if (!screenEl) return;
    var pages = screenEl.querySelectorAll("[data-subpage]");
    if (pages.length === 0) return;

    var clamped = Math.max(0, Math.min(targetIndex, pages.length - 1));
    var screenId = screenEl.getAttribute("data-screen");
    state.subPageIndex[screenId] = clamped;

    for (var i = 0; i < pages.length; i++) {
      pages[i].hidden = i !== clamped;
    }

    var indicator = screenEl.querySelector("[data-page-indicator]");
    if (indicator) {
      indicator.textContent = "Halaman " + (clamped + 1) + " dari " + pages.length;
    }

    var prevBtn = screenEl.querySelector("[data-page-prev]");
    var nextBtn = screenEl.querySelector("[data-page-next]");
    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextBtn) nextBtn.disabled = clamped === pages.length - 1;
  }

  function goToStep(stepId) {
    var index = -1;
    for (var i = 0; i < STEPS.length; i++) {
      if (STEPS[i].id === stepId) {
        index = i;
        break;
      }
    }
    if (index === -1) return;

    state.currentStepIndex = index;
    var screens = document.querySelectorAll("[data-screen]");
    for (var j = 0; j < screens.length; j++) {
      var el = screens[j];
      var isActive = el.getAttribute("data-screen") === stepId;
      el.hidden = !isActive;
      if (isActive) {
        renderSubPage(el, state.subPageIndex[stepId] || 0);
      }
    }

    var navButtons = document.querySelectorAll(".step-pill[data-goto-step]");
    for (var k = 0; k < navButtons.length; k++) {
      if (navButtons[k].getAttribute("data-goto-step") === stepId) {
        navButtons[k].classList.add("is-active");
        navButtons[k].setAttribute("aria-current", "step");
      } else {
        navButtons[k].classList.remove("is-active");
        navButtons[k].removeAttribute("aria-current");
      }
    }

    var progressText = document.getElementById("progress-label");
    if (progressText) {
      progressText.textContent = "Langkah " + (index + 1) + " dari " + STEPS.length + ": " + STEPS[index].label;
    }

    var stepPrev = document.getElementById("btn-step-prev");
    var stepNext = document.getElementById("btn-step-next");
    if (stepPrev) stepPrev.disabled = index === 0;
    if (stepNext) stepNext.disabled = index === STEPS.length - 1;

    if (stepId === "simulasi" && global.LabSim && typeof global.LabSim.resize === "function") {
      setTimeout(function () {
        global.LabSim.resize();
      }, 0);
    }
    if (stepId === "lkpd" && global.LabLkpd && typeof global.LabLkpd.renderTable === "function") {
      global.LabLkpd.renderTable();
    }
  }

  function recordObservation(rowData) {
    var nextNo = String(state.observations.length + 1);
    var row;

    if (Array.isArray(rowData)) {
      row = [
        nextNo,
        String(rowData[1] || "-"),
        String(rowData[2] || "-"),
        String(rowData[3] || "-"),
        String(rowData[4] || "-"),
        String(rowData[5] || "-")
      ];
    } else if (rowData && typeof rowData === "object") {
      row = [
        nextNo,
        String(rowData.element || "-"),
        String(rowData.config || "-"),
        String(rowData.orbital || "-"),
        String(rowData.quantum || "-"),
        String(rowData.status || "-")
      ];
    } else {
      return state.observations.length;
    }

    state.observations.push(row);
    saveState();

    if (global.LabLkpd && typeof global.LabLkpd.renderTable === "function") {
      global.LabLkpd.renderTable();
    }
    return state.observations.length;
  }

  function removeObservation(index) {
    if (index < 0 || index >= state.observations.length) return;
    state.observations.splice(index, 1);
    for (var i = 0; i < state.observations.length; i++) {
      state.observations[i][0] = String(i + 1);
    }
    saveState();
    if (global.LabLkpd && typeof global.LabLkpd.renderTable === "function") {
      global.LabLkpd.renderTable();
    }
  }

  function getSimSnapshot() {
    if (global.LabSim && typeof global.LabSim.getSnapshot === "function") {
      return global.LabSim.getSnapshot();
    }
    return null;
  }

  function setStatus(target, message, tone) {
    var elements = [];
    if (typeof target === "string") {
      if (target.charAt(0) === "." || target.charAt(0) === "#") {
        var found = document.querySelectorAll(target);
        for (var i = 0; i < found.length; i++) elements.push(found[i]);
      } else {
        var byId = document.getElementById(target);
        if (byId) elements.push(byId);
      }
    } else if (target && target.nodeType === 1) {
      elements.push(target);
    }

    for (var j = 0; j < elements.length; j++) {
      var el = elements[j];
      el.textContent = message == null ? "" : String(message);
      el.classList.remove("is-ok", "is-warn", "is-err");
      if (tone === "ok") el.classList.add("is-ok");
      else if (tone === "warn") el.classList.add("is-warn");
      else if (tone === "err") el.classList.add("is-err");
    }
  }

  function showConfirm(message, onConfirm) {
    var modal = document.getElementById("inline-modal");
    var msgEl = document.getElementById("inline-modal-message");
    if (!modal || !msgEl) return;

    confirmCallback = typeof onConfirm === "function" ? onConfirm : null;
    msgEl.textContent = String(message || "Lanjutkan tindakan ini?");
    modal.hidden = false;

    var confirmBtn = document.getElementById("btn-modal-confirm");
    if (confirmBtn && typeof confirmBtn.focus === "function") {
      confirmBtn.focus();
    }
  }

  function hideConfirm() {
    var modal = document.getElementById("inline-modal");
    if (modal) modal.hidden = true;
    confirmCallback = null;
  }

  function syncAudioButton() {
    var btn = document.getElementById("btn-audio-toggle");
    if (!btn) return;
    btn.setAttribute("aria-pressed", state.audioMuted ? "true" : "false");
    var label = btn.querySelector(".util-label");
    if (label) {
      label.textContent = state.audioMuted ? "Bisu" : "Suara";
    }
    if (global.LabAudio && typeof global.LabAudio.setMuted === "function") {
      global.LabAudio.setMuted(state.audioMuted);
    }
  }

  function setupFullscreenButton() {
    var btn = document.getElementById("btn-fullscreen");
    if (!btn) return;

    var root = document.documentElement;
    var supported = Boolean(
      document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      root.requestFullscreen ||
      root.webkitRequestFullscreen
    );

    if (!supported) {
      btn.hidden = true;
      return;
    }

    function updateLabel() {
      var active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      var lbl = btn.querySelector(".util-label");
      if (lbl) lbl.textContent = active ? "Keluar" : "Penuh";
    }

    btn.addEventListener("click", function () {
      playSfx("click");
      try {
        var active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        if (!active) {
          var target = document.getElementById("lab-stage") || root;
          if (target.requestFullscreen) {
            var p = target.requestFullscreen();
            if (p && typeof p.catch === "function") p.catch(function () {});
          } else if (target.webkitRequestFullscreen) {
            target.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            var p2 = document.exitFullscreen();
            if (p2 && typeof p2.catch === "function") p2.catch(function () {});
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      } catch (_) {
        btn.hidden = true;
      }
    });

    document.addEventListener("fullscreenchange", updateLabel);
    document.addEventListener("webkitfullscreenchange", updateLabel);
  }

  function bindNavigationEvents() {
    var gotoBtns = document.querySelectorAll("[data-goto-step]");
    for (var i = 0; i < gotoBtns.length; i++) {
      gotoBtns[i].addEventListener("click", function () {
        playSfx("click");
        goToStep(this.getAttribute("data-goto-step"));
      });
    }

    var prevEdge = document.getElementById("btn-step-prev");
    var nextEdge = document.getElementById("btn-step-next");
    if (prevEdge) {
      prevEdge.addEventListener("click", function () {
        if (state.currentStepIndex > 0) {
          playSfx("click");
          goToStep(STEPS[state.currentStepIndex - 1].id);
        }
      });
    }
    if (nextEdge) {
      nextEdge.addEventListener("click", function () {
        if (state.currentStepIndex < STEPS.length - 1) {
          playSfx("click");
          goToStep(STEPS[state.currentStepIndex + 1].id);
        }
      });
    }

    var screens = document.querySelectorAll("[data-screen]");
    for (var j = 0; j < screens.length; j++) {
      (function (screenEl) {
        var screenId = screenEl.getAttribute("data-screen");
        var prevBtn = screenEl.querySelector("[data-page-prev]");
        var nextBtn = screenEl.querySelector("[data-page-next]");
        if (prevBtn) {
          prevBtn.addEventListener("click", function () {
            playSfx("click");
            renderSubPage(screenEl, (state.subPageIndex[screenId] || 0) - 1);
          });
        }
        if (nextBtn) {
          nextBtn.addEventListener("click", function () {
            playSfx("click");
            renderSubPage(screenEl, (state.subPageIndex[screenId] || 0) + 1);
          });
        }
      })(screens[j]);
    }

    var audioBtn = document.getElementById("btn-audio-toggle");
    if (audioBtn) {
      audioBtn.addEventListener("click", function () {
        state.audioMuted = !state.audioMuted;
        syncAudioButton();
        saveState();
        if (!state.audioMuted) playSfx("click");
      });
    }

    var cancelModal = document.getElementById("btn-modal-cancel");
    var confirmModal = document.getElementById("btn-modal-confirm");
    if (cancelModal) {
      cancelModal.addEventListener("click", function () {
        playSfx("click");
        hideConfirm();
      });
    }
    if (confirmModal) {
      confirmModal.addEventListener("click", function () {
        var cb = confirmCallback;
        hideConfirm();
        playSfx("click");
        if (cb) cb();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        var modal = document.getElementById("inline-modal");
        if (modal && !modal.hidden) hideConfirm();
      }
    });
  }

  function auditNoOverflow() {
    var issues = [];
    var targets = document.querySelectorAll(
      ".stage-body, .screen, .subpage, .sim-workspace, .sim-control-panel, .lkpd-panel"
    );
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (el.hidden || el.offsetParent === null) continue;
      if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) {
        issues.push({
          id: el.id || el.getAttribute("data-screen") || el.getAttribute("data-subpage") || el.className,
          overflowY: el.scrollHeight - el.clientHeight,
          overflowX: el.scrollWidth - el.clientWidth
        });
      }
    }
    return issues;
  }

  function scheduleResize() {
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      fitStage16x9();
    }, 40);
  }

  function init() {
    loadPersistedState();
    syncAudioButton();
    setupFullscreenButton();
    bindNavigationEvents();
    fitStage16x9();

    if (global.LabSim && typeof global.LabSim.init === "function") {
      global.LabSim.init();
    }
    if (global.LabLkpd && typeof global.LabLkpd.init === "function") {
      global.LabLkpd.init();
    }

    goToStep("cover");

    global.addEventListener("resize", scheduleResize);
    global.addEventListener("orientationchange", scheduleResize);
  }

  global.LabApp = {
    STORAGE_KEY: STORAGE_KEY,
    STEPS: STEPS,
    state: state,
    fitStage16x9: fitStage16x9,
    resizeHiDpiCanvas: resizeHiDpiCanvas,
    goToStep: goToStep,
    renderSubPage: renderSubPage,
    recordObservation: recordObservation,
    removeObservation: removeObservation,
    getSimSnapshot: getSimSnapshot,
    saveState: saveState,
    showConfirm: showConfirm,
    hideConfirm: hideConfirm,
    setStatus: setStatus,
    auditNoOverflow: auditNoOverflow,
    escapeHtml: escapeHtml,
    safeSave: safeSave,
    safeLoad: safeLoad
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
