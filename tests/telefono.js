// Sul telefono (390 px) nessuna sezione deve far scorrere la pagina di lato: si apre ogni attività con i giochi,
// si passa da tutte le sezioni e si segnala la pagina più larga dello schermo, con l'elemento che trabocca.
const { REPO, server, watch, fine, catalogo, chromium } = require("./comune");
const fs = require("fs"), path = require("path");

(async () => {
  const { s, base } = await server();
  const browser = await chromium.launch();
  const errs = [], fails = [];
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  watch(page, errs, "telefono");
  const act = catalogo().filter(p => fs.readFileSync(path.join(REPO, p, "index.html"), "utf8").includes("assets/giochi.js"));
  for (const p of act) {
    await page.goto(base + p + "/");
    await page.waitForTimeout(250);
    const ids = await page.evaluate(() => [...document.querySelectorAll("main > section[id]")].map(x => x.id));
    for (const id of ids) {
      await page.evaluate(i => { location.hash = i; }, id);
      await page.waitForTimeout(100);
      const r = await page.evaluate(() => {
        const sw = document.documentElement.scrollWidth;
        if (sw <= innerWidth + 2) return null;
        const chi = [...document.querySelectorAll("section.on *")].filter(e => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX === "visible");
        const e = chi[chi.length - 1];
        return sw + " px" + (e ? ", trabocca " + e.tagName.toLowerCase() + (e.className ? "." + String(e.className).split(" ")[0] : "") : "");
      });
      if (r) fails.push(p + "#" + id + ": " + r);
    }
  }
  console.log(act.length + " attività controllate a 390 px");
  await browser.close(); s.close();
  fine(errs, fails, "telefono");
})();
