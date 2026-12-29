// JTET portal: mobile nav, active link, back-to-top, year + quiz engine
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.textContent = open ? '✕' : '☰';
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') links.classList.remove('open');
    });
  }
  var page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    var href = (a.getAttribute('href') || '').split('#')[0];
    if (href === page) a.classList.add('active');
  });
  var toTop = document.getElementById('toTop');
  if (toTop) {
    window.addEventListener('scroll', function () {
      toTop.style.display = window.scrollY > 500 ? 'block' : 'none';
    }, { passive: true });
    toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
  }
  var yr = document.getElementById('year');
  if (yr) yr.textContent = new Date().getFullYear();
})();

// Free mock test engine — renders QUESTIONS, progress, instant result + explanations, restart
(function () {
  var form = document.getElementById('quiz');
  if (!form || typeof QUESTIONS === 'undefined') return;
  var prog = document.getElementById('progress');
  var fill = document.getElementById('progressFill');
  var tm = document.getElementById('timer');
  var total = QUESTIONS.length;
  var sec = 0, iv = null;

  function render() {
    form.innerHTML = '';
    QUESTIONS.forEach(function (q, i) {
      var d = document.createElement('div');
      d.className = 'q'; d.id = 'q' + i;
      d.innerHTML = '<p>' + (i + 1) + '. ' + q.q + '</p>' +
        q.o.map(function (o, j) {
          return '<label><input type="radio" name="q' + i + '" value="' + j + '">' + 'ABCD'[j] + ') ' + o + '</label>';
        }).join('');
      form.appendChild(d);
    });
    updateProgress();
  }
  function updateProgress() {
    var done = form.querySelectorAll('input:checked').length;
    prog.textContent = done + '/' + total + ' हल किए';
    if (fill) fill.style.width = (done / total * 100) + '%';
  }
  function startTimer() {
    sec = 0; tm.textContent = '⏱ 00:00';
    clearInterval(iv);
    iv = setInterval(function () {
      sec++;
      tm.textContent = '⏱ ' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    }, 1000);
  }
  form.addEventListener('change', function (e) {
    var qBox = e.target.closest('.q');
    if (qBox) {
      qBox.querySelectorAll('label').forEach(function (l) { l.classList.remove('selected'); });
      e.target.closest('label').classList.add('selected');
    }
    updateProgress();
  });
  render(); startTimer();

  var submitBtn = document.getElementById('submitBtn');
  var restartBtn = document.getElementById('restartBtn');
  submitBtn.onclick = function () {
    clearInterval(iv);
    var score = 0, attempted = 0;
    QUESTIONS.forEach(function (q, i) {
      var sel = form.querySelector('input[name=q' + i + ']:checked');
      var labels = document.querySelectorAll('#q' + i + ' label');
      labels[q.a].classList.add('correct');
      if (sel) {
        attempted++;
        if (+sel.value === q.a) score++; else labels[+sel.value].classList.add('wrong');
      }
      form.querySelectorAll('input[name=q' + i + ']').forEach(function (r) { r.disabled = true; });
      var e = document.createElement('div');
      e.className = 'exp';
      e.innerHTML = '✅ सही जवाब: <strong>' + 'ABCD'[q.a] + ') ' + q.o[q.a] + '</strong><br>' + q.e;
      document.getElementById('q' + i).appendChild(e);
    });
    var pct = Math.round(score / total * 100);
    var msg = pct >= 80 ? 'बहुत बढ़िया! आप सही दिशा में हैं। 🎉'
      : pct >= 60 ? 'अच्छा है — JTET passing स्तर के आस-पास हैं, थोड़ी और प्रैक्टिस करें।'
      : 'CDP व विषय के मूल concept दोहराएँ, सुधार ज़रूर होगा।';
    var r = document.getElementById('result');
    r.hidden = false;
    r.innerHTML = '<div class="score">' + score + '/' + total + '</div>' +
      '<p><strong>' + pct + '%</strong> · ' + msg + '</p>' +
      '<p>हल किए: ' + attempted + ' प्रश्न · समय: ' + tm.textContent.replace('⏱ ', '') + '</p>' +
      '<p>JTET के बाद सहायक आचार्य की फ्री तैयारी: <a href="https://sahayakacharya.devtrilochan.in" target="_blank" rel="noopener">sahayakacharya.devtrilochan.in</a></p>';
    r.scrollIntoView({ behavior: 'smooth' });
    submitBtn.disabled = true;
    if (restartBtn) restartBtn.hidden = false;
  };
  if (restartBtn) restartBtn.onclick = function () {
    document.getElementById('result').hidden = true;
    submitBtn.disabled = false;
    restartBtn.hidden = true;
    render(); startTimer();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
})();
