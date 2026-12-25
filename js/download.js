/* =====================================================================
   The "Download for Windows" button: points at the newest Crow
   release in the public downloads repository that has the one-file
   installer (releases tagged crow-v<x>, file ...-setup.exe), so a new
   version needs no change to the website. Until GitHub answers, or if it does
   not, the button gives the setup file named in download.html: an
   older Crow updates itself.
   ===================================================================== */
(function () {
  "use strict";

  var btn = document.getElementById("get-crow");
  var repo = (window.PS || {}).DOWNLOADS_REPO;
  if (!btn || !repo) return;

  // releases before Crow 2.5 have only a zip, which customers cannot install
  function setup(rel) { return (rel.assets || []).find(function (a) { return /setup\.exe$/i.test(a.name); }); }

  fetch("https://api.github.com/repos/" + repo + "/releases?per_page=30")
    .then(function (r) { return r.ok ? r.json() : []; })
    .then(function (list) {
      // the highest version, whatever order GitHub lists them in
      var ver = function (x) { return (x.tag_name.match(/\d+/g) || []).map(Number); };
      var newer = function (a, b) {
        var p = ver(a), q = ver(b);
        for (var i = 0; i < Math.max(p.length, q.length); i++) {
          if ((p[i] || 0) !== (q[i] || 0)) return (p[i] || 0) > (q[i] || 0) ? a : b;
        }
        return a;
      };
      var rel = (list || []).filter(function (x) {
        return !x.draft && !x.prerelease && /^crow-v/.test(x.tag_name || "") && setup(x);
      }).reduce(function (best, x) { return best ? newer(best, x) : x; }, null);
      if (!rel) return;
      var asset = setup(rel);
      btn.href = asset.browser_download_url;
      var note = document.getElementById("get-crow-note");
      if (note) {
        var mb = " · " + Math.round(asset.size / 1048576) + " MB";
        note.textContent = "Version " + rel.tag_name.replace(/^crow-v/, "") + mb + " · Windows 10 & 11";
      }
    })
    .catch(function () { /* keep the setup file in the page */ });
})();
