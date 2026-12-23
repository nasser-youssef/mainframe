import puppeteer from 'puppeteer-core';

const URL = 'https://nasser-youssef.github.io/mainframe/';
const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const page = await browser.newPage();
await page.setViewport({ width: 1280, height: 800 });
const failures = [];
page.on('requestfailed', (r) => failures.push(['failed', r.url(), r.failure()?.errorText]));
page.on('response', (r) => { if (r.status() >= 400) failures.push(['status', r.status(), r.url()]); });
await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await new Promise((r) => setTimeout(r, 1500));

const info = await page.evaluate(() => {
  const nav = document.querySelector('header nav');
  const cta = [...document.querySelectorAll('header > a')];
  const navRect = nav.getBoundingClientRect();
  const kids = [...nav.children].map((s) => ({ html: s.innerHTML, text: JSON.stringify(s.textContent), rect: [s.getBoundingClientRect().x, s.getBoundingClientRect().width] }));
  return {
    navHTML: nav.innerHTML,
    navText: JSON.stringify(nav.textContent),
    navRect: [navRect.x, navRect.width],
    kids,
    ctas: cta.map((a) => ({ text: a.textContent.trim(), display: getComputedStyle(a).display, font: getComputedStyle(a).fontSize })),
  };
});
console.log(JSON.stringify(info, null, 1));
console.log('FAILURES', JSON.stringify(failures, null, 1));
await browser.close();
