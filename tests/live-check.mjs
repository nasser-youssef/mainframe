import puppeteer from 'puppeteer-core';

const URL = 'https://nasser-youssef.github.io/mainframe/';
const OUT = '/downloads';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(...a);

const browser = await puppeteer.launch({
  executablePath: '/usr/bin/google-chrome',
  headless: 'new',
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required', '--mute-audio'],
});

async function newPage(width, height, mobile = false) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 2, isMobile: mobile, hasTouch: mobile });
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.errors = errors;
  return page;
}

// ---------- 1. Desktop ----------
const d = await newPage(1280, 800);
await d.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(1200);
await d.screenshot({ path: `${OUT}/mainframe-desktop-typing.png` });

const mid = await d.evaluate(() => {
  const p = document.querySelector('p');
  return {
    typed: p ? p.innerText.trim() : null,
    cursor: !!document.querySelector('p span[aria-hidden="true"]'),
    pillsOpacity: getComputedStyle(document.querySelectorAll('button')[0].parentElement).opacity,
  };
});
log('MID-TYPING', JSON.stringify(mid));

await sleep(4200);
await d.screenshot({ path: `${OUT}/mainframe-desktop.png` });

const desktop = await d.evaluate(() => {
  const p = document.querySelector('p');
  const logo = document.querySelector('header span');
  const nav = document.querySelector('header nav');
  const cta = document.querySelector('header a');
  const cs = (el) => (el ? getComputedStyle(el) : null);
  return {
    fullText: p.innerText.trim(),
    cursorGone: !document.querySelector('p span[aria-hidden="true"]'),
    bodyFont: getComputedStyle(document.body).fontFamily,
    logoFont: cs(logo).fontFamily,
    logoText: logo.textContent,
    logoSize: cs(logo).fontSize,
    navText: nav.innerText.replace(/\n/g, '|'),
    navFontSize: cs(nav).fontSize,
    navDisplay: cs(nav).display,
    ctaText: cta.textContent.trim(),
    fontsLoaded: [
      document.fonts.check('16px HelveticaNowDisplay-Medium'),
      document.fonts.check('16px HelveticaNowDisplayW01-Rg'),
    ],
    heroHeight: document.querySelector('section').getBoundingClientRect().height,
    viewport: [window.innerWidth, window.innerHeight],
  };
});
log('DESKTOP', JSON.stringify(desktop, null, 1));

// ---------- 2. Video + scrub ----------
const videoBefore = await d.evaluate(() => {
  const v = document.querySelector('video');
  return {
    src: v.currentSrc,
    duration: v.duration,
    readyState: v.readyState,
    networkState: v.networkState,
    error: v.error ? { code: v.error.code, message: v.error.message } : null,
    muted: v.muted,
    paused: v.paused,
    objectFit: getComputedStyle(v).objectFit,
    objectPosition: getComputedStyle(v).objectPosition,
    position: getComputedStyle(v).position,
    zIndex: getComputedStyle(v).zIndex,
    rect: [v.getBoundingClientRect().width, v.getBoundingClientRect().height],
  };
});
log('VIDEO-BEFORE', JSON.stringify(videoBefore));

await d.mouse.move(200, 400);
for (let x = 200; x <= 900; x += 35) { await d.mouse.move(x, 400); await sleep(25); }
await sleep(900);
const videoAfter = await d.evaluate(() => {
  const v = document.querySelector('video');
  return { currentTime: v.currentTime, readyState: v.readyState };
});
log('VIDEO-AFTER-FORWARD', JSON.stringify(videoAfter));

for (let x = 900; x >= 300; x -= 35) { await d.mouse.move(x, 400); await sleep(25); }
await sleep(900);
const videoBack = await d.evaluate(() => document.querySelector('video').currentTime);
log('VIDEO-AFTER-BACK', videoBack);

// ---------- 3. Copy button ----------
await d.browser().defaultBrowserContext().overridePermissions(URL, ['clipboard-read', 'clipboard-write']);
const copyBtn = await d.evaluateHandle(() => {
  const btns = [...document.querySelectorAll('button')];
  return btns.find((b) => b.textContent.includes('REACH US'));
});
await copyBtn.asElement().click();
await sleep(400);
const clip = await d.evaluate(async () => {
  try { return await navigator.clipboard.readText(); } catch (e) { return 'ERR: ' + e.message; }
});
const copiedState = await d.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find((b) => b.textContent.includes('REACH US'));
  return { label: btn.getAttribute('aria-label'), live: btn.querySelector('[aria-live]').textContent, svgPaths: btn.querySelectorAll('svg path').length };
});
log('CLIPBOARD', JSON.stringify({ clip, ...copiedState }));

// ---------- 4. Mobile ----------
const m = await newPage(390, 844, true);
await m.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
await sleep(5000);
await m.screenshot({ path: `${OUT}/mainframe-mobile.png` });

const mobileClosed = await m.evaluate(() => {
  const overlay = document.getElementById('mobile-menu');
  const btn = document.querySelector('header button');
  const header = document.querySelector('header');
  return {
    overlayOpacity: getComputedStyle(overlay).opacity,
    overlayPointer: getComputedStyle(overlay).pointerEvents,
    overlayBg: getComputedStyle(overlay).backgroundColor,
    overlayZ: getComputedStyle(overlay).zIndex,
    headerZ: getComputedStyle(header).zIndex,
    hamburgerDisplay: getComputedStyle(btn).display,
    navDisplay: getComputedStyle(document.querySelector('header nav')).display,
    ctaDisplay: getComputedStyle(document.querySelector('header a')).display,
    heroJustify: getComputedStyle(document.querySelector('section')).justifyContent,
    heroPaddingBottom: getComputedStyle(document.querySelector('section')).paddingBottom,
    linkSize: getComputedStyle(overlay.querySelector('a')).fontSize,
    hasTouch: 'ontouchstart' in window,
  };
});
log('MOBILE-CLOSED', JSON.stringify(mobileClosed));

await m.click('header button');
await sleep(600);
await m.screenshot({ path: `${OUT}/mainframe-mobile-menu.png` });
const mobileOpen = await m.evaluate(() => {
  const overlay = document.getElementById('mobile-menu');
  const bars = [...document.querySelectorAll('header button span')];
  return {
    overlayOpacity: getComputedStyle(overlay).opacity,
    overlayPointer: getComputedStyle(overlay).pointerEvents,
    barTransforms: bars.map((b) => getComputedStyle(b).transform),
    barOpacities: bars.map((b) => getComputedStyle(b).opacity),
    ariaExpanded: document.querySelector('header button').getAttribute('aria-expanded'),
  };
});
log('MOBILE-OPEN', JSON.stringify(mobileOpen));

await m.click('header button');
await sleep(600);
const mobileReclosed = await m.evaluate(() => ({
  overlayOpacity: getComputedStyle(document.getElementById('mobile-menu')).opacity,
  overlayPointer: getComputedStyle(document.getElementById('mobile-menu')).pointerEvents,
}));
log('MOBILE-RECLOSED', JSON.stringify(mobileReclosed));

log('CONSOLE-ERRORS-DESKTOP', JSON.stringify(d.errors));
log('CONSOLE-ERRORS-MOBILE', JSON.stringify(m.errors));

await browser.close();
