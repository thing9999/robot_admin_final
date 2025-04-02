import puppeteer from "puppeteer"; // or import puppeteer from 'puppeteer-core';

(async () => {
  // Launch the browser and open a new blank page
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--disable-web-security"],
  });
  const page = await browser.newPage();

  // Navigate the page to a URL
  await page.goto("file:///Users/kevin/lg/robot_admin/apps/webview/test.html");

  // Set screen size
  //   await page.setViewport({ width: 0, height: 0 });

  //   await browser.close();
})();
