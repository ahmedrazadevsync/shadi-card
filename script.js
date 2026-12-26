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
    var fallback = "music.wav";
    audio = new Audio();
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0.5;
    audio.addEventListener("canplay", function () { if (opened) musicBtn.hidden = false; });
    audio.addEventListener("error", function () {
      if (audio.getAttribute("src") !== fallback) {
        audio.src = fallback;
        if (opened) playMusic();
        return;
      }
      audio = null;
      musicBtn.hidden = true;
    });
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
      confetti(window.innerWidth / 2, window.innerHeight * 0.35, 130);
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
    '<path d="M9 14L3 27L9 45H25L31 27L25 14Z" fill="currentColor" stroke="#c9a24d" stroke-width="2"/>' +
    '<path class="flame" d="M17 19L10 28L13 40H21L24 28Z" fill="#ffd978"/>' +
    '<path d="M11 45h12l-3 6h-6zM17 51v7" fill="#c9a24d" stroke="#c9a24d"/></svg>';

  [[6, 70], [20, 25], [72, 40], [86, 85]].forEach(function (pos, i) {
    var lantern = document.createElement("div");
    lantern.className = "lantern";
    lantern.style.left = pos[0] + "%";
    lantern.style.color = ["#e0245e", "#0f9d8a", "#7b4dff", "#f08a00"][i];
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
        svg += '<circle class="bulb" fill="' + ["#ff5c8a", "#ffd54a", "#3ee6c4", "#a88bff", "#ff9a3c"][n % 5] + '" cx="' + x + '" cy="' + (y + 4) + '" r="3.2" style="animation-delay:-' +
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
    var colors = ["#ff4f7b", "#ffb400", "#ff8fab", "#ffe27a", "#ff7a2f"];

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

  /* ---------- Confetti ---------- */
  var confettiColors = ["#ff4f7b", "#ffb400", "#14c7b3", "#8b5cf6", "#ff7a2f", "#ffe27a", "#3aa9ff"];
  var pieces = [], confettiFrame = null;

  function confetti(x, y, count) {
    if (reduceMotion) return;
    var canvas = $("#confetti");
    var ctx = canvas.getContext("2d");
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    for (var i = 0; i < count; i++) {
      var angle = Math.random() * Math.PI * 2, speed = 2 + Math.random() * 7;
      pieces.push({
        x: x, y: y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 5,
        size: 5 + Math.random() * 6, turn: Math.random() * 6, life: 70 + Math.random() * 50,
        color: confettiColors[i % confettiColors.length]
      });
    }
    if (confettiFrame) return;
    (function step() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      pieces = pieces.filter(function (p) { return p.life > 0 && p.y < canvas.height + 20; });
      pieces.forEach(function (p) {
        p.vy += 0.18; p.vx *= 0.98; p.vy *= 0.99;
        p.x += p.vx; p.y += p.vy; p.turn += 0.2; p.life--;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.turn);
        ctx.globalAlpha = Math.min(1, p.life / 30);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2 * Math.abs(Math.cos(p.turn)) + 2);
        ctx.restore();
      });
      confettiFrame = pieces.length ? requestAnimationFrame(step) : null;
    })();
  }

  /* ---------- Scratch stickers over the event dates ---------- */
  var foils = {
    nikah: ["#0fb5a2", "#7ee0c3", "#f6d365", "#12998e"],
    baraat: ["#ff3d77", "#ff9a3c", "#ffd54a", "#e0245e"],
    walima: ["#7b4dff", "#d65db1", "#ffc75f", "#4b6cff"]
  };

  $$(".scratch").forEach(function (box) {
    var canvas = $("canvas", box);
    var ctx = canvas.getContext("2d");
    var colors = foils[box.closest("section").id];
    var down = false, done = false, lastPoint = null, width = 0, height = 0;

    function paint() {
      /* offsetWidth ignores the scale animation on the parent */
      if (done || !canvas.offsetWidth) return;
      if (canvas.offsetWidth === width && canvas.offsetHeight === height) return;
      width = canvas.offsetWidth;
      height = canvas.offsetHeight;
      canvas.width = width * 2;
      canvas.height = height * 2;
      ctx.setTransform(2, 0, 0, 2, 0, 0);
      var g = ctx.createLinearGradient(0, 0, width, height);
      colors.forEach(function (c, i) { g.addColorStop(i / (colors.length - 1), c); });
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);
      for (var i = 0; i < 90; i++) {
        ctx.fillStyle = "rgba(255,255,255," + (0.2 + Math.random() * 0.5) + ")";
        ctx.beginPath();
        ctx.arc(Math.random() * width, Math.random() * height, Math.random() * 2.2, 0, 7);
        ctx.fill();
      }
      ctx.setLineDash([7, 5]);
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.strokeRect(8, 8, width - 16, height - 16);
      ctx.setLineDash([]);
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff";
      ctx.shadowColor = "rgba(0,0,0,.45)";
      ctx.shadowBlur = 6;
      ctx.font = "700 23px Georgia, serif";
      ctx.fillText("\u2728 Scratch here \u2728", width / 2, height / 2 + 2);
      ctx.font = "italic 15px Georgia, serif";
      ctx.fillText("to reveal the date", width / 2, height / 2 + 26);
      ctx.shadowBlur = 0;
      box.classList.add("ready");
    }

    function reveal() {
      if (done) return;
      done = true;
      box.classList.add("revealed");
      canvas.tabIndex = -1;
      var r = box.getBoundingClientRect();
      confetti(r.left + r.width / 2, r.top + r.height / 2, 90);
      if (navigator.vibrate) navigator.vibrate(40);
    }

    function pointOf(e) {
      var r = canvas.getBoundingClientRect();
      return { x: (e.clientX - r.left) * width / r.width, y: (e.clientY - r.top) * height / r.height };
    }

    function scratchTo(e) {
      var p = pointOf(e);
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineWidth = 38;
      ctx.lineCap = ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(p.x + 0.1, p.y);
      ctx.stroke();
      lastPoint = p;
    }

    function scratchedEnough() {
      var data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      var clear = 0, total = 0;
      for (var i = 3; i < data.length; i += 64) { total++; if (data[i] < 60) clear++; }
      return clear / total > 0.4;
    }

    canvas.addEventListener("pointerdown", function (e) {
      down = true;
      canvas.setPointerCapture(e.pointerId);
      lastPoint = pointOf(e);
      scratchTo(e);
    });
    canvas.addEventListener("pointermove", function (e) { if (down && !done) scratchTo(e); });
    ["pointerup", "pointercancel"].forEach(function (name) {
      canvas.addEventListener(name, function () {
        down = false;
        if (!done && scratchedEnough()) reveal();
      });
    });
    canvas.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); reveal(); }
    });

    paint();
    window.addEventListener("resize", paint);
  });

  /* ---------- Flowers on the names page ---------- */
  (function blooms() {
    var spots = [["-34px", "-30px", 130, "#ff5c8a"], ["58px", "-38px", 76, "#ffb400"], ["-30px", "70px", 70, "#14b8a6"],
      ["calc(100% - 96px)", "calc(100% - 100px)", 130, "#8b5cf6"], ["calc(100% - 140px)", "calc(100% - 44px)", 76, "#ff7a2f"],
      ["calc(100% - 44px)", "calc(100% - 160px)", 70, "#ff5c8a"]];
    spots.forEach(function (s, i) {
      var svg = '<svg viewBox="-50 -50 100 100" style="left:' + s[0] + ";top:" + s[1] + ";width:" + s[2] + 'px;animation-delay:-' + i * 3 + 's">';
      for (var a = 0; a < 360; a += 45) svg += '<ellipse cx="0" cy="-27" rx="13" ry="22" fill="' + s[3] + '" opacity=".75" transform="rotate(' + a + ')"/>';
      $("#blooms").insertAdjacentHTML("beforeend", svg + '<circle r="13" fill="#ffd54a"/><circle r="6" fill="#c9771a"/></svg>');
    });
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
