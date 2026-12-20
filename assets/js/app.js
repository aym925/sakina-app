/* ==========================================================================
   سَكينة — المحرّك
   حساب المواقيت فلكيًا داخل المتصفح، مشغّل صوت واحد، وصفحات بلا مكتبات.
   ========================================================================== */

(function () {
  "use strict";

  var Q = window.SAKINA_QURAN || { SURAHS: [], LOCAL_SURAHS: {}, VERSES: [] };
  var D = window.SAKINA_DATA || { ADHKAR: [], CITIES: [], METHODS: [] };
  var I = window.SAKINA_ICONS;
  var R = window.SAKINA_RECITERS || [["ar.alafasy", "مشاري راشد العفاسي"]];
  var CACHE = {};
  function reciterId() { return LS.get("reciter", "ar.alafasy"); }
  function reciterName(id) {
    var r = R.filter(function (x) { return x[0] === (id || reciterId()); })[0];
    return r ? r[1] : R[0][1];
  }
  var PAGE = document.body.dataset.page || "home";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var LS = {
    get: function (k, d) { try { var v = localStorage.getItem("sk-" + k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem("sk-" + k, v); } catch (e) {} }
  };
  var esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };

  /* ====================== حساب المواقيت ====================== */
  var P = (function () {
    var rad = function (d) { return d * Math.PI / 180; };
    var deg = function (r) { return r * 180 / Math.PI; };

    function julian(y, m, d) {
      if (m <= 2) { y -= 1; m += 12; }
      var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
      return Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524.5;
    }
    function sun(jul) {
      var Dd = jul - 2451545.0;
      var g = (357.529 + 0.98560028 * Dd) % 360;
      var q = (280.459 + 0.98564736 * Dd) % 360;
      var L = (q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g))) % 360;
      var e = 23.439 - 0.00000036 * Dd;
      var RA = deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(L)), Math.cos(rad(L)))) / 15;
      var decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(L))));
      var eqt = q / 15 - ((RA + 24) % 24);
      return { decl: decl, eqt: eqt };
    }
    function hourAngle(angle, lat, decl) {
      var c = (-Math.sin(rad(angle)) - Math.sin(rad(lat)) * Math.sin(rad(decl))) /
              (Math.cos(rad(lat)) * Math.cos(rad(decl)));
      if (c > 1 || c < -1) return NaN;
      return deg(Math.acos(c)) / 15;
    }
    function compute(date, lat, lon, fajrA, ishaA, asrF) {
      var tz = -date.getTimezoneOffset() / 60;
      var jul = julian(date.getFullYear(), date.getMonth() + 1, date.getDate()) + 0.5 - lon / 360;
      var s = sun(jul);
      var zuhr = 12 + tz - lon / 15 - s.eqt;
      var t0 = hourAngle(0.833, lat, s.decl);
      var asrAlt = deg(Math.atan(1 / (asrF + Math.tan(rad(Math.abs(lat - s.decl))))));
      return {
        fajr: zuhr - hourAngle(fajrA, lat, s.decl),
        sunrise: zuhr - t0,
        dhuhr: zuhr,
        asr: zuhr + hourAngle(-asrAlt, lat, s.decl),
        maghrib: zuhr + t0,
        isha: zuhr + hourAngle(ishaA, lat, s.decl),
        tz: tz
      };
    }
    function fmt(h) {
      if (!isFinite(h)) return "—";
      var t = ((h % 24) + 24) % 24;
      var hh = Math.floor(t), mm = Math.round((t - hh) * 60);
      if (mm === 60) { hh = (hh + 1) % 24; mm = 0; }
      return pad(hh) + ":" + pad(mm);
    }
    function minutes(h) { return isFinite(h) ? (((h % 24) + 24) % 24) * 60 : null; }
    return { compute: compute, fmt: fmt, minutes: minutes };
  })();

  var PRAYER_NAMES = [
    ["fajr", "الفجر", "sunrise"], ["sunrise", "الشروق", "sunrise"],
    ["dhuhr", "الظهر", "sun"], ["asr", "العصر", "sun"],
    ["maghrib", "المغرب", "sunset"], ["isha", "العشاء", "moon"]
  ];

  function currentCity() {
    var saved = LS.get("city", "");
    for (var i = 0; i < D.CITIES.length; i++) if (D.CITIES[i][0] === saved) return D.CITIES[i];
    return D.CITIES[0];
  }
  function currentMethod() {
    var idx = parseInt(LS.get("method", "0"), 10);
    if (!(idx >= 0 && idx < D.METHODS.length)) idx = 0;
    return D.METHODS[idx];
  }
  function dayTimes(date) {
    var c = currentCity(), m = currentMethod();
    var t = P.compute(date || new Date(), c[1], c[2], m[1], m[2], m[3]);
    t.city = c[0];
    return t;
  }
  function nextPrayer(t) {
    var now = new Date();
    var nowMin = now.getHours() * 60 + now.getMinutes();
    var order = ["fajr", "dhuhr", "asr", "maghrib", "isha"];
    for (var i = 0; i < order.length; i++) {
      var mins = P.minutes(t[order[i]]);
      if (mins !== null && mins > nowMin) return { key: order[i], mins: mins, left: mins - nowMin };
    }
    var tomorrow = new Date(now.getTime() + 864e5);
    var tf = P.minutes(dayTimes(tomorrow).fajr);
    return { key: "fajr", mins: tf, left: (tf === null ? null : (1440 - nowMin) + tf), tomorrow: true };
  }
  var HIJRI_MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  function hijriParts(date) {
    var d = date.getDate(), m = date.getMonth() + 1, y = date.getFullYear();
    if (m <= 2) { y -= 1; m += 12; }
    var A = Math.floor(y / 100), B = 2 - A + Math.floor(A / 4);
    var jd = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + B - 1524;
    var l = jd - 1948440 + 10632;
    var n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    var jj = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
             Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - jj) / 15) * Math.floor((17719 * jj) / 50) -
        Math.floor(jj / 16) * Math.floor((15238 * jj) / 43) + 29;
    var hm = Math.floor((24 * l) / 709);
    var hd = l - Math.floor((709 * hm) / 24);
    var hy = 30 * n + jj - 30;
    return { d: hd, m: hm, y: hy };
  }
  function hijriToday() {
    var h = hijriParts(new Date());
    return h.d + " " + HIJRI_MONTHS[(h.m - 1 + 12) % 12] + " " + h.y + " هـ";
  }
  function gregorianToday() {
    try {
      return new Intl.DateTimeFormat("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date());
    } catch (e) { return ""; }
  }

  /* ====================== مشغّل الصوت ====================== */
  var Player = {
    audio: new Audio(),
    queue: [],
    i: 0,
    bar: null,
    init: function () {
      var self = this;
      if (!this.bar) {
        var html =
          '<div class="player" id="player" data-active="false">' +
            '<div class="wrap">' +
              '<div class="player__meta">' +
                '<div class="player__title" id="pl-title">—</div>' +
                '<div class="player__sub" id="pl-sub"></div>' +
              "</div>" +
              '<div class="player__bar"><div class="player__fill" id="pl-fill"></div></div>' +
              '<div class="player__ctrl">' +
                '<button class="player__btn" id="pl-prev" aria-label="السابق">' + I.icon("prev") + "</button>" +
                '<button class="player__btn player__btn--main" id="pl-toggle" aria-label="تشغيل">' + I.icon("play") + "</button>" +
                '<button class="player__btn" id="pl-next" aria-label="التالي">' + I.icon("next") + "</button>" +
                '<button class="player__btn" id="pl-close" aria-label="إغلاق">' + I.icon("close") + "</button>" +
              "</div>" +
            "</div>" +
          "</div>";
        document.body.insertAdjacentHTML("beforeend", html);
        this.bar = $("#player");
        $("#pl-toggle").addEventListener("click", function () { self.toggle(); });
        $("#pl-next").addEventListener("click", function () { self.next(); });
        $("#pl-prev").addEventListener("click", function () { self.prev(); });
        $("#pl-close").addEventListener("click", function () { self.stop(); });
        this.audio.addEventListener("timeupdate", function () {
          var f = self.audio.duration ? (self.audio.currentTime / self.audio.duration) * 100 : 0;
          var fill = $("#pl-fill");
          if (fill) fill.style.width = f + "%";
        });
        this.audio.addEventListener("ended", function () { self.next(); });
        this.audio.addEventListener("play", function () { self.setIcon(true); });
        this.audio.addEventListener("pause", function () { self.setIcon(false); });
        this.audio.addEventListener("error", function () {
          var sub = $("#pl-sub");
          if (sub) sub.textContent = "تعذّر تحميل التلاوة — تحقّق من الاتصال";
        });
      }
    },
    setIcon: function (playing) {
      var b = $("#pl-toggle");
      if (b) b.innerHTML = I.icon(playing ? "pause" : "play");
    },
    load: function (item) {
      $("#pl-title").textContent = item.title || "";
      $("#pl-sub").textContent = item.sub || "";
      this.audio.src = item.url;
      this.bar.dataset.active = "true";
      document.body.style.paddingBlockEnd = "";
    },
    play: function (list, index) {
      this.init();
      this.queue = list || [];
      this.i = index || 0;
      if (!this.queue.length) return;
      this.load(this.queue[this.i]);
      var p = this.audio.play();
      if (p && p.catch) p.catch(function () {});
      this.markActive();
    },
    toggle: function () {
      if (this.audio.paused) this.audio.play().catch(function () {}); else this.audio.pause();
    },
    next: function () {
      if (this.i + 1 >= this.queue.length) { this.setIcon(false); return; }
      this.i++; this.load(this.queue[this.i]); this.audio.play().catch(function () {}); this.markActive();
    },
    prev: function () {
      if (this.i === 0) { this.audio.currentTime = 0; return; }
      this.i--; this.load(this.queue[this.i]); this.audio.play().catch(function () {}); this.markActive();
    },
    stop: function () {
      this.audio.pause();
      this.bar.dataset.active = "false";
      this.queue = []; this.i = 0;
      this.markActive();
    },
    markActive: function () {
      $$("[data-ayah]").forEach(function (el) { el.classList.remove("ayah--active"); });
      var cur = this.queue[this.i];
      if (cur && cur.ayah) {
        var el = document.querySelector('[data-ayah="' + cur.ayah + '"]');
        if (el) el.classList.add("ayah--active");
      }
    }
  };
  window.SAKINA_PLAYER = Player;

  /* ====================== بناء الصفحات ====================== */
  function verseOfDay() {
    if (!Q.VERSES.length) return null;
    var start = new Date(new Date().getFullYear(), 0, 0);
    var day = Math.floor((Date.now() - start.getTime()) / 864e5);
    return Q.VERSES[day % Q.VERSES.length];
  }

  function renderHome() {
    var host = $("#verse-card");
    if (host) {
      var v = verseOfDay();
      if (!v) {
        host.innerHTML = stateHTML("empty", "لا توجد آية محمّلة", "ملف البيانات لم يُقرأ. أعد تحميل الصفحة.");
      } else {
        host.innerHTML =
          '<div class="ayah-card">' +
            '<span class="ayah-card__corner ayah-card__corner--tl">' + I.ornamentCorner(26) + "</span>" +
            '<span class="ayah-card__corner ayah-card__corner--tr">' + I.ornamentCorner(26) + "</span>" +
            '<span class="ayah-card__corner ayah-card__corner--bl">' + I.ornamentCorner(26) + "</span>" +
            '<span class="ayah-card__corner ayah-card__corner--br">' + I.ornamentCorner(26) + "</span>" +
            '<p class="ayah-card__text">' + esc(v.t) + "</p>" +
            '<div class="ayah-card__meta"><span>سورة ' + esc(v.s) + " · الآية " + esc(v.an) + "</span></div>" +
            '<button class="btn btn--ghost btn--sm" id="verse-play" data-icon="volume">استمع للآية</button>' +
          "</div>";
        $("#verse-play").addEventListener("click", function () {
          Player.play([{ url: v.a, title: "سورة " + v.s, sub: "الآية " + v.an }], 0);
        });
      }
    }

    var np = $("#next-prayer");
    if (np) {
      var t = dayTimes();
      var n = nextPrayer(t);
      var label = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" }[n.key];
      np.innerHTML =
        '<div class="next-prayer">' +
          '<div class="next-prayer__label">الصلاة القادمة في ' + esc(t.city) + (n.tomorrow ? " · غدًا" : "") + "</div>" +
          '<div class="next-prayer__name">' + label + "</div>" +
          '<div class="next-prayer__time num">' + P.fmt(n.mins / 60) + "</div>" +
          '<div class="next-prayer__left">' + (n.left === null ? "—" : "بعد " + Math.floor(n.left / 60) + " ساعة و" + Math.round(n.left % 60) + " دقيقة") + "</div>" +
        "</div>";
    }

    var lr = $("#last-read");
    var grid = $(".two-col");
    if (grid && lr) grid.dataset.single = "true";
    if (lr) {
      var last = LS.get("lastread", "");
      if (last) {
        var s = Q.SURAHS.filter(function (x) { return String(x[0]) === String(last); })[0];
        if (s) {
          if (grid) grid.dataset.single = "false";
          lr.innerHTML =
            '<a class="door" href="surah.html?id=' + s[0] + '">' +
              '<div class="door__icon">' + I.icon("bookmark") + "</div>" +
              "<h3>أكمل من حيث توقّفت</h3>" +
              "<p>سورة " + esc(s[1]) + " · " + s[2] + " آية</p>" +
            "</a>";
        }
      }
    }
  }

  function renderReciterChips() {
    var host = $("#reciters");
    if (!host) return;
    host.innerHTML = R.map(function (r) {
      return '<span class="chip" style="cursor:default">' + esc(r[1]) + "</span>";
    }).join("");
  }

  function stateHTML(kind, title, body, action) {
    return '<div class="state' + (kind === "error" ? " state--error" : "") + '">' +
      '<div class="state__icon">' + I.icon(kind === "error" ? "alert" : "inbox") + "</div>" +
      "<h3>" + esc(title) + "</h3><p>" + esc(body) + "</p>" + (action || "") + "</div>";
  }

  function renderQuranList() {
    var host = $("#surah-list");
    if (!host) return;
    var q = ($("#q") && $("#q").value || "").trim();
    var filter = host.dataset.filter || "all";
    var list = Q.SURAHS.filter(function (s) {
      if (filter === "local" && !Q.LOCAL_SURAHS[s[0]]) return false;
      if (filter === "م" && s[3] !== "م") return false;
      if (filter === "د" && s[3] !== "د") return false;
      if (!q) return true;
      return s[1].indexOf(q) !== -1 || String(s[0]) === q;
    });
    var count = $("#surah-count");
    if (count) count.textContent = list.length + " سورة";
    if (!list.length) {
      host.innerHTML = stateHTML("empty", "لا سورة بهذا الاسم",
        "جرّب كتابة جزء من اسم السورة أو رقمها. الفهرس يحوي السور 114 كاملة.",
        '<button class="btn btn--ghost btn--sm" id="reset-q">إزالة البحث</button>');
      var r = $("#reset-q");
      if (r) r.addEventListener("click", function () { $("#q").value = ""; renderQuranList(); });
      return;
    }
    host.innerHTML = list.map(function (s) {
      var local = !!Q.LOCAL_SURAHS[s[0]];
      return '<a class="surah-row" href="surah.html?id=' + s[0] + '">' +
        '<span class="surah-row__num">' + s[0] + "</span>" +
        "<div><div class=\"surah-row__name\">" + esc(s[1]) + "</div>" +
        '<div class="surah-row__meta">' + s[2] + " آية · " + (s[3] === "م" ? "مكية" : "مدنية") + "</div></div>" +
        '<div class="surah-row__tail">' +
          (local ? '<span class="badge badge--local">مضمّنة</span>' : '<span class="badge">من الشبكة</span>') +
          I.icon("chevron-left") +
        "</div></a>";
    }).join("");
  }

  function renderSurah() {
    var host = $("#reader");
    if (!host) return;
    var id = parseInt(new URLSearchParams(location.search).get("id") || "1", 10);
    var meta = Q.SURAHS.filter(function (s) { return s[0] === id; })[0];
    if (!meta) {
      host.innerHTML = stateHTML("error", "لا سورة بهذا الرقم",
        "الرابط يشير إلى سورة غير موجودة في الفهرس. ارجع إلى فهرس السور واختر منها.",
        '<a class="btn btn--ghost btn--sm" href="quran.html">إلى الفهرس</a>');
      return;
    }
    document.title = "سورة " + meta[1] + " — سَكينة";
    var titleEl = $("#surah-title");
    if (titleEl) titleEl.textContent = "سورة " + meta[1];
    var metaEl = $("#surah-meta");
    if (metaEl) metaEl.textContent = meta[2] + " آية · " + (meta[3] === "م" ? "مكية" : "مدنية");
    LS.set("lastread", String(id));

    var prev = $("#prev-surah"), next = $("#next-surah");
    if (prev) {
      if (id > 1) { prev.href = "surah.html?id=" + (id - 1); prev.classList.remove("hidden"); }
      else prev.classList.add("hidden");
    }
    if (next) {
      if (id < 114) { next.href = "surah.html?id=" + (id + 1); next.classList.remove("hidden"); }
      else next.classList.add("hidden");
    }

    var ed = reciterId();
    var key = ed + ":" + id;
    if (CACHE[key]) { paintSurah(meta, CACHE[key]); return; }
    if (ed === "ar.alafasy" && Q.LOCAL_SURAHS[id]) {
      CACHE[key] = Q.LOCAL_SURAHS[id].a;
      paintSurah(meta, CACHE[key]);
      return;
    }
    host.innerHTML = '<div class="stack-4">' +
      '<div class="skeleton"><div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>' +
      '<div class="skeleton"><div class="sk"></div><div class="sk"></div><div class="sk"></div><div class="sk"></div></div>' +
      "</div>";
    fetch("https://api.alquran.cloud/v1/surah/" + id + "/" + ed)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        var ayahs = j.data.ayahs.map(function (a) { return [a.numberInSurah, a.text, a.audio]; });
        CACHE[key] = ayahs;
        paintSurah(meta, ayahs);
      })
      .catch(function () {
        host.innerHTML = stateHTML("error", "تعذّر جلب السورة",
          "النص والتلاوة يُجلبان عند فتح السورة. تحقّق من اتصالك ثم أعد المحاولة، أو اختر قارئًا آخر.",
          '<button class="btn btn--ghost btn--sm" id="retry-surah">أعد المحاولة</button>');
        var b = $("#retry-surah");
        if (b) b.addEventListener("click", renderSurah);
      });
  }

  /* إزالة البسملة من نص الآية الأولى لأنها تُعرض في سطر مستقل */
  function stripBasmala(text) {
    var MARKS = /[\u064B-\u0652\u0670\u06D6-\u06ED\u0640\s]/;
    var compact = text.replace(/[\u064B-\u0652\u0670\u06D6-\u06ED\u0640]/g, "")
      .replace(/[\u0671\u0622\u0623\u0625]/g, "ا").replace(/\s+/g, "");
    var target = "بسماللهالرحمنالرحيم";
    if (compact.indexOf(target) !== 0) return text;
    var count = 0, i = 0;
    for (; i < text.length && count < target.length; i++) {
      if (!MARKS.test(text[i])) count++;
    }
    return text.slice(i).replace(/^\s+/, "");
  }

  function paintSurah(meta, ayahs) {
    var host = $("#reader");
    var queue = ayahs.map(function (a) {
      return { url: a[2], title: "سورة " + meta[1], sub: "الآية " + a[0], ayah: a[0] };
    });
    host.innerHTML =
      '<div class="reader" id="reader-inner">' +
        '<div class="reader__head">' +
          '<div class="reader__title">سورة ' + esc(meta[1]) + "</div>" +
          (meta[0] !== 1 && meta[0] !== 9 ? '<div class="reader__basmala">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>' : "") +
          '<div class="reader__reciter">تلاوة ' + esc(reciterName()) + "</div>" +
          '<div class="divider-orn">' + I.ornamentStar(24) + "</div>" +
        "</div>" +
        ayahs.map(function (a, ai) {
          var txt = (ai === 0 && meta[0] !== 1 && meta[0] !== 9) ? stripBasmala(a[1]) : a[1];
          return '<div class="ayah" data-ayah="' + a[0] + '">' +
            '<p class="ayah__text">' + esc(txt) + '<span class="ayah__mark">' + a[0] + "</span></p>" +
            '<div class="ayah__bar">' +
              '<button class="btn btn--quiet btn--sm" data-play="' + a[0] + '">' + I.icon("volume") + " استماع</button>" +
              '<span class="ayah__n">الآية ' + a[0] + "</span>" +
            "</div></div>";
        }).join("") +
      "</div>";

    $$("[data-play]", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var n = parseInt(btn.dataset.play, 10);
        var idx = queue.findIndex(function (q) { return q.ayah === n; });
        Player.play(queue, idx < 0 ? 0 : idx);
      });
    });
    var playAll = $("#play-surah");
    if (playAll) playAll.onclick = function () { Player.play(queue, 0); };
  }

  function renderAdhkar() {
    var host = $("#adhkar-host");
    if (!host) return;
    var activeId = host.dataset.cat || D.ADHKAR[0].id;
    var cat = D.ADHKAR.filter(function (c) { return c.id === activeId; })[0] || D.ADHKAR[0];
    var today = new Date().toISOString().slice(0, 10);

    $$("[data-cat]").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.cat === cat.id));
    });
    var note = $("#adhkar-note");
    if (note) note.textContent = cat.note;

    host.innerHTML = '<div class="stack-4">' + cat.items.map(function (it, idx) {
      var key = "dhikr-" + cat.id + "-" + idx + "-" + today;
      var done = parseInt(LS.get(key, "0"), 10);
      var finished = done >= it.c;
      return '<article class="dhikr">' +
        '<p class="dhikr__text">' + esc(it.t) + "</p>" +
        '<div class="dhikr__foot">' +
          '<span class="dhikr__source">' + esc(it.s) + " · يُقال " + it.c + (it.c === 1 ? " مرة" : " مرات") + "</span>" +
          '<button class="counter' + (finished ? " counter--done" : "") + '" data-key="' + key + '" data-target="' + it.c + '" data-done="' + done + '">' +
            (finished ? I.icon("check") : "") +
            '<span class="counter__n">' + done + "</span> من " + it.c +
          "</button>" +
        "</div></article>";
    }).join("") + "</div>";

    $$(".counter", host).forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = parseInt(btn.dataset.target, 10);
        var done = parseInt(btn.dataset.done, 10) + 1;
        if (done > target) done = target;
        btn.dataset.done = String(done);
        LS.set(btn.dataset.key, String(done));
        btn.classList.toggle("counter--done", done >= target);
        btn.innerHTML = (done >= target ? I.icon("check") : "") +
          '<span class="counter__n">' + done + "</span> من " + target;
      });
    });
  }

  function renderPrayer() {
    var host = $("#prayer-times");
    if (!host) return;
    var sel = $("#city"), msel = $("#method");
    if (sel && !sel.options.length) {
      sel.innerHTML = D.CITIES.map(function (c) {
        return '<option value="' + esc(c[0]) + '">' + esc(c[0]) + "</option>";
      }).join("");
      sel.value = currentCity()[0];
      sel.addEventListener("change", function () { LS.set("city", sel.value); renderPrayer(); });
    }
    if (msel && !msel.options.length) {
      msel.innerHTML = D.METHODS.map(function (m, i) {
        return '<option value="' + i + '">' + esc(m[0]) + "</option>";
      }).join("");
      msel.value = LS.get("method", "0");
      msel.addEventListener("change", function () { LS.set("method", msel.value); renderPrayer(); });
    }

    var t = dayTimes();
    var n = nextPrayer(t);
    host.innerHTML = '<div class="times-strip">' + PRAYER_NAMES.map(function (p) {
      var v = P.fmt(t[p[0]]);
      return '<div class="time-cell' + (p[0] === n.key ? " time-cell--next" : "") + '">' +
        '<div class="time-cell__name">' + p[1] + "</div>" +
        '<div class="time-cell__val num">' + v + "</div></div>";
    }).join("") + "</div>";

    var info = $("#prayer-info");
    if (info) {
      info.innerHTML =
        '<div class="kv__row"><span class="kv__k">المدينة</span><span class="kv__v">' + esc(t.city) + "</span></div>" +
        '<div class="kv__row"><span class="kv__k">التاريخ الهجري</span><span class="kv__v">' + esc(hijriToday()) + "</span></div>" +
        '<div class="kv__row"><span class="kv__k">التاريخ الميلادي</span><span class="kv__v">' + esc(gregorianToday()) + "</span></div>" +
        '<div class="kv__row"><span class="kv__k">طريقة الحساب</span><span class="kv__v">' + esc(currentMethod()[0]) + "</span></div>" +
        '<div class="kv__row"><span class="kv__k">فرق التوقيت</span><span class="kv__v">UTC' + (t.tz >= 0 ? "+" : "") + t.tz + "</span></div>";
    }
    var np = $("#prayer-next");
    if (np) {
      var label = { fajr: "الفجر", dhuhr: "الظهر", asr: "العصر", maghrib: "المغرب", isha: "العشاء" }[n.key];
      np.innerHTML =
        '<div class="next-prayer">' +
          '<div class="next-prayer__label">الصلاة القادمة' + (n.tomorrow ? " · غدًا" : "") + "</div>" +
          '<div class="next-prayer__name">' + label + "</div>" +
          '<div class="next-prayer__time num">' + P.fmt(n.mins / 60) + "</div>" +
          '<div class="next-prayer__left">' + (n.left === null ? "—" : "بعد " + Math.floor(n.left / 60) + " ساعة و" + Math.round(n.left % 60) + " دقيقة") + "</div>" +
        "</div>";
    }
    var loc = $("#geo");
    if (loc) {
      loc.onclick = function () {
        if (!navigator.geolocation) {
          info.insertAdjacentHTML("afterbegin", '<p class="micro" style="color:var(--c-warn-text)">المتصفح لا يدعم تحديد الموقع.</p>');
          return;
        }
        loc.textContent = "جارٍ التحديد…";
        navigator.geolocation.getCurrentPosition(function (pos) {
          var m = currentMethod();
          var t2 = P.compute(new Date(), pos.coords.latitude, pos.coords.longitude, m[1], m[2], m[3]);
          t2.city = "موقعك الحالي";
          var n2 = nextPrayer(t2);
          host.innerHTML = '<div class="times-strip">' + PRAYER_NAMES.map(function (p) {
            return '<div class="time-cell' + (p[0] === n2.key ? " time-cell--next" : "") + '">' +
              '<div class="time-cell__name">' + p[1] + "</div>" +
              '<div class="time-cell__val num">' + P.fmt(t2[p[0]]) + "</div></div>";
          }).join("") + "</div>";
          loc.textContent = "استخدم موقعي الحالي";
        }, function () {
          loc.textContent = "تعذّر تحديد الموقع";
        }, { timeout: 8000 });
      };
    }
  }

  /* ====================== التشغيل ====================== */
  document.addEventListener("DOMContentLoaded", function () {
    I.hydrateIcons();
    var menu = $(".menu-btn"), nav = $("#nav");
    if (menu && nav) {
      menu.addEventListener("click", function () {
        var open = nav.dataset.open === "true";
        nav.dataset.open = String(!open);
        menu.setAttribute("aria-expanded", String(!open));
      });
      $$("a", nav).forEach(function (a) { a.addEventListener("click", function () { nav.dataset.open = "false"; }); });
    }

    $$("[data-reciter]").forEach(function (sel) {
      sel.innerHTML = R.map(function (r) {
        return '<option value="' + esc(r[0]) + '">' + esc(r[1]) + "</option>";
      }).join("");
      sel.value = reciterId();
      sel.addEventListener("change", function () {
        LS.set("reciter", sel.value);
        $$("[data-reciter]").forEach(function (x) { x.value = sel.value; });
        if (PAGE === "surah") renderSurah();

      });
    });

    var q = $("#q");
    if (q) q.addEventListener("input", renderQuranList);
    $$("[data-filter]").forEach(function (b) {
      b.addEventListener("click", function () {
        $$("[data-filter]").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
        b.setAttribute("aria-pressed", "true");
        $("#surah-list").dataset.filter = b.dataset.filter;
        renderQuranList();
      });
    });
    $$("[data-cat]").forEach(function (b) {
      b.addEventListener("click", function () {
        $("#adhkar-host").dataset.cat = b.dataset.cat;
        renderAdhkar();
      });
    });

    if (PAGE === "home") { renderHome(); renderReciterChips(); }
    if (PAGE === "quran") {
      renderQuranList();
      var cont = $("#continue-reading");
      var last = LS.get("lastread", "");
      if (cont && last) {
        cont.href = "surah.html?id=" + last;
        var nm = Q.SURAHS.filter(function (x) { return String(x[0]) === String(last); })[0];
        if (nm) cont.textContent = "تابع سورة " + nm[1];
      }
    }
    if (PAGE === "surah") renderSurah();
    if (PAGE === "adhkar") renderAdhkar();
    if (PAGE === "prayer") renderPrayer();
  });
})();
