import puppeteer from "puppeteer"; // or import puppeteer from 'puppeteer-core';

(async () => {
  // Launch the browser and open a new blank page
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--disable-web-security", "--allow-file-access-from-files"],
  });
  const page = await browser.newPage();

  // console.log(__dirname);
  await page.goto(`file://${__dirname}/wasm/wez_slam.html`);
})();
