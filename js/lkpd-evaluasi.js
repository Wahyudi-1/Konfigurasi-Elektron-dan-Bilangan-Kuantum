(function (global) {
  "use strict";

  var ROWS_PER_PAGE = 4;
  var tablePageIndex = 0;
  var initialized = false;

  function playSfx(kind) {
    if (global.LabAudio && typeof global.LabAudio.play === "function") {
      global.LabAudio.play(kind);
    }
  }

  function getScoreSummary() {
    var questions = global.LabApp.state.quizQuestions || [];
    var answers = global.LabApp.state.quizAnswers || {};
    var answered = 0;
    var correct = 0;

    for (var i = 0; i < questions.length; i++) {
      var q = questions[i];
      if (answers[q.id] != null) {
        answered += 1;
        if (answers[q.id] === q.correctIndex) correct += 1;
      }
    }
    var score = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    return {
      score: score,
      correct: correct,
      answered: answered,
      total: questions.length
    };
  }

  function renderTable() {
    var tbody = document.getElementById("lkpd-table-body");
    var countEl = document.getElementById("lkpd-row-count");
    var infoEl = document.getElementById("lkpd-table-page-info");
    var prevBtn = document.getElementById("btn-table-prev");
    var nextBtn = document.getElementById("btn-table-next");
    if (!tbody) return;

    var rows = global.LabApp.state.observations || [];
    var esc = global.LabApp.escapeHtml;
    var totalPages = Math.max(1, Math.ceil(rows.length / ROWS_PER_PAGE));
    if (tablePageIndex >= totalPages) tablePageIndex = totalPages - 1;
    if (tablePageIndex < 0) tablePageIndex = 0;

    if (countEl) {
      countEl.textContent = rows.length + " data pengamatan tercatat";
    }
    if (infoEl) {
      infoEl.textContent = "Data Hal. " + (tablePageIndex + 1) + " dari " + totalPages;
    }
    if (prevBtn) prevBtn.disabled = tablePageIndex === 0;
    if (nextBtn) nextBtn.disabled = tablePageIndex >= totalPages - 1;

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" class="table-empty">Belum ada data pengamatan. Buka Simulasi dan tekan tombol &ldquo;Catat LKPD&rdquo;.</td></tr>';
      return;
    }

    var start = tablePageIndex * ROWS_PER_PAGE;
    var end = Math.min(rows.length, start + ROWS_PER_PAGE);
    var html = "";

    for (var i = start; i < end; i++) {
      var r = rows[i];
      html += "<tr>"
        + '<td class="cell-center">' + esc(r[0]) + "</td>"
        + "<td><strong>" + esc(r[1]) + "</strong></td>"
        + "<td><code>" + esc(r[2]) + "</code></td>"
        + "<td>" + esc(r[3]) + "</td>"
        + "<td>" + esc(r[4]) + "</td>"
        + "<td>" + esc(r[5]) + "</td>"
        + '<td class="cell-center">'
        + '<button type="button" class="btn-del-row" data-del-idx="' + i + '" aria-label="Hapus baris ' + esc(r[0]) + '">&times;</button>'
        + "</td>"
        + "</tr>";
    }
    tbody.innerHTML = html;

    var delBtns = tbody.querySelectorAll(".btn-del-row");
    for (var j = 0; j < delBtns.length; j++) {
      delBtns[j].addEventListener("click", function () {
        var idx = parseInt(this.getAttribute("data-del-idx"), 10);
        playSfx("remove");
        global.LabApp.removeObservation(idx);
      });
    }
  }

  function renderReflections() {
    var wrap = document.getElementById("lkpd-reflections");
    if (!wrap) return;

    var items = global.LabApp.state.reflections || [];
    var esc = global.LabApp.escapeHtml;
    var html = "";

    for (var i = 0; i < items.length; i++) {
      var item = items[i];
      var tid = "reflection-input-" + esc(item.id);
      html += '<div class="reflection-card">'
        + '<label class="reflection-label" for="' + tid + '">' + (i + 1) + ". " + esc(item.question) + "</label>"
        + '<textarea id="' + tid + '" data-ref-idx="' + i + '" maxlength="600" placeholder="Tuliskan hasil analisismu di sini...">' + esc(item.answer || "") + "</textarea>"
        + "</div>";
    }
    wrap.innerHTML = html;

    var areas = wrap.querySelectorAll("textarea");
    for (var j = 0; j < areas.length; j++) {
      areas[j].addEventListener("input", function () {
        var idx = parseInt(this.getAttribute("data-ref-idx"), 10);
        if (global.LabApp.state.reflections[idx]) {
          global.LabApp.state.reflections[idx].answer = this.value;
          global.LabApp.saveState();
        }
      });
    }
  }

  function buildQuizCardHtml(q, globalIndex) {
    var esc = global.LabApp.escapeHtml;
    var selected = global.LabApp.state.quizAnswers[q.id];
    var isAnswered = selected != null;
    var letters = ["A", "B", "C", "D"];
    var optsHtml = "";

    for (var i = 0; i < q.options.length; i++) {
      var cls = "quiz-opt";
      if (isAnswered) {
        if (i === q.correctIndex) cls += " is-correct";
        else if (i === selected) cls += " is-wrong";
      }
      if (i === selected) cls += " is-selected";

      optsHtml += '<button type="button" class="' + cls + '" data-qid="' + esc(q.id) + '" data-opt="' + i + '">'
        + "<strong>" + letters[i] + ".</strong> " + esc(q.options[i])
        + "</button>";
    }

    var fbCls = "quiz-feedback";
    var fbText = "Pilih salah satu jawaban untuk melihat pembahasan langsung.";
    if (isAnswered) {
      if (selected === q.correctIndex) {
        fbCls += " is-ok";
        fbText = "Benar! " + q.explanation;
      } else {
        fbCls += " is-err";
        fbText = "Belum tepat. " + q.explanation;
      }
    }

    return '<article class="quiz-card">'
      + '<p class="quiz-prompt">' + (globalIndex + 1) + ". " + esc(q.prompt) + "</p>"
      + '<div class="quiz-options">' + optsHtml + "</div>"
      + '<div class="' + fbCls + '" aria-live="polite">' + esc(fbText) + "</div>"
      + "</article>";
  }

  function bindQuizOptionEvents(container) {
    if (!container) return;
    var btns = container.querySelectorAll(".quiz-opt");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var qid = this.getAttribute("data-qid");
        var optIdx = parseInt(this.getAttribute("data-opt"), 10);
        var questions = global.LabApp.state.quizQuestions || [];
        var isCorrect = false;
        for (var j = 0; j < questions.length; j++) {
          if (questions[j].id === qid) {
            isCorrect = optIdx === questions[j].correctIndex;
            break;
          }
        }
        global.LabApp.state.quizAnswers[qid] = optIdx;
        global.LabApp.saveState();
        playSfx(isCorrect ? "correct" : "wrong");
        renderQuiz();
      });
    }
  }

  function renderQuiz() {
    var questions = global.LabApp.state.quizQuestions || [];
    var slot1 = document.getElementById("quiz-page-1");
    var slot2 = document.getElementById("quiz-page-2");
    var slot3 = document.getElementById("quiz-page-3");

    if (slot1) {
      var h1 = "";
      if (questions[0]) h1 += buildQuizCardHtml(questions[0], 0);
      if (questions[1]) h1 += buildQuizCardHtml(questions[1], 1);
      slot1.innerHTML = h1;
      bindQuizOptionEvents(slot1);
    }

    if (slot2) {
      var h2 = "";
      if (questions[2]) h2 += buildQuizCardHtml(questions[2], 2);
      if (questions[3]) h2 += buildQuizCardHtml(questions[3], 3);
      slot2.innerHTML = h2;
      bindQuizOptionEvents(slot2);
    }

    if (slot3) {
      var h3 = "";
      if (questions[4]) h3 += buildQuizCardHtml(questions[4], 4);
      slot3.innerHTML = h3;
      bindQuizOptionEvents(slot3);
    }

    var summary = getScoreSummary();
    var scoreEl = document.getElementById("quiz-score-value");
    var detailEl = document.getElementById("quiz-score-detail");
    if (scoreEl) scoreEl.textContent = String(summary.score);
    if (detailEl) {
      detailEl.textContent = summary.correct + " benar dari " + summary.total + " soal (" + summary.answered + " sudah dijawab).";
    }
  }

  function downloadLkpdAsDoc() {
    var st = global.LabApp.state;
    var esc = global.LabApp.escapeHtml;
    var summary = getScoreSummary();
    var safeName = "LKPD-Konfigurasi-Elektron.doc";
    var title = "LKPD Konfigurasi Elektron dan Bilangan Kuantum";
    var studentName = st.studentName && st.studentName.trim() ? st.studentName.trim() : "-";
    var groupName = st.groupName && st.groupName.trim() ? st.groupName.trim() : "-";
    var headers = st.observationHeaders || [];
    var rows = st.observations || [];
    var reflections = st.reflections || [];

    function formatMultiline(val) {
      return esc(val && String(val).trim() ? val : "-").replace(/\r?\n/g, "<br>");
    }

    var headerCells = headers.map(function (h) {
      return "<th>" + esc(h) + "</th>";
    }).join("");

    var bodyRows = rows.length > 0
      ? rows.map(function (row) {
          return "<tr>" + row.map(function (cell) {
            return "<td>" + esc(cell) + "</td>";
          }).join("") + "</tr>";
        }).join("")
      : '<tr><td colspan="' + Math.max(1, headers.length) + '" style="text-align:center;color:#64748b;">Belum ada data pengamatan yang dicatat.</td></tr>';

    var reflectionHtml = reflections.map(function (item, idx) {
      return '<div class="qa-box">'
        + '<p class="question"><strong>' + (idx + 1) + ". " + esc(item.question) + "</strong></p>"
        + '<p class="answer">' + formatMultiline(item.answer) + "</p>"
        + "</div>";
    }).join("");

    var dateText = "";
    try {
      dateText = new Date().toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    } catch (_) {
      dateText = new Date().toISOString().slice(0, 10);
    }

    var docHtml = "<!DOCTYPE html>"
      + '<html xmlns:o="urn:schemas-microsoft-com:office:office"'
      + ' xmlns:w="urn:schemas-microsoft-com:office:word"'
      + ' xmlns="http://www.w3.org/TR/REC-html40">'
      + '<head><meta charset="utf-8"><title>' + esc(title) + "</title>"
      + "<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->"
      + "<style>"
      + "@page WordSection1 { size: 21cm 29.7cm; margin: 2cm; }"
      + "div.WordSection1 { page: WordSection1; }"
      + "body { font-family: Calibri, Arial, sans-serif; font-size: 11pt; color: #0f172a; line-height: 1.45; }"
      + "h1 { font-size: 16pt; color: #0369a1; margin: 0 0 6pt 0; border-bottom: 2px solid #0369a1; padding-bottom: 4pt; }"
      + "h2 { font-size: 12.5pt; color: #0f172a; margin: 14pt 0 6pt 0; }"
      + ".meta-table, .data-table { width: 100%; border-collapse: collapse; margin-bottom: 10pt; }"
      + ".meta-table td { padding: 3pt 6pt; border: none; vertical-align: top; }"
      + ".data-table th, .data-table td { border: 1px solid #334155; padding: 5pt 6pt; font-size: 10pt; text-align: left; }"
      + ".data-table th { background-color: #e0f2fe; font-weight: bold; }"
      + ".qa-box { border: 1px solid #cbd5e1; padding: 6pt 8pt; margin-bottom: 8pt; background-color: #f8fafc; }"
      + ".question { margin: 0 0 4pt 0; } .answer { margin: 0; }"
      + ".footer-note { margin-top: 18pt; font-size: 9pt; color: #64748b; border-top: 1px solid #cbd5e1; padding-top: 6pt; }"
      + "</style></head><body>"
      + '<div class="WordSection1">'
      + "<h1>" + esc(title) + "</h1>"
      + '<table class="meta-table">'
      + '<tr><td style="width:140pt;"><strong>Nama Murid</strong></td><td>: ' + esc(studentName) + "</td></tr>"
      + "<tr><td><strong>Kelompok / Tim</strong></td><td>: " + esc(groupName) + "</td></tr>"
      + "<tr><td><strong>Tanggal</strong></td><td>: " + esc(dateText) + "</td></tr>"
      + "</table>"
      + "<h2>A. Tabel Data Pengamatan</h2>"
      + '<table class="data-table"><thead><tr>' + headerCells + "</tr></thead><tbody>" + bodyRows + "</tbody></table>"
      + "<h2>B. Pertanyaan Analisis &amp; Refleksi</h2>"
      + (reflectionHtml || "<p>-</p>")
      + "<h2>C. Ringkasan Evaluasi Penerapan</h2>"
      + "<p>Skor diperoleh: <strong>" + esc(summary.score) + "</strong> ("
      + esc(summary.correct) + " benar dari " + esc(summary.total) + " soal; "
      + esc(summary.answered) + " soal sudah dijawab).</p>"
      + '<p class="footer-note">Laboratorium Maya Konfigurasi Elektron &amp; Bilangan Kuantum &mdash; Wahyudi, UPT SMAN 1 Balongpanggang, Gresik, Jawa Timur.</p>'
      + "</div></body></html>";

    try {
      var blob = new Blob(["\uFEFF", docHtml], { type: "application/msword;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = safeName;
      document.body.appendChild(link);
      link.click();
      if (link.parentNode) link.parentNode.removeChild(link);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      global.LabApp.setStatus(".js-export-status", "Berhasil mengunduh " + safeName + ".", "ok");
      playSfx("complete");
    } catch (_) {
      global.LabApp.setStatus(".js-export-status", "Unduhan otomatis diblokir oleh peramban/iframe. Pastikan izin unduhan aktif.", "err");
      playSfx("wrong");
    }
  }

  function bindEvents() {
    var nameInput = document.getElementById("lkpd-student-name");
    var groupInput = document.getElementById("lkpd-group-name");
    if (nameInput) {
      nameInput.value = global.LabApp.state.studentName || "";
      nameInput.addEventListener("input", function () {
        global.LabApp.state.studentName = this.value;
        global.LabApp.saveState();
      });
    }
    if (groupInput) {
      groupInput.value = global.LabApp.state.groupName || "";
      groupInput.addEventListener("input", function () {
        global.LabApp.state.groupName = this.value;
        global.LabApp.saveState();
      });
    }

    var prevTable = document.getElementById("btn-table-prev");
    var nextTable = document.getElementById("btn-table-next");
    if (prevTable) {
      prevTable.addEventListener("click", function () {
        if (tablePageIndex > 0) {
          tablePageIndex -= 1;
          playSfx("click");
          renderTable();
        }
      });
    }
    if (nextTable) {
      nextTable.addEventListener("click", function () {
        var totalPages = Math.max(1, Math.ceil((global.LabApp.state.observations || []).length / ROWS_PER_PAGE));
        if (tablePageIndex < totalPages - 1) {
          tablePageIndex += 1;
          playSfx("click");
          renderTable();
        }
      });
    }

    var exportBtns = document.querySelectorAll(".js-export-doc");
    for (var i = 0; i < exportBtns.length; i++) {
      exportBtns[i].addEventListener("click", function () {
        playSfx("click");
        downloadLkpdAsDoc();
      });
    }

    var resetQuizBtn = document.getElementById("btn-quiz-reset");
    if (resetQuizBtn) {
      resetQuizBtn.addEventListener("click", function () {
        playSfx("click");
        global.LabApp.showConfirm(
          "Ulangi seluruh jawaban evaluasi dari awal?",
          function () {
            global.LabApp.state.quizAnswers = {};
            global.LabApp.saveState();
            renderQuiz();
            global.LabApp.setStatus(".js-export-status", "Evaluasi direset. Silakan kerjakan kembali.", "warn");
          }
        );
      });
    }
  }

  function init() {
    if (initialized) return;
    initialized = true;
    renderTable();
    renderReflections();
    renderQuiz();
    bindEvents();
  }

  global.LabLkpd = {
    init: init,
    renderTable: renderTable,
    renderReflections: renderReflections,
    renderQuiz: renderQuiz,
    exportDoc: downloadLkpdAsDoc
  };
})(window);
