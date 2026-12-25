/* Page logic. Details badalne ke liye config.js edit karein, is file ko nahi. */
(function () {
  "use strict";

  var C = window.CONFIG;
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  if (!C) {
    $("#configError").hidden = false;
    $("#cover").hidden = true;
    document.body.classList.remove("locked");
    return;
  }
  root.classList.add("js");

  /* ---------- Fill in the details from config.js ---------- */
  $$("[data-field]").forEach(function (el) {
    var value = C[el.getAttribute("data-field")] || "";
    el.textContent = value;
    if (el.classList.contains("parents")) el.hidden = !value;
  });
  $("#monogram").textContent = C.bride.charAt(0) + " & " + C.groom.charAt(0);
  document.title = C.bride + " & " + C.groom + " | Wedding Invitation";

  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

  function formatDate(text) {
    var p = String(text).split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2]));
    if (p.length !== 3 || isNaN(d)) return { full: text, weekday: "", day: "", month: text };
    return {
      full: DAYS[d.getUTCDay()] + ", " + p[2] + " " + MONTHS[p[1] - 1] + " " + p[0],
      weekday: DAYS[d.getUTCDay()],
      day: p[2],
      month: MONTHS[p[1] - 1]
    };
  }

  function formatTime(text) {
    var p = String(text).split(":");
    var h = Number(p[0]);
    if (p.length < 2 || isNaN(h)) return text;
    return (h % 12 || 12) + ":" + p[1] + " " + (h < 12 ? "AM" : "PM");
  }

  $$(".event").forEach(function (section) {
    var ev = C[section.getAttribute("data-event")];
    var date = formatDate(ev.date);
    var set = function (attr, value) {
      $$("[" + attr + "]", section).forEach(function (el) { el.textContent = value; });
    };
    set("data-date", date.full);
    set("data-weekday", date.weekday);
    set("data-day", date.day);
    set("data-month", date.month);
    set("data-time", formatTime(ev.time));
    set("data-venue", ev.venue);
    set("data-area", ev.area);
    $("[data-map]", section).href =
      "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(ev.venue + ", " + ev.area);
  });

  /* ---------- RSVP ---------- */
  var number = String(C.whatsappNumber).replace(/[\s+\-()]/g, "");
  var numberOk = /^\d{10,15}$/.test(number);
  var rsvp = $("#rsvp");
  if (numberOk) {
    rsvp.href = "https://wa.me/" + number + "?text=" + encodeURIComponent(C.whatsappMessage);
  } else {
    rsvp.href = "#closing";
    rsvp.removeAttribute("target");
    rsvp.addEventListener("click", function (e) {
      e.preventDefault();
      toast("WhatsApp number abhi config.js mein set nahi hua.");
    });
  }

  var toastTimer;
  function toast(message) {
    var el = $("#toast");
    el.textContent = message;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 3000);
  }

  /* ---------- Music (optional file) ---------- */
  var musicBtn = $("#musicBtn");
  var audio = null;
  var opened = false;
  if (C.musicFile) {
    audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.5;
    audio.addEventListener("canplay", function () { if (opened) musicBtn.hidden = false; });
    audio.addEventListener("error", function () { audio = null; musicBtn.hidden = true; });
    audio.addEventListener("play", function () { setMusicState(true); });
    audio.addEventListener("pause", function () { setMusicState(false); });
    audio.src = C.musicFile;
  }

  function setMusicState(on) {
    musicBtn.setAttribute("aria-pressed", String(on));
    musicBtn.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
  }

  function playMusic() {
    if (!audio) return;
    var promise = audio.play();
    if (promise) promise.catch(function () { /* guest can tap the button */ });
  }

  musicBtn.addEventListener("click", function () {
    if (!audio) return;
    if (audio.paused) playMusic(); else audio.pause();
  });

  /* Pause when the guest switches to another app, resume on return */
  var resumeOnReturn = false;
  document.addEventListener("visibilitychange", function () {
    if (!audio) return;
    if (document.hidden) { resumeOnReturn = !audio.paused; audio.pause(); }
    else if (resumeOnReturn) playMusic();
  });

  /* ---------- Opening the envelope ---------- */
  var cover = $("#cover");
  var main = $("#main");
  main.inert = true;

  $("#openBtn").addEventListener("click", function () {
    if (opened) return;
    opened = true;
    window.scrollTo(0, 0);
    cover.classList.add("opening");
    playMusic();               // must happen inside the tap
    setTimeout(function () {
      cover.classList.add("gone");
      document.body.classList.remove("locked");
      main.inert = false;
      if (audio && audio.readyState >= 2) musicBtn.hidden = false;
      startReveals();
    }, reduceMotion ? 0 : 2200);
  });

  /* ---------- Scroll reveals ---------- */
  function startReveals() {
    var items = $$(".reveal");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (el) { el.classList.add("visible"); });
      $("#nikah").classList.add("in-view");
      return;
    }
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { observer.observe(el); });

    new IntersectionObserver(function (entries, obs) {
      if (entries[0].isIntersecting) { $("#nikah").classList.add("in-view"); obs.disconnect(); }
    }, { threshold: 0.2 }).observe($("#nikah"));
  }

  /* ---------- Nikah: hanging lanterns ---------- */
  var lanternSvg =
    '<svg viewBox="0 0 34 58"><path d="M17 0v6M9 14q8-10 16 0z" fill="#c9a24d" stroke="#c9a24d"/>' +
    '<path d="M9 14L3 27L9 45H25L31 27L25 14Z" fill="#06382c" stroke="#c9a24d" stroke-width="2"/>' +
    '<path class="flame" d="M17 19L10 28L13 40H21L24 28Z" fill="#ffd978"/>' +
    '<path d="M11 45h12l-3 6h-6zM17 51v7" fill="#c9a24d" stroke="#c9a24d"/></svg>';

  [[6, 70], [20, 25], [72, 40], [86, 85]].forEach(function (pos, i) {
    var lantern = document.createElement("div");
    lantern.className = "lantern";
    lantern.style.left = pos[0] + "%";
    lantern.style.transitionDelay = i * 0.18 + "s";
    lantern.innerHTML = '<div class="lantern-swing" style="animation-delay:-' + i * 1.3 + 's">' +
      '<i style="height:' + pos[1] + 'px"></i>' + lanternSvg + "</div>";
    $("#lanterns").appendChild(lantern);
  });

  /* ---------- Baraat: marigold garland ---------- */
  [9, 6, 4, 3, 2, 2, 2, 3, 4, 6, 9].forEach(function (beads, i) {
    var strand = document.createElement("div");
    strand.className = "strand";
    strand.style.animationDelay = -i * 0.4 + "s";
    strand.innerHTML = new Array(beads + 2).join("<b></b>");
    $("#garland").appendChild(strand);
  });

  /* ---------- Walima: stars and fairy lights ---------- */
  for (var s = 0; s < 45; s++) {
    var star = document.createElement("span");
    star.className = "star";
    star.style.left = Math.random() * 100 + "%";
    star.style.top = Math.random() * 65 + "%";
    star.style.animationDelay = -Math.random() * 3 + "s";
    $("#stars").appendChild(star);
  }

  (function fairyLights() {
    /* three drooping wires, bulbs placed along each curve */
    var wires = [
      [[0, 8], [100, 75], [200, 12]],
      [[200, 12], [300, 80], [400, 6]],
      [[0, 45], [200, 150], [400, 40]]
    ];
    var svg = '<svg viewBox="0 0 400 110">';
    var n = 0;
    wires.forEach(function (w) {
      svg += '<path d="M' + w[0] + " Q" + w[1] + " " + w[2] + '"/>';
      for (var i = 1; i < 9; i++) {
        var t = i / 9, u = 1 - t;
        var x = u * u * w[0][0] + 2 * u * t * w[1][0] + t * t * w[2][0];
        var y = u * u * w[0][1] + 2 * u * t * w[1][1] + t * t * w[2][1];
        svg += '<circle class="bulb" cx="' + x + '" cy="' + (y + 4) + '" r="3.2" style="animation-delay:-' +
          ((n++ * 0.37) % 1.8).toFixed(2) + 's"/>';
      }
    });
    $("#fairy").innerHTML = svg + "</svg>";
  })();

  /* ---------- Baraat: falling rose petals ---------- */
  (function petals() {
    var canvas = $("#petals");
    if (reduceMotion || !canvas.getContext || !("IntersectionObserver" in window)) return;
    var ctx = canvas.getContext("2d");
    var w = 0, h = 0, frame = null, last = 0, list = [];
    var colors = ["#e0405f", "#c22b4c", "#f07a8f", "#a81d3f"];

    function resize() {
      var ratio = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * ratio;
      canvas.height = h * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function newPetal(anywhere) {
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : -20,
        size: 6 + Math.random() * 7,
        speed: 30 + Math.random() * 45,
        phase: Math.random() * 6.28,
        spin: 0.5 + Math.random() * 1.5,
        color: colors[Math.floor(Math.random() * colors.length)]
      };
    }

    function draw(now) {
      var dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      ctx.clearRect(0, 0, w, h);
      list.forEach(function (p, i) {
        p.y += p.speed * dt;
        p.phase += p.spin * dt;
        p.x += Math.sin(p.phase) * 24 * dt;
        if (p.y > h + 20) list[i] = newPetal(false);
        var s = p.size;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.phase);
        ctx.scale(1, 0.55 + 0.45 * Math.abs(Math.cos(p.phase * 1.7)));
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.moveTo(0, s);
        ctx.bezierCurveTo(-s * 1.3, s * 0.2, -s * 0.8, -s, 0, -s * 0.55);
        ctx.bezierCurveTo(s * 0.8, -s, s * 1.3, s * 0.2, 0, s);
        ctx.fill();
        ctx.restore();
      });
      frame = requestAnimationFrame(draw);
    }

    /* only animate while the Baraat page is on screen */
    new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting && !frame) {
        resize();
        if (!list.length) for (var i = 0; i < 32; i++) list.push(newPetal(true));
        last = performance.now();
        frame = requestAnimationFrame(draw);
      } else if (!entries[0].isIntersecting && frame) {
        cancelAnimationFrame(frame);
        frame = null;
      }
    }).observe($("#baraat"));

    window.addEventListener("resize", function () { if (frame) resize(); });
  })();

  /* ---------- Countdown (Pakistan time, UTC+5) ---------- */
  var target = new Date(C.nikah.date + "T" + C.nikah.time + ":00+05:00").getTime();

  function setNumber(id, value) {
    var el = $(id);
    var text = String(value).length < 2 ? "0" + value : String(value);
    if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove("tick");
    void el.offsetWidth;
    el.classList.add("tick");
  }

  function update() {
    if (isNaN(target)) return;
    var left = Math.floor((target - Date.now()) / 1000);
    var done = left <= 0;
    $("#timer").hidden = done;
    $("#arrived").hidden = !done;
    if (done) return;
    setNumber("#cdDays", Math.floor(left / 86400));
    setNumber("#cdHours", Math.floor(left / 3600) % 24);
    setNumber("#cdMins", Math.floor(left / 60) % 60);
    setNumber("#cdSecs", left % 60);
  }
  update();
  setInterval(update, 1000);
})();
