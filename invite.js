/* CoolerPop friend-invite page. No cookies, tracking, or analytics. */
(function () {
  // Real CoolerPop friend codes never use 0, O, 1, I, or L.
  var CODE_RE = /^CP-[A-HJ-KM-NP-Z2-9]{5}$/i;

  function inviteCodeFromPath(pathname) {
    var path = pathname || "";
    if (path.length > 1 && path.charAt(path.length - 1) === "/") {
      path = path.slice(0, -1);
    }
    if (path === "/add") {
      return { invite: true, code: "" };
    }
    if (path.indexOf("/add/") !== 0) {
      return { invite: false, code: "" };
    }
    var raw = path.slice(5);
    try {
      raw = decodeURIComponent(raw);
    } catch (e) {
      return { invite: true, code: "" };
    }
    if (raw.indexOf("/") !== -1) {
      return { invite: true, code: "" };
    }
    return { invite: true, code: raw };
  }

  function validCode(code) {
    return CODE_RE.test(code) ? code.toUpperCase() : "";
  }

  function setHidden(el, hidden) {
    if (!el) return;
    if (hidden) el.setAttribute("hidden", "");
    else el.removeAttribute("hidden");
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try {
        if (document.execCommand("copy")) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        reject(err);
      }
      document.body.removeChild(area);
    });
  }

  function renderInvite(code) {
    var valid = validCode(code);
    var heading = document.getElementById("invite-heading");
    var generic = document.getElementById("invite-generic");
    var codeBlock = document.getElementById("invite-code-block");
    var codeValue = document.getElementById("invite-code");
    var copyBtn = document.getElementById("copy-code");
    var copyStatus = document.getElementById("copy-status");
    var steps = document.getElementById("invite-steps");

    if (heading) heading.textContent = "Your friend invited you to CoolerPop!";

    if (valid) {
      setHidden(generic, true);
      setHidden(codeBlock, false);
      setHidden(steps, false);
      if (codeValue) codeValue.textContent = valid;
      if (copyBtn) {
        copyBtn.disabled = false;
        copyBtn.onclick = function () {
          copyText(valid).then(function () {
            if (copyStatus) copyStatus.textContent = "Friend code copied.";
          }).catch(function () {
            if (copyStatus) copyStatus.textContent = "Copy the code shown above.";
          });
        };
      }
    } else {
      setHidden(generic, false);
      setHidden(codeBlock, true);
      setHidden(steps, false);
      if (codeValue) codeValue.textContent = "";
      if (copyBtn) copyBtn.disabled = true;
      if (copyStatus) copyStatus.textContent = "";
    }
  }

  function showInviteView() {
    setHidden(document.getElementById("invite-view"), false);
    setHidden(document.getElementById("not-found-view"), true);
    document.title = "CoolerPop friend invite - Rouei Games";
  }

  function showNotFoundView() {
    setHidden(document.getElementById("invite-view"), true);
    setHidden(document.getElementById("not-found-view"), false);
    document.title = "Page not found - Rouei Games";
  }

  var parsed = inviteCodeFromPath(window.location.pathname);
  var isErrorPage = document.body && document.body.getAttribute("data-page") === "error";

  if (isErrorPage) {
    if (parsed.invite) {
      showInviteView();
      renderInvite(parsed.code);
    } else {
      showNotFoundView();
    }
  } else {
    renderInvite(parsed.code);
  }
})();
