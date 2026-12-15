/* ==========================================================================
   Application Bootstrap
   ========================================================================== */

(function () {
  window._A = {
    config: {
      v: "?1",
      isLocal: false,
      psd: {
        d: { w: 1600, h: 1000 },
        m: { w: 375, h: 800 },
      },
    },
    route: {
      new: { url: "/", page: "ho" },
      old: { url: false, page: false },
    },
    is: { 404: false, ho: true, wo: false, ab: false },
    was: { ho: false, wo: false, ab: false },
  };

  function boot() {
    const { Engine, Intro, Mutation, Controller } = window.SITE_APP;
    new Controller({
      device: "d",
      engine: Engine,
      transition: {
        intro: Intro,
        mutation: Mutation,
      },
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
