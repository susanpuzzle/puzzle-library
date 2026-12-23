/*
 * Shared behaviour for the puzzles built from engine/: autosave, touch,
 * the on-screen keypad, the menus and the tap mode switch. The puzzle
 * itself is in each game's game.js, which calls puzzleReady() once it
 * has started and puzzleChanged() after every move or new puzzle.
 */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  // Never rename this key: friends would lose their saved games.
  var saveKey = "puzzle-library:" + document.body.dataset.game;
  var openedFromLink = location.hash.length > 1;
  var ready = false, saveTimer = null, keysShown = null, wasSolved = false, gaveUp = false;
  var api = {};

  function store(action) {
    // Private browsing can refuse storage; the puzzle still works.
    try { return action(localStorage); } catch (e) { return null; }
  }

  function readString(getter) {
    var ptr = getter(), text = UTF8ToString(ptr);
    api.free(ptr);
    return text;
  }

  function saveNow() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!ready) return;
    var text = readString(api.getSave);
    store(function (s) { s.setItem(saveKey, text); });
  }

  function restore() {
    var text = store(function (s) { return s.getItem(saveKey); });
    if (!text) return;
    var bytes = new TextEncoder().encode(text), pos = 0;
    savefile_read_callback = function (buf, len) {
      if (pos + len > bytes.length) return false;
      writeArrayToMemory(bytes.subarray(pos, pos + len), buf);
      pos += len;
      return true;
    };
    api.load();
    savefile_read_callback = null;
  }

  function notice(text) { $("notice").textContent = text; }

  function refresh() {
    var keys = readString(api.getKeys);
    if (keys !== keysShown) {
      keysShown = keys;
      var pad = $("keypad");
      pad.textContent = "";
      keys.split("\n").filter(Boolean).forEach(function (line) {
        var parts = line.split("\t"), button = document.createElement("button");
        button.type = "button";
        button.textContent = parts[1];
        button.addEventListener("click", function () {
          api.press(+parts[0]);
          onscreen_canvas.focus({ preventScroll: true });
        });
        pad.appendChild(button);
      });
      // The keypad changes how much room the puzzle has.
      window.dispatchEvent(new Event("resize"));
    }
    var solved = api.status() > 0;
    if (solved !== wasSolved)
      notice(!solved ? "" : gaveUp ? "Here is the solution. Choose New for another."
                                   : "Solved. Choose New for another.");
    gaveUp = false;
    wasSolved = solved;
  }

  window.puzzleChanged = function () {
    if (!ready) return;
    refresh();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 300);
  };

  window.puzzleReady = function () {
    document.body.classList.add("ready");
    api = {
      getSave: Module.cwrap("get_save_file", "number", []),
      getKeys: Module.cwrap("get_keys", "number", []),
      free: Module.cwrap("free_text_format", null, ["number"]),
      load: Module.cwrap("load_game", null, []),
      press: Module.cwrap("press_key", null, ["number"]),
      status: Module.cwrap("game_status", "number", []),
      down: Module.cwrap("mousedown", "boolean", ["number", "number", "number"]),
      move: Module.cwrap("mousemove", "boolean", ["number", "number", "number"]),
      up: Module.cwrap("mouseup", "boolean", ["number", "number", "number"])
    };
    if (openedFromLink) {
      // A shared puzzle only replaces your own saved game once you play it.
      history.replaceState(null, "", location.pathname + location.search);
    } else {
      restore();
    }
    ready = true;
    refresh();
    window.dispatchEvent(new Event("resize"));
    setUpTouch();
  };

  window.addEventListener("pagehide", function () { if (saveTimer) saveNow(); });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && saveTimer) saveNow();
  });

  /* Touch: a tap is a left click, press-and-hold is a right click, and
   * either can turn into a drag. The Mark switch swaps the two. */
  function setUpTouch() {
    var HOLD_MS = 400, SLOP = 9;
    var LEFT = 0, RIGHT = 2;
    var touch = null;

    function point(t) { return canvas_mouse_coords(t, onscreen_canvas); }
    function press(button) {
      clearTimeout(touch.timer);
      touch.button = button;
      api.down(touch.start.x, touch.start.y, button);
    }
    function finish() {
      if (!touch) return;
      if (touch.button === null) press(touch.primary);
      api.up(touch.last.x, touch.last.y, touch.button);
      touch = null;
    }

    onscreen_canvas.addEventListener("touchstart", function (event) {
      event.preventDefault();
      if (touch || event.touches.length > 1) return;
      onscreen_canvas.focus({ preventScroll: true });
      var t = event.changedTouches[0], mark = window.puzzleMarkMode;
      touch = {
        id: t.identifier, pageX: t.pageX, pageY: t.pageY,
        start: point(t), last: point(t), button: null,
        primary: mark ? RIGHT : LEFT, secondary: mark ? LEFT : RIGHT
      };
      touch.timer = setTimeout(function () { press(touch.secondary); }, HOLD_MS);
    }, { passive: false });

    onscreen_canvas.addEventListener("touchmove", function (event) {
      event.preventDefault();
      if (!touch) return;
      for (var t of event.changedTouches) {
        if (t.identifier !== touch.id) continue;
        touch.last = point(t);
        if (touch.button === null) {
          if (Math.hypot(t.pageX - touch.pageX, t.pageY - touch.pageY) < SLOP) return;
          press(touch.primary);
        }
        api.move(touch.last.x, touch.last.y, 1 << touch.button);
      }
    }, { passive: false });

    ["touchend", "touchcancel"].forEach(function (type) {
      onscreen_canvas.addEventListener(type, function (event) {
        event.preventDefault();
        for (var t of event.changedTouches)
          if (touch && t.identifier === touch.id) finish();
      }, { passive: false });
    });
  }

  /* Tap mode switch */
  function setMode(mark) {
    window.puzzleMarkMode = mark;
    $("mode-fill").setAttribute("aria-pressed", String(!mark));
    $("mode-mark").setAttribute("aria-pressed", String(mark));
  }
  $("mode-fill").addEventListener("click", function () { setMode(false); });
  $("mode-mark").addEventListener("click", function () { setMode(true); });
  setMode(false);

  // Runs before the game's own handler, so refresh() knows who solved it.
  $("solve").addEventListener("click", function () { gaveUp = true; }, true);

  /* Drop-down menus */
  function closeMenus(except) {
    document.querySelectorAll("#gamemenu .drop").forEach(function (drop) {
      if (drop === except) return;
      drop.classList.remove("open");
      drop.querySelector(".opener").setAttribute("aria-expanded", "false");
    });
  }
  document.querySelectorAll("#gamemenu .opener").forEach(function (opener) {
    opener.addEventListener("click", function () {
      var drop = opener.closest(".drop");
      closeMenus(drop);
      opener.setAttribute("aria-expanded", String(drop.classList.toggle("open")));
    });
  });
  document.addEventListener("click", function (event) {
    if (!event.target.closest("#gamemenu .opener") &&
        !event.target.closest("#gamemenu .drop li > div")) closeMenus(null);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenus(null);
  });

  /* Sharing: friends who open the link get exactly this puzzle. */
  $("share").addEventListener("click", function () {
    var getId = Module.cwrap("get_puzzle_id", "number", []);
    var link = location.href.split("#")[0] + "#" +
      encodeURI(readString(getId)).replace(/#/g, "%23");
    navigator.clipboard.writeText(link).then(function () {
      notice("Link copied. A friend who opens it gets this same puzzle.");
    }, function () {
      notice("Copying isn't allowed here. The link is: " + link);
    });
  });
})();
