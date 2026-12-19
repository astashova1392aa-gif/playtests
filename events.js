// Anonymous event logging for studio playtests (see TESTS.md, "Privacy and honesty").
// ENDPOINT: the URL of the owner's Google Apps Script web app (events.gs). Empty = log locally only.
// Open a page with #debug to see the events on screen.
const ENDPOINT = "https://script.google.com/macros/s/AKfycbxNfbkqlBD3Kf1pvjHCoB-5zVP_dxaa1ZU0v81KPhw6Exr7pjlJCYdwJQ_fi09btusXWw/exec";

const Events = (() => {
  const KEY = "studio-test-id";
  let id;
  try {
    id = localStorage.getItem(KEY);
    if (!id) { id = crypto.randomUUID(); localStorage.setItem(KEY, id); }
  } catch { id = "nostore-" + Math.random().toString(36).slice(2, 12); }
  const log = [];
  const debug = () => location.hash === "#debug";

  function send(test, ev, value) {
    const e = { id, test, ev, v: value == null ? "" : String(value).slice(0, 500),
                t: new Date().toISOString(), w: innerWidth };
    log.push(e);
    if (ENDPOINT) {
      const body = JSON.stringify(e);
      let sent = false;
      try { sent = navigator.sendBeacon(ENDPOINT, new Blob([body], { type: "text/plain" })); } catch {}
      if (!sent) fetch(ENDPOINT, { method: "POST", mode: "no-cors", body }).catch(() => {});
    }
    if (debug()) {
      let box = document.getElementById("debug-log");
      if (!box) {
        box = document.createElement("pre");
        box.id = "debug-log";
        box.style.cssText = "position:fixed;left:0;right:0;bottom:0;max-height:30vh;overflow:auto;margin:0;" +
          "padding:8px;font:12px/1.4 monospace;background:#000c;color:#9f9;z-index:99";
        document.body.append(box);
      }
      box.textContent = log.slice(-40).map(x => `${x.t.slice(11, 19)} ${x.test} ${x.ev} ${x.v}`).join("\n");
      box.scrollTop = box.scrollHeight;
    }
  }
  return { send, id, log };
})();
