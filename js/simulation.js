(function (global) {
  "use strict";

  var SUPERSCRIPTS = {
    "0": "\u2070",
    "1": "\u00b9",
    "2": "\u00b2",
    "3": "\u00b3",
    "4": "\u2074",
    "5": "\u2075",
    "6": "\u2076",
    "7": "\u2077",
    "8": "\u2078",
    "9": "\u2079"
  };

  var ELEMENTS = [
    null,
    { z: 1, sym: "H", name: "Hidrogen" },
    { z: 2, sym: "He", name: "Helium" },
    { z: 3, sym: "Li", name: "Litium" },
    { z: 4, sym: "Be", name: "Berilium" },
    { z: 5, sym: "B", name: "Boron" },
    { z: 6, sym: "C", name: "Karbon" },
    { z: 7, sym: "N", name: "Nitrogen" },
    { z: 8, sym: "O", name: "Oksigen" },
    { z: 9, sym: "F", name: "Fluor" },
    { z: 10, sym: "Ne", name: "Neon" },
    { z: 11, sym: "Na", name: "Natrium" },
    { z: 12, sym: "Mg", name: "Magnesium" },
    { z: 13, sym: "Al", name: "Aluminium" },
    { z: 14, sym: "Si", name: "Silikon" },
    { z: 15, sym: "P", name: "Fosfor" },
    { z: 16, sym: "S", name: "Belerang" },
    { z: 17, sym: "Cl", name: "Klor" },
    { z: 18, sym: "Ar", name: "Argon" },
    { z: 19, sym: "K", name: "Kalium" },
    { z: 20, sym: "Ca", name: "Kalsium" },
    { z: 21, sym: "Sc", name: "Skandium" },
    { z: 22, sym: "Ti", name: "Titanium" },
    { z: 23, sym: "V", name: "Vanadium" },
    { z: 24, sym: "Cr", name: "Kromium" },
    { z: 25, sym: "Mn", name: "Mangan" },
    { z: 26, sym: "Fe", name: "Besi" },
    { z: 27, sym: "Co", name: "Kobalt" },
    { z: 28, sym: "Ni", name: "Nikel" },
    { z: 29, sym: "Cu", name: "Tembaga" },
    { z: 30, sym: "Zn", name: "Seng" },
    { z: 31, sym: "Ga", name: "Galium" },
    { z: 32, sym: "Ge", name: "Germanium" },
    { z: 33, sym: "As", name: "Arsen" },
    { z: 34, sym: "Se", name: "Selenium" },
    { z: 35, sym: "Br", name: "Brom" },
    { z: 36, sym: "Kr", name: "Kripton" }
  ];

  /* Urutan tingkat energi Aufbau: (n + l) terkecil, lalu n terkecil */
  var SUBSHELLS = [
    { label: "1s", n: 1, l: 0, subChar: "s", count: 1, mList: [0] },
    { label: "2s", n: 2, l: 0, subChar: "s", count: 1, mList: [0] },
    { label: "2p", n: 2, l: 1, subChar: "p", count: 3, mList: [-1, 0, 1] },
    { label: "3s", n: 3, l: 0, subChar: "s", count: 1, mList: [0] },
    { label: "3p", n: 3, l: 1, subChar: "p", count: 3, mList: [-1, 0, 1] },
    { label: "4s", n: 4, l: 0, subChar: "s", count: 1, mList: [0] },
    { label: "3d", n: 3, l: 2, subChar: "d", count: 5, mList: [-2, -1, 0, 1, 2] },
    { label: "4p", n: 4, l: 1, subChar: "p", count: 3, mList: [-1, 0, 1] }
  ];

  var MISSIONS = [
    {
      index: 0,
      z: 19,
      prefillCount: 18,
      requireStable: false,
      shortTitle: "Misi 1: K (Z=19)",
      instruction: "Misi 1 — Silang energi 4s vs 3d! Subkulit 1s–3p sudah terisi (18 e\u207b). Masukkan elektron ke-19 ke subkulit berenergi lebih rendah."
    },
    {
      index: 1,
      z: 26,
      prefillCount: 20,
      requireStable: false,
      shortTitle: "Misi 2: Fe (Z=26)",
      instruction: "Misi 2 — Kaidah Hund pada 3d\u2076! Subkulit 1s–4s sudah terisi (20 e\u207b). Tempatkan 6 elektron ke 3d: isi 5 spin \u2191 sejajar dulu, baru 1 pasangan \u2193."
    },
    {
      index: 2,
      z: 24,
      prefillCount: 18,
      requireStable: true,
      shortTitle: "Misi 3: Cr (Z=24)",
      instruction: "Misi 3 — Kestabilan Cr! Subkulit 1s–3p sudah terisi (18 e\u207b). Susun 6 elektron terakhir menjadi setengah penuh stabil: 4s\u00b9 dan 3d\u2075 (semua spin \u2191)."
    }
  ];

  var canvas = null;
  var boxes = [];
  var layoutInfo = { width: 0, height: 0 };
  var selectedRef = null;
  var hoverBoxIdx = -1;
  var shakeBoxIdx = -1;
  var shakeUntil = 0;
  var ruleStatus = {
    aufbau: { tone: "ok", text: "Aufbau \u2713" },
    pauli: { tone: "ok", text: "Pauli \u2713" },
    hund: { tone: "ok", text: "Hund \u2713" }
  };
  var feedbackText = "Ketuk atau seret token \u2191/\u2193 ke kotak orbital untuk mencoba aturan Aufbau, Pauli, dan Hund.";
  var feedbackTone = "";
  var autofillQueue = [];
  var autofillTimer = 0;
  var autofillLastTime = 0;
  var rafId = null;
  var missionDoneFlags = [false, false, false];
  var lastTapBoxIdx = -1;
  var lastTapTime = 0;
  var dragGhost = null;
  var activeDrag = null;
  var ignoreNextSpinClick = false;
  var initialized = false;

  function buildBoxes() {
    boxes = [];
    for (var s = 0; s < SUBSHELLS.length; s++) {
      var sub = SUBSHELLS[s];
      for (var i = 0; i < sub.count; i++) {
        boxes.push({
          idx: boxes.length,
          subIdx: s,
          label: sub.label,
          n: sub.n,
          l: sub.l,
          subChar: sub.subChar,
          m: sub.mList[i],
          boxLocalIdx: i,
          electrons: [],
          x: 0,
          y: 0,
          w: 48,
          h: 48
        });
      }
    }
  }

  function toSuperscript(num) {
    var str = String(num);
    var out = "";
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      out += SUPERSCRIPTS[ch] || ch;
    }
    return out;
  }

  function formatM(m) {
    return m > 0 ? "+" + m : String(m);
  }

  function getSimState() {
    return global.LabApp.state.simulation;
  }

  function playSfx(kind) {
    if (global.LabAudio && typeof global.LabAudio.play === "function") {
      global.LabAudio.play(kind);
    }
  }

  function getElementInfo(z) {
    return ELEMENTS[z] || ELEMENTS[1];
  }

  function getExpectedSubshellCounts(z, useStable) {
    var counts = [0, 0, 0, 0, 0, 0, 0, 0];
    var rem = z;
    for (var s = 0; s < SUBSHELLS.length && rem > 0; s++) {
      var cap = SUBSHELLS[s].count * 2;
      var fill = Math.min(cap, rem);
      counts[s] = fill;
      rem -= fill;
    }
    if (useStable) {
      if (z === 24) {
        counts[5] = 1; /* 4s1 */
        counts[6] = 5; /* 3d5 */
      } else if (z === 29) {
        counts[5] = 1; /* 4s1 */
        counts[6] = 10; /* 3d10 */
      }
    }
    return counts;
  }

  function buildExpectedSequence(z, useStable) {
    var counts = getExpectedSubshellCounts(z, useStable);
    var seq = [];
    for (var s = 0; s < SUBSHELLS.length; s++) {
      var total = counts[s];
      if (total <= 0) continue;
      var subBoxes = getSubshellBoxes(s);
      var firstWave = Math.min(subBoxes.length, total);
      for (var i = 0; i < firstWave; i++) {
        seq.push({ boxIdx: subBoxes[i].idx, spin: "up" });
      }
      var secondWave = total - firstWave;
      for (var j = 0; j < secondWave; j++) {
        seq.push({ boxIdx: subBoxes[j].idx, spin: "down" });
      }
    }
    return seq;
  }

  function getSubshellBoxes(subIdx) {
    var out = [];
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].subIdx === subIdx) out.push(boxes[i]);
    }
    return out;
  }

  function getSubshellElectronCount(subIdx) {
    var total = 0;
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].subIdx === subIdx) total += boxes[i].electrons.length;
    }
    return total;
  }

  function getTotalElectrons() {
    var total = 0;
    for (var i = 0; i < boxes.length; i++) {
      total += boxes[i].electrons.length;
    }
    return total;
  }

  function clearElectrons() {
    for (var i = 0; i < boxes.length; i++) {
      boxes[i].electrons = [];
    }
    selectedRef = null;
  }

  function stopAutofill() {
    autofillQueue = [];
    autofillTimer = 0;
    autofillLastTime = 0;
  }

  function fillInstantly(countLimit, useStable) {
    stopAutofill();
    clearElectrons();
    var sim = getSimState();
    var z = countLimit != null ? countLimit : sim.z;
    var stable = useStable != null ? useStable : sim.useStabilityRule;
    var seq = buildExpectedSequence(z, stable);
    var limit = Math.min(seq.length, z);

    for (var i = 0; i < limit; i++) {
      var step = seq[i];
      boxes[step.boxIdx].electrons.push(step.spin);
      selectedRef = {
        boxIdx: step.boxIdx,
        slotIdx: boxes[step.boxIdx].electrons.length - 1
      };
    }
  }

  function findLastElectronRef() {
    for (var s = SUBSHELLS.length - 1; s >= 0; s--) {
      var subBoxes = getSubshellBoxes(s);
      for (var pass = 1; pass >= 0; pass--) {
        for (var i = subBoxes.length - 1; i >= 0; i--) {
          if (subBoxes[i].electrons.length > pass) {
            return { boxIdx: subBoxes[i].idx, slotIdx: pass };
          }
        }
      }
    }
    return null;
  }

  function getSelectedQuantumInfo() {
    if (!selectedRef || !boxes[selectedRef.boxIdx]) {
      selectedRef = findLastElectronRef();
    }
    if (!selectedRef || !boxes[selectedRef.boxIdx]) return null;
    var box = boxes[selectedRef.boxIdx];
    if (box.electrons.length === 0) return null;
    var slot = Math.min(selectedRef.slotIdx, box.electrons.length - 1);
    selectedRef.slotIdx = slot;
    var spinVal = box.electrons[slot];
    return {
      label: box.label,
      n: box.n,
      l: box.l,
      subChar: box.subChar,
      m: box.m,
      spin: spinVal,
      sText: spinVal === "up" ? "+1/2" : "-1/2"
    };
  }

  function buildConfigString() {
    var sim = getSimState();
    var counts = [];
    var hasAny = false;
    for (var s = 0; s < SUBSHELLS.length; s++) {
      var c = getSubshellElectronCount(s);
      counts.push(c);
      if (c > 0) hasAny = true;
    }
    if (!hasAny) return "(kosong)";

    var startIdx = 0;
    var prefix = "";
    if (sim.notation === "noble") {
      if (sim.z > 18 && counts[0] === 2 && counts[1] === 2 && counts[2] === 6 && counts[3] === 2 && counts[4] === 6) {
        prefix = "[Ar] ";
        startIdx = 5;
      } else if (sim.z > 10 && counts[0] === 2 && counts[1] === 2 && counts[2] === 6) {
        prefix = "[Ne] ";
        startIdx = 3;
      } else if (sim.z > 2 && counts[0] === 2) {
        prefix = "[He] ";
        startIdx = 1;
      }
    }

    var parts = [];
    for (var i = startIdx; i < SUBSHELLS.length; i++) {
      if (counts[i] > 0) {
        parts.push(SUBSHELLS[i].label + toSuperscript(counts[i]));
      }
    }
    return prefix + (parts.length > 0 ? parts.join(" ") : "(core penuh)");
  }

  function getStatusLabel() {
    var sim = getSimState();
    var total = getTotalElectrons();
    if (total === 0) return "Kosong";
    if (total < sim.z) return "Belum Lengkap (" + total + "/" + sim.z + ")";
    if (sim.useStabilityRule && (sim.z === 24 || sim.z === 29)) return "Anomali Stabil";
    if (!sim.useStabilityRule && (sim.z === 24 || sim.z === 29)) return "Aufbau Dasar";
    return "Valid";
  }

  function resetBadgesOk() {
    ruleStatus.aufbau = { tone: "ok", text: "Aufbau \u2713" };
    ruleStatus.pauli = { tone: "ok", text: "Pauli \u2713" };
    ruleStatus.hund = { tone: "ok", text: "Hund \u2713" };
  }

  function setFeedback(msg, tone) {
    feedbackText = msg;
    feedbackTone = tone || "";
  }

  function triggerShake(boxIdx) {
    shakeBoxIdx = boxIdx;
    shakeUntil = Date.now() + 380;
    ensureAnimationLoop();
  }

  function trimExcessElectrons(maxZ) {
    var total = getTotalElectrons();
    while (total > maxZ) {
      var ref = findLastElectronRef();
      if (!ref) break;
      boxes[ref.boxIdx].electrons.pop();
      total -= 1;
    }
    if (selectedRef && (!boxes[selectedRef.boxIdx] || boxes[selectedRef.boxIdx].electrons.length === 0)) {
      selectedRef = findLastElectronRef();
    }
  }

  function isSubshellDegenerateEmptyBoxExists(subIdx) {
    var subBoxes = getSubshellBoxes(subIdx);
    for (var i = 0; i < subBoxes.length; i++) {
      if (subBoxes[i].electrons.length === 0) return true;
    }
    return false;
  }

  function checkMissionCompletion() {
    var sim = getSimState();
    if (sim.mode !== "mission") return;
    var mIdx = sim.missionIndex;
    var total = getTotalElectrons();
    var c4s = getSubshellElectronCount(5);
    var c3d = getSubshellElectronCount(6);
    var completed = false;
    var msg = "";

    if (mIdx === 0 && sim.z === 19 && total === 19 && c4s === 1 && c3d === 0) {
      completed = true;
      msg = "Misi 1 tuntas! Elektron ke-19 menempati 4s karena (n+l) = 4 lebih rendah daripada 3d (n+l) = 5.";
    } else if (mIdx === 1 && sim.z === 26 && total === 26 && c4s === 2 && c3d === 6) {
      completed = true;
      msg = "Misi 2 tuntas! Keenam elektron 3d pada Fe terisi mengikuti kaidah Hund (5 spin \u2191 sejajar, lalu 1 pasangan \u2193).";
    } else if (mIdx === 2 && sim.z === 24 && total === 24 && c4s === 1 && c3d === 5) {
      completed = true;
      msg = "Misi 3 tuntas! Kromium stabil pada [Ar] 4s\u00b9 3d\u2075 (subkulit 4s dan 3d setengah penuh).";
    }

    if (completed && !missionDoneFlags[mIdx]) {
      missionDoneFlags[mIdx] = true;
      resetBadgesOk();
      setFeedback(msg, "ok");
      playSfx("complete");
    }
  }

  function attemptPlaceElectron(boxIdx, spin) {
    var sim = getSimState();
    var box = boxes[boxIdx];
    if (!box) return false;

    stopAutofill();
    var total = getTotalElectrons();
    if (total >= sim.z) {
      setFeedback("Jumlah elektron sudah penuh (" + total + "/" + sim.z + "). Naikkan nilai Z atau ketuk dua kali kotak untuk melepas 1 elektron.", "warn");
      playSfx("wrong");
      triggerShake(boxIdx);
      syncUI();
      draw();
      return false;
    }

    /* 1. Cek Larangan Pauli */
    if (box.electrons.length >= 2) {
      ruleStatus.pauli = { tone: "err", text: "Pauli \u2715" };
      setFeedback("Melanggar Larangan Pauli: 1 kotak orbital (" + box.label + ") maksimal menampung 2 elektron berlawanan spin.", "err");
      playSfx("wrong");
      triggerShake(boxIdx);
      syncUI();
      draw();
      return false;
    }
    if (box.electrons.length === 1 && box.electrons[0] === spin) {
      ruleStatus.pauli = { tone: "err", text: "Pauli \u2715" };
      var pairLabel = spin === "up" ? "\u2191\u2191" : "\u2193\u2193";
      setFeedback("Melanggar Larangan Pauli: dua elektron dalam kotak " + box.label + " (m=" + formatM(box.m) + ") tidak boleh berspin sama (" + pairLabel + ").", "err");
      playSfx("wrong");
      triggerShake(boxIdx);
      syncUI();
      draw();
      return false;
    }

    /* 2. Cek Aturan Aufbau (+ pengecualian Cr/Cu bila mode stabil aktif) */
    var expected = getExpectedSubshellCounts(sim.z, sim.useStabilityRule);
    for (var s = 0; s < box.subIdx; s++) {
      if (getSubshellElectronCount(s) < expected[s]) {
        ruleStatus.aufbau = { tone: "err", text: "Aufbau \u2715" };
        setFeedback("Melanggar Aturan Aufbau: isi penuh subkulit " + SUBSHELLS[s].label + " terlebih dahulu sebelum mengisi " + box.label + "!", "err");
        playSfx("wrong");
        triggerShake(boxIdx);
        syncUI();
        draw();
        return false;
      }
    }

    if (sim.useStabilityRule && (sim.z === 24 || sim.z === 29) && box.subIdx === 5 && getSubshellElectronCount(5) >= 1) {
      ruleStatus.aufbau = { tone: "warn", text: "Stabil Cr/Cu" };
      setFeedback("Sakelar Stabil Cr/Cu aktif: pada " + getElementInfo(sim.z).sym + " (Z=" + sim.z + "), subkulit 4s cukup 1 elektron agar 3d lebih stabil! Matikan sakelar bila ingin melihat Aufbau dasar.", "warn");
      playSfx("wrong");
      triggerShake(boxIdx);
      syncUI();
      draw();
      return false;
    }

    /* 3. Cek Kaidah Hund */
    if (box.electrons.length === 1 && isSubshellDegenerateEmptyBoxExists(box.subIdx)) {
      ruleStatus.hund = { tone: "err", text: "Hund \u2715" };
      setFeedback("Melanggar Kaidah Hund: masih ada kotak kosong di subkulit " + box.label + ". Isi semua kotak dengan spin \u2191 terlebih dahulu sebelum berpasangan!", "err");
      playSfx("wrong");
      triggerShake(boxIdx);
      syncUI();
      draw();
      return false;
    }
    if (box.electrons.length === 0 && spin === "down") {
      ruleStatus.hund = { tone: "warn", text: "Hund !" };
      setFeedback("Konvensi Kaidah Hund: elektron tunggal pertama pada kotak kosong " + box.label + " sebaiknya memakai spin naik \u2191 (+1/2) sejajar.", "warn");
      playSfx("wrong");
      triggerShake(boxIdx);
      syncUI();
      draw();
      return false;
    }

    /* Valid -> pasang elektron */
    box.electrons.push(spin);
    selectedRef = { boxIdx: boxIdx, slotIdx: box.electrons.length - 1 };
    resetBadgesOk();
    var qText = "n=" + box.n + ", l=" + box.l + ", m=" + formatM(box.m) + ", s=" + (spin === "up" ? "+1/2" : "-1/2");
    setFeedback("Tepat! Elektron dipasang di " + box.label + " (" + qText + ").", "ok");
    playSfx("place");

    checkMissionCompletion();
    syncUI();
    draw();
    return true;
  }

  function removeTopElectron(boxIdx) {
    var box = boxes[boxIdx];
    if (!box || box.electrons.length === 0) return false;
    stopAutofill();
    box.electrons.pop();
    if (selectedRef && selectedRef.boxIdx === boxIdx && selectedRef.slotIdx >= box.electrons.length) {
      selectedRef = box.electrons.length > 0
        ? { boxIdx: boxIdx, slotIdx: box.electrons.length - 1 }
        : findLastElectronRef();
    }
    resetBadgesOk();
    setFeedback("Satu elektron dilepas dari kotak " + box.label + " (m=" + formatM(box.m) + ").", "");
    playSfx("remove");
    syncUI();
    draw();
    return true;
  }

  function handleCanvasTap(x, y) {
    var sim = getSimState();
    var hitIdx = hitTestBox(x, y);
    if (hitIdx === -1) {
      if (sim.mode === "inspect") {
        setFeedback("Ketuk salah satu kotak orbital yang terisi elektron untuk memeriksa bilangan kuantum n, l, m, s.", "");
        syncUI();
      }
      return;
    }

    var box = boxes[hitIdx];
    var now = Date.now();
    var isDoubleTap = hitIdx === lastTapBoxIdx && now - lastTapTime < 420;
    lastTapBoxIdx = hitIdx;
    lastTapTime = now;

    if (sim.mode === "inspect") {
      if (box.electrons.length === 0) {
        setFeedback("Kotak " + box.label + " (m=" + formatM(box.m) + ") masih kosong. Beralih ke Mandiri atau klik Isi Otomatis untuk mengisinya.", "");
        playSfx("click");
      } else {
        var nextSlot = 0;
        if (selectedRef && selectedRef.boxIdx === hitIdx && box.electrons.length === 2) {
          nextSlot = selectedRef.slotIdx === 0 ? 1 : 0;
        } else {
          nextSlot = box.electrons.length - 1;
        }
        selectedRef = { boxIdx: hitIdx, slotIdx: nextSlot };
        var info = getSelectedQuantumInfo();
        setFeedback("Inspektor: " + info.label + " (m=" + formatM(info.m) + "), spin " + (info.spin === "up" ? "\u2191 (+1/2)" : "\u2193 (-1/2)") + " — lihat bentuk orbital di kanan.", "ok");
        playSfx("click");
      }
      syncUI();
      draw();
      return;
    }

    /* Mode Mandiri & Cek Misi */
    if (isDoubleTap && box.electrons.length > 0) {
      removeTopElectron(hitIdx);
      return;
    }
    if (box.electrons.length >= 2) {
      removeTopElectron(hitIdx);
      return;
    }
    attemptPlaceElectron(hitIdx, sim.selectedSpin);
  }

  function startAutofill() {
    var sim = getSimState();
    stopAutofill();
    clearElectrons();
    resetBadgesOk();
    autofillQueue = buildExpectedSequence(sim.z, sim.useStabilityRule);
    autofillTimer = 0;
    autofillLastTime = 0;
    var elInfo = getElementInfo(sim.z);
    setFeedback("Mengisi otomatis " + sim.z + " elektron untuk " + elInfo.sym + " sesuai Aufbau, Pauli, dan Hund...", "");
    playSfx("click");
    syncUI();
    draw();
    ensureAnimationLoop();
  }

  function loadMission(missionIdx) {
    var sim = getSimState();
    var mission = MISSIONS[missionIdx];
    if (!mission) return;
    stopAutofill();
    sim.mode = "mission";
    sim.missionIndex = missionIdx;
    sim.z = mission.z;
    if (mission.requireStable) {
      sim.useStabilityRule = true;
    }
    missionDoneFlags[missionIdx] = false;
    fillInstantly(mission.prefillCount, sim.useStabilityRule);
    resetBadgesOk();
    setFeedback(mission.instruction, "warn");
    playSfx("click");
    syncUI();
    draw();
  }

  function setMode(mode) {
    var sim = getSimState();
    stopAutofill();
    sim.mode = mode;
    if (mode === "mission") {
      loadMission(sim.missionIndex || 0);
      return;
    }
    if (mode === "inspect") {
      selectedRef = findLastElectronRef();
      setFeedback("Mode Inspektor: ketuk elektron pada kotak orbital mana saja untuk membaca alamat bilangan kuantum (n, l, m, s).", "");
    } else {
      setFeedback("Mode Susun Mandiri: pilih atau seret token \u2191/\u2193 ke kotak orbital. Ketuk 2\u00d7 kotak untuk melepas 1 e\u207b.", "");
    }
    playSfx("click");
    syncUI();
    draw();
  }

  function setAtomicNumber(nextZ) {
    var sim = getSimState();
    var clamped = Math.max(1, Math.min(36, Math.round(nextZ)));
    if (clamped === sim.z) return;
    stopAutofill();
    sim.z = clamped;

    var elInfo = getElementInfo(clamped);
    var total = getTotalElectrons();

    if (sim.mode === "inspect") {
      fillInstantly(clamped, sim.useStabilityRule);
      resetBadgesOk();
      setFeedback("Inspektor menampilkan " + elInfo.sym + " (Z=" + clamped + "). Ketuk elektron untuk meninjau bilangan kuantum.", "");
    } else if (total > clamped) {
      trimExcessElectrons(clamped);
      resetBadgesOk();
      setFeedback("Z diubah ke " + clamped + " (" + elInfo.sym + "). Elektron berlebih disesuaikan otomatis.", "");
    } else if (total < clamped) {
      resetBadgesOk();
      setFeedback("Z diubah ke " + clamped + " (" + elInfo.sym + "). Tambahkan " + (clamped - total) + " elektron lagi atau tekan Isi Otomatis.", "");
    }
    syncUI();
    draw();
  }

  function toggleNotation() {
    var sim = getSimState();
    sim.notation = sim.notation === "full" ? "noble" : "full";
    playSfx("click");
    syncUI();
  }

  function toggleAnomalyRule() {
    var sim = getSimState();
    sim.useStabilityRule = !sim.useStabilityRule;
    playSfx("click");

    if ((sim.z === 24 || sim.z === 29) && getTotalElectrons() === sim.z) {
      fillInstantly(sim.z, sim.useStabilityRule);
      if (sim.useStabilityRule) {
        setFeedback("Aturan Stabil ON: " + getElementInfo(sim.z).sym + " berada pada konfigurasi stabil eksperimen (" + buildConfigString() + ").", "ok");
      } else {
        setFeedback("Aturan Stabil OFF: membandingkan konfigurasi Aufbau dasar (" + buildConfigString() + ").", "warn");
      }
    } else {
      setFeedback("Aturan Stabil Cr/Cu diubah menjadi " + (sim.useStabilityRule ? "ON" : "OFF") + ". Coba pilih Z = 24 (Cr) atau Z = 29 (Cu).", "");
    }
    syncUI();
    draw();
  }

  function resetSimulation() {
    var sim = getSimState();
    stopAutofill();
    missionDoneFlags = [false, false, false];
    resetBadgesOk();

    if (sim.mode === "mission") {
      loadMission(sim.missionIndex);
      return;
    }
    clearElectrons();
    setFeedback("Diagram dikosongkan untuk " + getElementInfo(sim.z).sym + " (Z=" + sim.z + "). Mulai isi dari 1s atau tekan Isi Otomatis.", "");
    syncUI();
    draw();
  }

  function ensureAnimationLoop() {
    if (rafId !== null) return;
    rafId = global.requestAnimationFrame(tick);
  }

  function tick(timestamp) {
    var keepGoing = false;

    if (autofillQueue.length > 0) {
      keepGoing = true;
      if (!autofillLastTime) autofillLastTime = timestamp;
      var dt = Math.min(120, timestamp - autofillLastTime);
      autofillLastTime = timestamp;
      autofillTimer += dt;
      var stepDelay = getSimState().z > 20 ? 95 : 150;

      if (autofillTimer >= stepDelay) {
        autofillTimer = 0;
        var next = autofillQueue.shift();
        boxes[next.boxIdx].electrons.push(next.spin);
        selectedRef = {
          boxIdx: next.boxIdx,
          slotIdx: boxes[next.boxIdx].electrons.length - 1
        };
        playSfx("place");

        if (autofillQueue.length === 0) {
          var sim = getSimState();
          var elInfo = getElementInfo(sim.z);
          if (sim.useStabilityRule && (sim.z === 24 || sim.z === 29)) {
            setFeedback("Selesai! " + elInfo.sym + " (Z=" + sim.z + ") memakai konfigurasi stabil eksperimen " + buildConfigString() + ".", "ok");
          } else {
            setFeedback("Selesai! Seluruh " + sim.z + " elektron " + elInfo.sym + " tersusun memenuhi Aufbau, Pauli, dan Hund.", "ok");
          }
          playSfx("correct");
        }
        syncUI();
      }
    }

    if (Date.now() < shakeUntil) {
      keepGoing = true;
    } else if (shakeBoxIdx !== -1) {
      shakeBoxIdx = -1;
    }

    draw();

    if (keepGoing) {
      rafId = global.requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  }

  /* ===== HELPER GAMBAR CANVAS HIDPI (KOMPATIBEL CHROME 64+ / SAFARI 12+) ===== */
  function drawRoundedRect(ctx, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.lineTo(x + w - rad, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
    ctx.lineTo(x + w, y + h - rad);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    ctx.lineTo(x + rad, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
    ctx.lineTo(x, y + rad);
    ctx.quadraticCurveTo(x, y, x + rad, y);
    ctx.closePath();
  }

  function drawElectronArrow(ctx, cx, cy, halfLen, spin, isHighlighted) {
    var color = spin === "up" ? "#0284c7" : "#d97706";
    var lineW = Math.max(3, halfLen * 0.24);
    var headW = Math.max(5.5, halfLen * 0.42);
    var headH = Math.max(7, halfLen * 0.46);

    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = isHighlighted ? lineW + 1.4 : lineW;
    ctx.lineCap = "round";

    if (spin === "up") {
      ctx.beginPath();
      ctx.moveTo(cx, cy + halfLen);
      ctx.lineTo(cx, cy - halfLen + headH * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy - halfLen);
      ctx.lineTo(cx - headW, cy - halfLen + headH);
      ctx.lineTo(cx + headW, cy - halfLen + headH);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(cx, cy - halfLen);
      ctx.lineTo(cx, cy + halfLen - headH * 0.55);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, cy + halfLen);
      ctx.lineTo(cx - headW, cy + halfLen - headH);
      ctx.lineTo(cx + headW, cy + halfLen - headH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function drawOrbitalPreviewCard(ctx, x, y, w, h, qInfo) {
    ctx.save();
    drawRoundedRect(ctx, x, y, w, h, 14);
    ctx.fillStyle = "#f8fafc";
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#cbd5e1";
    ctx.stroke();

    var titleFs = Math.max(11, Math.min(18, Math.round(w * 0.068)));
    ctx.fillStyle = "#075985";
    ctx.font = "800 " + titleFs + "px system-ui, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("Bentuk Orbital", x + w / 2, y + h * 0.06);

    var cx = x + w / 2;
    var cy = y + h * 0.44;
    var rUnit = Math.min(w * 0.25, h * 0.24);

    /* Sumbu koordinat tipis */
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 3]);
    ctx.beginPath();
    ctx.moveTo(cx - rUnit * 1.45, cy);
    ctx.lineTo(cx + rUnit * 1.45, cy);
    ctx.moveTo(cx, cy - rUnit * 1.35);
    ctx.lineTo(cx, cy + rUnit * 1.35);
    ctx.stroke();
    ctx.setLineDash([]);

    var subChar = qInfo ? qInfo.subChar : "s";
    var shapeLabel = "Subkulit s (l = 0) \u2022 Bola";

    if (subChar === "s") {
      ctx.fillStyle = "rgba(2, 132, 199, 0.28)";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(cx, cy, rUnit * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      shapeLabel = "Bola (subkulit s, l = 0)";
    } else if (subChar === "p") {
      var m = qInfo ? qInfo.m : 0;
      ctx.save();
      ctx.translate(cx, cy);
      if (m === 0) ctx.rotate(-Math.PI / 2);
      else if (m === 1) ctx.rotate(-Math.PI / 5);

      ctx.fillStyle = "rgba(2, 132, 199, 0.36)";
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(-rUnit * 0.56, 0, rUnit * 0.58, rUnit * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(217, 119, 6, 0.36)";
      ctx.strokeStyle = "#d97706";
      ctx.beginPath();
      ctx.ellipse(rUnit * 0.56, 0, rUnit * 0.58, rUnit * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      shapeLabel = "Balon Terpilin (p, m=" + formatM(m) + ")";
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      var angles = [-Math.PI / 4, (3 * Math.PI) / 4, Math.PI / 4, (-3 * Math.PI) / 4];
      for (var k = 0; k < angles.length; k++) {
        ctx.save();
        ctx.rotate(angles[k]);
        ctx.fillStyle = k < 2 ? "rgba(2, 132, 199, 0.36)" : "rgba(21, 128, 61, 0.36)";
        ctx.strokeStyle = k < 2 ? "#0284c7" : "#15803d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(rUnit * 0.58, 0, rUnit * 0.54, rUnit * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
      shapeLabel = "Empat Lobus (d, l = 2)";
    }

    /* Inti atom */
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(3, rUnit * 0.1), 0, Math.PI * 2);
    ctx.fill();

    var bodyFs = Math.max(10, Math.min(14, Math.round(w * 0.056)));
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 " + bodyFs + "px system-ui, Arial, sans-serif";
    ctx.fillText(shapeLabel, x + w / 2, y + h * 0.72);

    ctx.fillStyle = "#0369a1";
    ctx.font = "800 " + Math.max(10, Math.round(bodyFs * 1.02)) + "px system-ui, Arial, sans-serif";
    if (qInfo) {
      ctx.fillText(
        "n=" + qInfo.n + "  l=" + qInfo.l + "  m=" + formatM(qInfo.m) + "  s=" + qInfo.sText,
        x + w / 2,
        y + h * 0.82
      );
    } else {
      ctx.fillText("Pilih elektron untuk posisi", x + w / 2, y + h * 0.82);
    }

    ctx.fillStyle = "#475569";
    ctx.font = "600 " + Math.max(9, Math.round(bodyFs * 0.8)) + "px system-ui, Arial, sans-serif";
    ctx.fillText("Ketuk: isi/pilih \u2022 2\u00d7: lepas", x + w / 2, y + h * 0.91);
    ctx.restore();
  }

  function drawCanvas(ctx, width, height) {
    layoutInfo.width = width;
    layoutInfo.height = height;

    /* Latar bersih kontras tinggi */
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);

    /* Garis grid sangat halus untuk nuansa laboratorium */
    ctx.strokeStyle = "#f1f5f9";
    ctx.lineWidth = 1;
    var gridStep = Math.max(24, Math.round(height / 14));
    for (var gx = gridStep; gx < width; gx += gridStep) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (var gy = gridStep; gy < height; gy += gridStep) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    /* Ruang aman atas agar tidak tertutup badge readout HTML */
    var topPad = Math.max(40, Math.round(height * 0.088));
    var bottomPad = Math.max(14, Math.round(height * 0.025));
    var usableH = Math.max(180, height - topPad - bottomPad);
    var rowStep = usableH / SUBSHELLS.length;

    var axisX = Math.max(24, Math.round(width * 0.042));
    var labelX = axisX + Math.max(28, Math.round(width * 0.042));
    var gridStartX = labelX + Math.max(44, Math.round(width * 0.056));

    /* Ukuran kotak orbital responsif besar agar mudah disentuh di IFP 75" */
    var maxBoxWByHeight = Math.floor(rowStep * 0.72);
    var availFor5 = Math.floor((width - gridStartX - width * 0.25) / 5.4);
    var boxW = Math.max(30, Math.min(82, Math.max(maxBoxWByHeight, Math.min(availFor5, 76))));
    /* Pastikan 5 kotak selalu muat dengan ruang kanan aman */
    var maxAllow5 = Math.floor((width - gridStartX - 18) / 5.6);
    if (boxW > maxAllow5) boxW = Math.max(26, maxAllow5);
    var boxH = Math.max(28, Math.min(Math.floor(rowStep * 0.68), Math.floor(boxW * 0.96)));
    var boxGap = Math.max(6, Math.round(boxW * 0.14));

    /* Jika lebar lega, sematkan kartu pratinjau geometri orbital di kanan */
    var gridRightEdge = gridStartX + 5 * boxW + 4 * boxGap;
    var rightSpace = width - gridRightEdge - 20;
    var showPreview = rightSpace >= 150 && height >= 300;
    if (!showPreview) {
      /* Pusat horizontal bila sempit */
      var altGridW = 5 * boxW + 4 * boxGap;
      var extraShift = Math.floor((width - gridStartX - altGridW - 14) * 0.4);
      if (extraShift > 0) {
        axisX += extraShift;
        labelX += extraShift;
        gridStartX += extraShift;
        gridRightEdge = gridStartX + altGridW;
      }
    }

    /* Gambar sumbu Energi E di kiri */
    ctx.save();
    ctx.strokeStyle = "#334155";
    ctx.fillStyle = "#334155";
    ctx.lineWidth = Math.max(2.2, width * 0.0028);
    ctx.beginPath();
    ctx.moveTo(axisX, height - bottomPad - 6);
    ctx.lineTo(axisX, topPad + 12);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(axisX, topPad + 2);
    ctx.lineTo(axisX - 7, topPad + 16);
    ctx.lineTo(axisX + 7, topPad + 16);
    ctx.closePath();
    ctx.fill();

    ctx.font = "800 " + Math.max(12, Math.round(height * 0.025)) + "px system-ui, Arial, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "bottom";
    ctx.fillText("E", axisX, topPad - 1);
    ctx.restore();

    /* Hitung & gambar 8 baris tingkat energi (1s di bawah, 4p di atas) */
    var now = Date.now();
    var sim = getSimState();
    var labelFs = Math.max(13, Math.round(boxH * 0.39));
    var mFs = Math.max(9, Math.round(boxH * 0.21));
    var metaFs = Math.max(9, Math.round(boxH * 0.19));

    for (var s = 0; s < SUBSHELLS.length; s++) {
      var sub = SUBSHELLS[s];
      var rowFromTop = SUBSHELLS.length - 1 - s;
      var rowCenterY = topPad + rowStep * rowFromTop + rowStep * 0.44;
      var yTop = Math.round(rowCenterY - boxH / 2);

      /* Garis bantu tingkat energi halus */
      ctx.strokeStyle = s === 5 || s === 6 ? "rgba(217, 119, 6, 0.28)" : "#e2e8f0";
      ctx.lineWidth = s === 5 || s === 6 ? 1.8 : 1.2;
      ctx.setLineDash(s === 5 || s === 6 ? [6, 4] : []);
      ctx.beginPath();
      ctx.moveTo(axisX + 6, rowCenterY);
      ctx.lineTo(gridStartX - 6, rowCenterY);
      ctx.stroke();
      ctx.setLineDash([]);

      /* Label subkulit (mis. 4s) */
      ctx.fillStyle = s === 5 ? "#b45309" : (s === 6 ? "#075985" : "#0f172a");
      ctx.font = "800 " + labelFs + "px system-ui, Arial, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(sub.label, labelX + Math.round(width * 0.032), rowCenterY - 2);

      /* Sub-label n+l ringkas di bawah nama subkulit bila tinggi cukup */
      if (rowStep >= 52) {
        ctx.fillStyle = "#64748b";
        ctx.font = "600 " + metaFs + "px system-ui, Arial, sans-serif";
        ctx.fillText("n+l=" + (sub.n + sub.l), labelX + Math.round(width * 0.032), rowCenterY + labelFs * 0.72);
      }

      /* Gambar tiap kotak orbital */
      var subBoxes = getSubshellBoxes(s);
      for (var b = 0; b < subBoxes.length; b++) {
        var box = subBoxes[b];
        var shakeOffset = 0;
        var isShaking = box.idx === shakeBoxIdx && now < shakeUntil;
        if (isShaking) {
          var phase = (shakeUntil - now) / 380;
          shakeOffset = Math.sin(phase * Math.PI * 6) * 7 * phase;
        }

        box.x = gridStartX + b * (boxW + boxGap);
        box.y = yTop;
        box.w = boxW;
        box.h = boxH;

        var drawX = box.x + shakeOffset;
        var isSelectedBox = selectedRef && selectedRef.boxIdx === box.idx && box.electrons.length > 0;
        var isHover = box.idx === hoverBoxIdx;
        var isMissionHighlight = sim.mode === "mission" && (
          (sim.missionIndex === 0 && (s === 5 || s === 6)) ||
          (sim.missionIndex === 1 && s === 6) ||
          (sim.missionIndex === 2 && (s === 5 || s === 6))
        );

        drawRoundedRect(ctx, drawX, box.y, box.w, box.h, Math.max(7, Math.round(box.h * 0.16)));
        if (isShaking) {
          ctx.fillStyle = "#fef2f2";
          ctx.strokeStyle = "#dc2626";
          ctx.lineWidth = 3;
        } else if (isHover) {
          ctx.fillStyle = "#e0f2fe";
          ctx.strokeStyle = "#0284c7";
          ctx.lineWidth = 3;
        } else if (isSelectedBox) {
          ctx.fillStyle = "#f0f9ff";
          ctx.strokeStyle = "#0369a1";
          ctx.lineWidth = 3;
        } else if (isMissionHighlight) {
          ctx.fillStyle = "#fffbeb";
          ctx.strokeStyle = "#d97706";
          ctx.lineWidth = 2.4;
        } else {
          ctx.fillStyle = box.electrons.length > 0 ? "#ffffff" : "#f8fafc";
          ctx.strokeStyle = box.electrons.length > 0 ? "#334155" : "#94a3b8";
          ctx.lineWidth = 2;
        }
        ctx.fill();
        ctx.stroke();

        /* Panah elektron di dalam kotak */
        var arrowHalf = box.h * 0.31;
        var midY = box.y + box.h / 2;
        if (box.electrons.length === 1) {
          var isSelSingle = isSelectedBox && selectedRef.slotIdx === 0;
          if (isSelSingle) {
            ctx.fillStyle = "rgba(2, 132, 199, 0.12)";
            drawRoundedRect(ctx, drawX + 4, box.y + 4, box.w - 8, box.h - 8, 5);
            ctx.fill();
          }
          drawElectronArrow(ctx, drawX + box.w / 2, midY, arrowHalf, box.electrons[0], isSelSingle);
        } else if (box.electrons.length === 2) {
          var leftX = drawX + box.w * 0.34;
          var rightX = drawX + box.w * 0.66;
          var isSel0 = isSelectedBox && selectedRef.slotIdx === 0;
          var isSel1 = isSelectedBox && selectedRef.slotIdx === 1;
          if (isSel0) {
            ctx.fillStyle = "rgba(2, 132, 199, 0.16)";
            drawRoundedRect(ctx, drawX + 3, box.y + 3, box.w * 0.45, box.h - 6, 4);
            ctx.fill();
          }
          if (isSel1) {
            ctx.fillStyle = "rgba(217, 119, 6, 0.16)";
            drawRoundedRect(ctx, drawX + box.w * 0.52, box.y + 3, box.w * 0.45, box.h - 6, 4);
            ctx.fill();
          }
          drawElectronArrow(ctx, leftX, midY, arrowHalf, box.electrons[0], isSel0);
          drawElectronArrow(ctx, rightX, midY, arrowHalf, box.electrons[1], isSel1);
        }

        /* Label bilangan magnetik m tepat di bawah kotak */
        ctx.fillStyle = isSelectedBox ? "#0369a1" : "#64748b";
        ctx.font = "700 " + mFs + "px system-ui, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText("m=" + formatM(box.m), drawX + box.w / 2, box.y + box.h + 2);
      }

      /* Catatan kecil silang energi pada baris 4s */
      if (s === 5 && rightSpace < 150 && rowStep >= 48) {
        ctx.fillStyle = "#b45309";
        ctx.font = "700 " + Math.max(10, metaFs) + "px system-ui, Arial, sans-serif";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("diisi sebelum 3d", gridStartX + boxW + 14, rowCenterY);
      }
    }

    /* Kartu pratinjau geometri orbital di ruang kosong kanan */
    if (showPreview) {
      var cardW = Math.min(Math.max(175, rightSpace - 14), Math.round(width * 0.3));
      var cardH = Math.min(height - topPad - bottomPad - 24, Math.max(220, Math.round(cardW * 1.12)));
      var cardX = width - cardW - 18;
      var cardY = Math.round(topPad + (height - topPad - bottomPad - cardH) * 0.62);
      drawOrbitalPreviewCard(ctx, cardX, cardY, cardW, cardH, getSelectedQuantumInfo());
    }

    /* Tag anomali Cr/Cu kecil di atas kotak 3d saat relevan */
    if (sim.z === 24 || sim.z === 29) {
      var box3d0 = getSubshellBoxes(6)[0];
      if (box3d0 && showPreview) {
        var noteText = sim.useStabilityRule
          ? "Mode Stabil: " + getElementInfo(sim.z).sym + " (4s\u00b9 3d" + toSuperscript(sim.z === 24 ? 5 : 10) + ")"
          : "Aufbau Dasar: 4s\u00b2 3d" + toSuperscript(sim.z === 24 ? 4 : 9);
        ctx.save();
        ctx.fillStyle = sim.useStabilityRule ? "#15803d" : "#b45309";
        ctx.font = "700 " + Math.max(10, Math.round(height * 0.019)) + "px system-ui, Arial, sans-serif";
        ctx.textAlign = "right";
        ctx.textBaseline = "top";
        ctx.fillText(noteText, width - 18, topPad + 2);
        ctx.restore();
      }
    }
  }

  function draw() {
    if (!canvas) return;
    global.LabApp.resizeHiDpiCanvas(canvas, drawCanvas);
  }

  function hitTestBox(canvasX, canvasY) {
    var pad = 6;
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (
        canvasX >= b.x - pad &&
        canvasX <= b.x + b.w + pad &&
        canvasY >= b.y - pad &&
        canvasY <= b.y + b.h + pad
      ) {
        return i;
      }
    }
    return -1;
  }

  function clientToCanvasPoint(clientX, clientY) {
    if (!canvas) return null;
    var rect = canvas.getBoundingClientRect();
    if (
      clientX < rect.left ||
      clientX > rect.right ||
      clientY < rect.top ||
      clientY > rect.bottom
    ) {
      return null;
    }
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function updateBadgeEl(id, status) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = status.text;
    el.classList.remove("is-ok", "is-warn", "is-err");
    if (status.tone === "ok") el.classList.add("is-ok");
    else if (status.tone === "warn") el.classList.add("is-warn");
    else if (status.tone === "err") el.classList.add("is-err");
  }

  function syncUI() {
    var sim = getSimState();
    var elInfo = getElementInfo(sim.z);
    var total = getTotalElectrons();

    var rEl = document.getElementById("sim-readout-el");
    var rCount = document.getElementById("sim-readout-count");
    var rMission = document.getElementById("sim-readout-mission");
    if (rEl) rEl.textContent = "Z = " + sim.z + " \u2022 " + elInfo.sym + " (" + elInfo.name + ")";
    if (rCount) rCount.textContent = total + " / " + sim.z + " e\u207b";
    if (rMission) {
      if (sim.mode === "mission") {
        rMission.textContent = MISSIONS[sim.missionIndex].shortTitle;
      } else if (sim.mode === "inspect") {
        rMission.textContent = "Mode: Inspektor Kuantum";
      } else {
        rMission.textContent = "Mode: Susun Mandiri";
      }
    }

    var slider = document.getElementById("slider-z");
    var valZ = document.getElementById("val-z");
    var btnDec = document.getElementById("btn-z-dec");
    var btnInc = document.getElementById("btn-z-inc");
    if (slider) slider.value = String(sim.z);
    if (valZ) valZ.textContent = sim.z + " \u2022 " + elInfo.sym;
    if (btnDec) btnDec.disabled = sim.z <= 1;
    if (btnInc) btnInc.disabled = sim.z >= 36;

    var modeBtns = document.querySelectorAll("[data-mode]");
    for (var i = 0; i < modeBtns.length; i++) {
      var isAct = modeBtns[i].getAttribute("data-mode") === sim.mode;
      if (isAct) modeBtns[i].classList.add("is-active");
      else modeBtns[i].classList.remove("is-active");
    }

    var missionBar = document.getElementById("mission-bar");
    if (missionBar) missionBar.hidden = sim.mode !== "mission";
    var missionBtns = document.querySelectorAll("[data-mission]");
    for (var j = 0; j < missionBtns.length; j++) {
      var mIdx = parseInt(missionBtns[j].getAttribute("data-mission"), 10);
      if (mIdx === sim.missionIndex && sim.mode === "mission") {
        missionBtns[j].classList.add("is-active");
      } else {
        missionBtns[j].classList.remove("is-active");
      }
    }

    var spinUpBtn = document.getElementById("btn-spin-up");
    var spinDnBtn = document.getElementById("btn-spin-down");
    if (spinUpBtn && spinDnBtn) {
      if (sim.selectedSpin === "up") {
        spinUpBtn.classList.add("is-active");
        spinDnBtn.classList.remove("is-active");
      } else {
        spinUpBtn.classList.remove("is-active");
        spinDnBtn.classList.add("is-active");
      }
    }

    var btnNot = document.getElementById("btn-toggle-notation");
    if (btnNot) {
      var isNoble = sim.notation === "noble";
      btnNot.setAttribute("aria-pressed", isNoble ? "true" : "false");
      btnNot.textContent = isNoble ? "Gas Mulia" : "Lengkap";
      if (isNoble) btnNot.classList.add("is-active");
      else btnNot.classList.remove("is-active");
    }

    var btnAnom = document.getElementById("btn-toggle-anomaly");
    if (btnAnom) {
      btnAnom.setAttribute("aria-pressed", sim.useStabilityRule ? "true" : "false");
      btnAnom.textContent = sim.useStabilityRule ? "Stabil Cr/Cu: ON" : "Stabil Cr/Cu: OFF";
      if (sim.useStabilityRule) btnAnom.classList.add("is-active");
      else btnAnom.classList.remove("is-active");
    }

    var cfgEl = document.getElementById("sim-config-text");
    if (cfgEl) cfgEl.textContent = buildConfigString();

    updateBadgeEl("badge-aufbau", ruleStatus.aufbau);
    updateBadgeEl("badge-pauli", ruleStatus.pauli);
    updateBadgeEl("badge-hund", ruleStatus.hund);

    var qEl = document.getElementById("sim-quantum-readout");
    if (qEl) {
      var qInfo = getSelectedQuantumInfo();
      if (qInfo) {
        qEl.textContent = "n=" + qInfo.n + " | l=" + qInfo.l + " (" + qInfo.subChar + ") | m=" + formatM(qInfo.m) + " | s=" + qInfo.sText;
      } else {
        qEl.textContent = "n=\u2014 | l=\u2014 | m=\u2014 | s=\u2014";
      }
    }

    global.LabApp.setStatus("sim-feedback", feedbackText, feedbackTone);
  }

  /* ===== DRAG-AND-DROP UNIVERSAL (POINTER + TOUCH SAFARI 12+) DENGAN GHOST DI STAGE ===== */
  function createGhost(spin, clientX, clientY) {
    removeGhost();
    var stage = document.getElementById("lab-stage");
    if (!stage) return;
    var stageRect = stage.getBoundingClientRect();
    var ghost = document.createElement("div");
    ghost.className = "is-dragging";
    ghost.textContent = spin === "up" ? "\u2191 (+1/2)" : "\u2193 (\u22121/2)";
    ghost.style.position = "absolute";
    ghost.style.pointerEvents = "none";
    ghost.style.padding = "0.28em 0.65em";
    ghost.style.borderRadius = "10px";
    ghost.style.fontWeight = "800";
    ghost.style.fontSize = "0.9em";
    ghost.style.color = "#ffffff";
    ghost.style.background = spin === "up" ? "#0284c7" : "#d97706";
    ghost.style.border = "2px solid #ffffff";
    ghost.style.left = Math.round(clientX - stageRect.left - 44) + "px";
    ghost.style.top = Math.round(clientY - stageRect.top - 22) + "px";
    stage.appendChild(ghost);
    dragGhost = ghost;
  }

  function moveGhost(clientX, clientY) {
    if (!dragGhost) return;
    var stage = document.getElementById("lab-stage");
    if (!stage) return;
    var stageRect = stage.getBoundingClientRect();
    dragGhost.style.left = Math.round(clientX - stageRect.left - 44) + "px";
    dragGhost.style.top = Math.round(clientY - stageRect.top - 22) + "px";
  }

  function removeGhost() {
    if (dragGhost && dragGhost.parentNode) {
      dragGhost.parentNode.removeChild(dragGhost);
    }
    dragGhost = null;
  }

  function attachSpinDrag(btn, spin) {
    if (!btn) return;

    function startDrag(x, y, pointerId) {
      activeDrag = {
        spin: spin,
        startX: x,
        startY: y,
        moved: false,
        pointerId: pointerId
      };
      if (pointerId != null && btn.setPointerCapture) {
        try { btn.setPointerCapture(pointerId); } catch (_) {}
      }
    }

    function moveDrag(x, y) {
      if (!activeDrag) return;
      var dist = Math.abs(x - activeDrag.startX) + Math.abs(y - activeDrag.startY);
      if (!activeDrag.moved && dist >= 10) {
        activeDrag.moved = true;
        createGhost(spin, x, y);
      }
      if (activeDrag.moved) {
        moveGhost(x, y);
        var pt = clientToCanvasPoint(x, y);
        var nextHover = pt ? hitTestBox(pt.x, pt.y) : -1;
        if (nextHover !== hoverBoxIdx) {
          hoverBoxIdx = nextHover;
          draw();
        }
      }
    }

    function endDrag(x, y) {
      if (!activeDrag) return;
      var wasMoved = activeDrag.moved;
      activeDrag = null;
      removeGhost();
      hoverBoxIdx = -1;

      ignoreNextSpinClick = true;
      setTimeout(function () {
        ignoreNextSpinClick = false;
      }, 80);

      getSimState().selectedSpin = spin;

      if (wasMoved) {
        var pt = clientToCanvasPoint(x, y);
        var dropIdx = pt ? hitTestBox(pt.x, pt.y) : -1;
        if (dropIdx !== -1) {
          if (getSimState().mode === "inspect") {
            getSimState().mode = "build";
          }
          attemptPlaceElectron(dropIdx, spin);
          return;
        }
        draw();
      } else {
        playSfx("click");
      }
      syncUI();
    }

    if (global.PointerEvent) {
      btn.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0 && e.pointerType === "mouse") return;
        startDrag(e.clientX, e.clientY, e.pointerId);
      });
      btn.addEventListener("pointermove", function (e) {
        moveDrag(e.clientX, e.clientY);
      });
      btn.addEventListener("pointerup", function (e) {
        endDrag(e.clientX, e.clientY);
      });
      btn.addEventListener("pointercancel", function (e) {
        endDrag(e.clientX, e.clientY);
      });
    } else {
      btn.addEventListener("touchstart", function (e) {
        if (!e.touches || !e.touches[0]) return;
        startDrag(e.touches[0].clientX, e.touches[0].clientY, null);
      }, { passive: true });
      btn.addEventListener("touchmove", function (e) {
        if (!activeDrag || !e.touches || !e.touches[0]) return;
        if (e.cancelable) e.preventDefault();
        moveDrag(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: false });
      btn.addEventListener("touchend", function (e) {
        var t = (e.changedTouches && e.changedTouches[0]) || { clientX: 0, clientY: 0 };
        endDrag(t.clientX, t.clientY);
      });
    }

    btn.addEventListener("click", function () {
      if (ignoreNextSpinClick) return;
      getSimState().selectedSpin = spin;
      playSfx("click");
      syncUI();
    });
  }

  function bindCanvasInteraction() {
    if (!canvas) return;
    if (global.PointerEvent) {
      canvas.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button !== 0 && e.pointerType === "mouse") return;
        var pt = clientToCanvasPoint(e.clientX, e.clientY);
        if (pt) handleCanvasTap(pt.x, pt.y);
      });
    } else {
      canvas.addEventListener("click", function (e) {
        var pt = clientToCanvasPoint(e.clientX, e.clientY);
        if (pt) handleCanvasTap(pt.x, pt.y);
      });
    }
  }

  function bindControls() {
    var modeBtns = document.querySelectorAll("[data-mode]");
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener("click", function () {
        setMode(this.getAttribute("data-mode"));
      });
    }

    var missionBtns = document.querySelectorAll("[data-mission]");
    for (var j = 0; j < missionBtns.length; j++) {
      missionBtns[j].addEventListener("click", function () {
        loadMission(parseInt(this.getAttribute("data-mission"), 10));
      });
    }

    var sliderZ = document.getElementById("slider-z");
    var btnDec = document.getElementById("btn-z-dec");
    var btnInc = document.getElementById("btn-z-inc");
    if (sliderZ) {
      sliderZ.addEventListener("input", function () {
        setAtomicNumber(parseInt(this.value, 10));
      });
    }
    if (btnDec) {
      btnDec.addEventListener("click", function () {
        playSfx("click");
        setAtomicNumber(getSimState().z - 1);
      });
    }
    if (btnInc) {
      btnInc.addEventListener("click", function () {
        playSfx("click");
        setAtomicNumber(getSimState().z + 1);
      });
    }

    attachSpinDrag(document.getElementById("btn-spin-up"), "up");
    attachSpinDrag(document.getElementById("btn-spin-down"), "down");

    var btnNot = document.getElementById("btn-toggle-notation");
    if (btnNot) btnNot.addEventListener("click", toggleNotation);

    var btnAnom = document.getElementById("btn-toggle-anomaly");
    if (btnAnom) btnAnom.addEventListener("click", toggleAnomalyRule);

    var btnAuto = document.getElementById("btn-sim-autofill");
    if (btnAuto) btnAuto.addEventListener("click", startAutofill);

    var btnRecord = document.getElementById("btn-sim-record");
    if (btnRecord) {
      btnRecord.addEventListener("click", function () {
        var snap = getSnapshot();
        var count = global.LabApp.recordObservation(snap);
        setFeedback("Data #" + count + " (" + snap.element + ") berhasil dicatat ke tabel LKPD.", "ok");
        playSfx("correct");
        syncUI();
      });
    }

    var btnReset = document.getElementById("btn-sim-reset");
    if (btnReset) {
      btnReset.addEventListener("click", function () {
        playSfx("click");
        global.LabApp.showConfirm(
          "Kosongkan susunan elektron pada diagram saat ini?",
          function () {
            resetSimulation();
          }
        );
      });
    }
  }

  function getSnapshot() {
    var sim = getSimState();
    var elInfo = getElementInfo(sim.z);
    var qInfo = getSelectedQuantumInfo();
    return {
      element: elInfo.sym + " (Z=" + sim.z + ")",
      config: buildConfigString(),
      orbital: qInfo ? (qInfo.label + " (m=" + formatM(qInfo.m) + ")") : "-",
      quantum: qInfo
        ? ("n=" + qInfo.n + ", l=" + qInfo.l + ", m=" + formatM(qInfo.m) + ", s=" + qInfo.sText)
        : "-",
      status: getStatusLabel()
    };
  }

  function init() {
    if (initialized) return;
    initialized = true;
    canvas = document.getElementById("sim-canvas");
    buildBoxes();
    fillInstantly(getSimState().z, getSimState().useStabilityRule);
    bindCanvasInteraction();
    bindControls();
    syncUI();
    draw();
  }

  global.LabSim = {
    init: init,
    reset: resetSimulation,
    resize: draw,
    getSnapshot: getSnapshot
  };
})(window);
