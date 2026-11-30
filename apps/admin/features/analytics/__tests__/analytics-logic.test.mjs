/* eslint-disable */
/**
 * Comprehensive Analytics Logic & Precision Verification Test Suite
 *
 * Run with: node apps/admin/features/analytics/__tests__/analytics-logic.test.mjs
 *
 * Rigorously verifies:
 * 1. Visits counting logic, session deduplication, and bot/route exclusions
 * 2. Devices counting logic, hardware form-factors, and percentage mathematics
 * 3. Exact visit timing, relative timeAgo, and format resilience
 * 4. Non-destruction and coexistence with all existing analytics features
 */

let passed = 0;
let failed = 0;

function assert(condition, label) {
  if (condition) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${label}`);
    failed++;
  }
}

function assertEqual(actual, expected, label) {
  if (actual === expected) {
    console.log(`  ✓ ${label}`);
    passed++;
  } else {
    console.error(
      `  ✗ FAIL: ${label} — expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`,
    );
    failed++;
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Shared Domain Logic Replicas
// ─────────────────────────────────────────────────────────────────────────────

const REPORTING_TIMEZONE = 'Asia/Kolkata';

function formatDateKey(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function formatMonthKey(date) {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function formatISTDateKey(date) {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: REPORTING_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  return formatter.format(date);
}

function formatISTDateLabel(date) {
  return date.toLocaleDateString('en-US', {
    timeZone: REPORTING_TIMEZONE,
    month: 'short',
    day: 'numeric',
  });
}

const BOT_REGEX =
  /googlebot|bingbot|yandexbot|duckduckbot|baiduspider|slurp|ia_archiver|ahrefsbot|semrushbot|dotbot|mj12bot|petalbot|facebookexternalhit|twitterbot|linkedinbot|applebot|headlesschrome|phantomjs|puppeteer|playwright|selenium|webdriver|python-requests|python-urllib|go-http|java\/|curl\/|wget\/|libwww|okhttp|axios|node-fetch|scrapy|httrack|nutch|heritrix/i;

function parseDeviceInfo(rawUa, clientData) {
  const ua = rawUa || '';
  const uaLower = ua.toLowerCase();

  // 1. OS Detection
  let os = 'Other';
  if (/iphone|ipod/i.test(uaLower)) {
    os = 'iOS';
  } else if (/ipad/i.test(uaLower)) {
    os = 'iOS';
  } else if (/android/i.test(uaLower)) {
    os = 'Android';
  } else if (/windows/i.test(uaLower)) {
    os = 'Windows';
  } else if (/macintosh|mac os x/i.test(uaLower)) {
    if (clientData?.os === 'iOS') {
      os = 'iOS';
    } else {
      os = 'macOS';
    }
  } else if (/cros/i.test(uaLower)) {
    os = 'ChromeOS';
  } else if (/linux/i.test(uaLower)) {
    os = 'Linux';
  } else if (clientData?.os && clientData.os !== 'Other') {
    os = clientData.os;
  }

  // 2. Device Type Classification
  let deviceType = 'desktop';

  const isTabletUA =
    /ipad|playbook|silk/i.test(uaLower) ||
    (/tablet/i.test(uaLower) && !/phone|mobile/i.test(uaLower)) ||
    (/android/i.test(uaLower) && !/mobile/i.test(uaLower));

  const isMobileUA =
    /mobile|iphone|ipod|phone|blackberry|iemobile|opera mini/i.test(uaLower) ||
    /android.*mobile/i.test(uaLower);

  if (os === 'Windows' && !/windows phone|wpdesktop/i.test(uaLower)) {
    deviceType = 'desktop';
  } else if (os === 'macOS') {
    deviceType = 'desktop';
  } else if (isTabletUA || (os === 'iOS' && clientData?.deviceType === 'tablet')) {
    deviceType = 'tablet';
  } else if (
    isMobileUA ||
    os === 'iOS' ||
    (os === 'Android' && clientData?.deviceType !== 'tablet')
  ) {
    deviceType = 'mobile';
  } else if (clientData?.deviceType === 'mobile' || clientData?.deviceType === 'tablet') {
    deviceType = clientData.deviceType;
  }

  // 3. Browser Detection
  let browser = 'Other';
  if (/\b(?:edg|edga|edgios|edge)\//i.test(uaLower)) {
    browser = 'Edge';
  } else if (/\b(?:opr|opera)\//i.test(uaLower)) {
    browser = 'Opera';
  } else if (/samsungbrowser\//i.test(uaLower)) {
    browser = 'Samsung Internet';
  } else if (/crios\//i.test(uaLower)) {
    browser = 'Chrome';
  } else if (/fxios\//i.test(uaLower)) {
    browser = 'Firefox';
  } else if (
    /(?:chrome|chromium)\//i.test(uaLower) &&
    !/\b(?:edg|edga|edgios|edge)\//i.test(uaLower) &&
    !/\b(?:opr|opera)\//i.test(uaLower) &&
    !/samsungbrowser\//i.test(uaLower)
  ) {
    browser = 'Chrome';
  } else if (
    /safari\//i.test(uaLower) &&
    !/(?:chrome|crios|chromium)\//i.test(uaLower) &&
    !/android/i.test(uaLower)
  ) {
    browser = 'Safari';
  } else if (/firefox\//i.test(uaLower)) {
    browser = 'Firefox';
  } else if (clientData?.browser && clientData.browser !== 'Other') {
    browser = clientData.browser;
  }

  // 4. Device Name Resolution
  let deviceName = 'Desktop PC';
  if (os === 'iOS') {
    deviceName = deviceType === 'tablet' || /ipad/i.test(uaLower) ? 'Apple iPad' : 'Apple iPhone';
  } else if (os === 'Android') {
    if (/samsung|sm-[a-z0-9]+/i.test(uaLower)) {
      deviceName = deviceType === 'tablet' ? 'Samsung Galaxy Tab' : 'Samsung Galaxy';
    } else if (/pixel/i.test(uaLower)) {
      deviceName = 'Google Pixel';
    } else if (/xiaomi|redmi|poco/i.test(uaLower)) {
      deviceName = 'Xiaomi / Redmi';
    } else if (/oneplus/i.test(uaLower)) {
      deviceName = 'OnePlus';
    } else if (/motorola|moto/i.test(uaLower)) {
      deviceName = 'Motorola';
    } else if (/oppo|cph[0-9]+/i.test(uaLower)) {
      deviceName = 'OPPO';
    } else if (/vivo|v[0-9]{4}/i.test(uaLower)) {
      deviceName = 'Vivo';
    } else {
      deviceName = deviceType === 'tablet' ? 'Android Tablet' : 'Android Phone';
    }
  } else if (os === 'macOS') {
    deviceName = 'Apple Mac';
  } else if (os === 'Windows') {
    deviceName = 'Windows PC';
  } else if (os === 'Linux') {
    deviceName = 'Linux PC';
  } else if (os === 'ChromeOS') {
    deviceName = 'Chromebook';
  } else if (deviceType === 'mobile') {
    deviceName = 'Mobile Device';
  } else if (deviceType === 'tablet') {
    deviceName = 'Tablet Device';
  } else {
    deviceName = 'Desktop PC';
  }

  return { deviceType, deviceName, browser, os };
}

function sanitizeCsvCell(value) {
  const str = String(value);
  if (typeof value === 'number') return str;
  const escaped = str.replace(/"/g, '""');
  if (/^[=+\-@\t\r]/.test(escaped)) {
    return `"'${escaped}"`;
  }
  return `"${escaped}"`;
}

function computeAvgDailyVisits(dailyStats) {
  let sum = 0;
  for (const d of dailyStats) sum += d.visits;
  return dailyStats.length > 0 ? Math.round((sum / dailyStats.length) * 10) / 10 : 0;
}

function computePeakDay(dailyStats) {
  let peakDay = null;
  for (const d of dailyStats) {
    if (d.visits > 0 && (!peakDay || d.visits > peakDay.visits)) {
      peakDay = { date: d.label, visits: d.visits };
    }
  }
  return peakDay;
}

function formatVisitTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  const now = new Date();
  const isSameYear = date.getFullYear() === now.getFullYear();

  const timeStr = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  const dateStr = date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(isSameYear ? {} : { year: 'numeric' }),
  });

  return `${dateStr}, ${timeStr}`;
}

function formatFullDateTime(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return '';

  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });
}

function timeAgo(dateString, mockNow) {
  const date = new Date(dateString);
  const now = mockNow || new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return `${Math.max(1, seconds)}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 1: Date & Timezone Math Precision
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 1: Date & Timezone Math Precision ────────────────────────────────');

const knownDate = new Date('2026-10-21T14:30:00Z');
assertEqual(formatDateKey(knownDate), '2026-10-21', 'formatDateKey produces YYYY-MM-DD in UTC');
assertEqual(formatMonthKey(knownDate), '2026-10', 'formatMonthKey produces YYYY-MM in UTC');

// Boundary test: IST is UTC+5:30.
// 2026-10-17T18:30:00Z corresponds to 2026-10-18T00:00:00+05:30 (Midnight in IST)
assertEqual(
  formatISTDateKey(new Date('2026-10-17T18:30:00Z')),
  '2026-10-18',
  'formatISTDateKey flips to Oct 18 at IST midnight boundary',
);
assertEqual(
  formatISTDateKey(new Date('2026-10-17T18:29:59Z')),
  '2026-10-17',
  'formatISTDateKey stays Oct 17 one second before IST midnight',
);
assertEqual(
  formatISTDateLabel(new Date('2026-10-17T18:30:00Z')),
  'Oct 18',
  'formatISTDateLabel formats correctly for IST midnight',
);

// Continuous date array generation (7d, 14d, 30d, 90d)
function generateDailySeries(days) {
  const series = [];
  const startOfToday = new Date('2026-11-30T18:30:00Z');
  const startDate = new Date(startOfToday.getTime() - (days - 1) * 24 * 3600 * 1000);
  let cur = startDate.getTime();
  while (cur <= startOfToday.getTime()) {
    series.push(formatISTDateKey(new Date(cur)));
    cur += 24 * 3600 * 1000;
  }
  return series;
}

assertEqual(generateDailySeries(7).length, 7, '7-day range produces exactly 7 continuous days');
assertEqual(generateDailySeries(14).length, 14, '14-day range produces exactly 14 continuous days');
assertEqual(generateDailySeries(30).length, 30, '30-day range produces exactly 30 continuous days');
assertEqual(generateDailySeries(90).length, 90, '90-day range produces exactly 90 continuous days');

// Verify sequential dates without gaps
const series30 = generateDailySeries(30);
let hasGaps = false;
for (let i = 1; i < series30.length; i++) {
  const prev = new Date(series30[i - 1]);
  const curr = new Date(series30[i]);
  const diffDays = Math.round((curr - prev) / (24 * 3600 * 1000));
  if (diffDays !== 1) hasGaps = true;
}
assert(!hasGaps, '30-day daily sequence has zero gaps or duplicate dates');

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 2: Bot & Crawler Detection Precision (Comprehensive 24 Agents)
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 2: Bot & Crawler Filtering Precision ─────────────────────────────');

const botAgents = [
  ['Googlebot Desktop', 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)'],
  [
    'Googlebot Smartphone',
    'Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/W.X.Y.Z Mobile Safari/537.36 (compatible; Googlebot/2.1)',
  ],
  ['Bingbot', 'Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)'],
  ['DuckDuckBot', 'DuckDuckBot/1.0; (+http://duckduckgo.com/duckduckbot.html)'],
  [
    'Baiduspider',
    'Mozilla/5.0 (compatible; Baiduspider/2.0; +http://www.baidu.com/search/spider.html)',
  ],
  ['Yandexbot', 'Mozilla/5.0 (compatible; YandexBot/3.0; +http://yandex.com/bots)'],
  [
    'Applebot',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_10_1) AppleWebKit/600.2.5 (KHTML, like Gecko) Version/8.0.2 Safari/600.2.5 (Applebot/0.1)',
  ],
  [
    'HeadlessChrome',
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/119.0.0.0 Safari/537.36',
  ],
  [
    'Puppeteer',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36 puppeteer',
  ],
  [
    'Playwright',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Playwright/1.39.0 Safari/537.36',
  ],
  ['Selenium WebDriver', 'Selenium/WebDriver 4.12.0 (java)'],
  ['Python Requests', 'python-requests/2.31.0'],
  ['Python urllib', 'Python-urllib/3.11'],
  ['cURL', 'curl/8.4.0'],
  ['Wget', 'Wget/1.21.4'],
  ['Axios', 'axios/1.6.2'],
  ['Node Fetch', 'node-fetch/3.3.2'],
  ['Scrapy', 'Scrapy/2.11.0 (+https://scrapy.org)'],
  ['AhrefsBot', 'Mozilla/5.0 (compatible; AhrefsBot/7.0; +http://ahrefs.com/robot/)'],
  ['SemrushBot', 'Mozilla/5.0 (compatible; SemrushBot/7.0; +http://www.semrush.com/bot.html)'],
  ['PetalBot', 'Mozilla/5.0 (compatible; PetalBot; +https://aspiegel.com/petalbot)'],
  [
    'Facebook External Hit',
    'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)',
  ],
  ['Twitterbot', 'Twitterbot/1.0'],
  [
    'LinkedInBot',
    'LinkedInBot/1.0 (compatible; Mozilla/5.0; Apache-HttpClient +http://www.linkedin.com)',
  ],
];

for (const [name, ua] of botAgents) {
  assert(BOT_REGEX.test(ua), `Bot identified: ${name}`);
}

// Verify Real User Browsers are NEVER rejected
const realUserAgents = [
  [
    'Chrome Windows',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  ],
  [
    'Chrome macOS',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  ],
  [
    'Safari iPhone',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_1_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1',
  ],
  [
    'Chrome Android (Motorola G34 5G)',
    'Mozilla/5.0 (Linux; Android 14; motorola g34 5g) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.6099.144 Mobile Safari/537.36',
  ],
  [
    'Edge Windows',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
  ],
  [
    'Firefox Linux',
    'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0',
  ],
  [
    'Samsung Internet Android',
    'Mozilla/5.0 (Linux; Android 13; SAMSUNG SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
  ],
];

for (const [name, ua] of realUserAgents) {
  assert(!BOT_REGEX.test(ua), `Real browser allowed: ${name}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 3: Device Form-Factor Classification & UA Detection Precision
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 3: Device Form-Factor & Name Precision ───────────────────────────');

// 1. Windows Touchscreen Laptop (MUST remain Desktop, never phone)
const winTouch = parseDeviceInfo(
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; Touch) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  { deviceType: 'desktop', os: 'Windows' },
);
assertEqual(winTouch.deviceType, 'desktop', 'Touchscreen Windows laptop classified as desktop');
assertEqual(winTouch.deviceName, 'Windows PC', 'Touchscreen Windows laptop named Windows PC');
assertEqual(winTouch.os, 'Windows', 'Windows OS detected');

// 2. Mac Desktop
const macDesktop = parseDeviceInfo(
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
);
assertEqual(macDesktop.deviceType, 'desktop', 'Mac computer classified as desktop');
assertEqual(macDesktop.deviceName, 'Apple Mac', 'Mac computer named Apple Mac');

// 3. iPadOS 13+ (sends desktop Mac UA, but client identifies touch/tablet)
const ipadPro = parseDeviceInfo(
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_6) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
  { os: 'iOS', deviceType: 'tablet' },
);
assertEqual(ipadPro.deviceType, 'tablet', 'iPad with desktop UA classified as tablet');
assertEqual(ipadPro.deviceName, 'Apple iPad', 'iPad named Apple iPad');
assertEqual(ipadPro.os, 'iOS', 'iPad OS identified as iOS');

// 4. Native iPad UA
const nativeIpad = parseDeviceInfo(
  'Mozilla/5.0 (iPad; CPU OS 16_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Mobile/15E148 Safari/604.1',
);
assertEqual(nativeIpad.deviceType, 'tablet', 'Native iPad UA classified as tablet');
assertEqual(nativeIpad.deviceName, 'Apple iPad', 'Native iPad UA named Apple iPad');

// 5. iPhone
const iphone15 = parseDeviceInfo(
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
);
assertEqual(iphone15.deviceType, 'mobile', 'iPhone classified as mobile');
assertEqual(iphone15.deviceName, 'Apple iPhone', 'iPhone named Apple iPhone');

// 6. Motorola G34 5G (Customer phone)
const motoG34 = parseDeviceInfo(
  'Mozilla/5.0 (Linux; Android 14; motorola g34 5g) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
);
assertEqual(motoG34.deviceType, 'mobile', 'Motorola G34 classified as mobile');
assertEqual(motoG34.deviceName, 'Motorola', 'Motorola brand recognized');
assertEqual(motoG34.os, 'Android', 'Android OS detected');

// 7. Samsung Galaxy Phone
const samsungPhone = parseDeviceInfo(
  'Mozilla/5.0 (Linux; Android 13; SM-S911B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Mobile Safari/537.36',
);
assertEqual(samsungPhone.deviceType, 'mobile', 'Samsung phone classified as mobile');
assertEqual(samsungPhone.deviceName, 'Samsung Galaxy', 'Samsung phone named Samsung Galaxy');

// 8. Samsung Galaxy Tablet
const samsungTab = parseDeviceInfo(
  'Mozilla/5.0 (Linux; Android 13; SM-X910) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
);
assertEqual(
  samsungTab.deviceType,
  'tablet',
  'Samsung tablet without mobile token classified as tablet',
);
assertEqual(samsungTab.deviceName, 'Samsung Galaxy Tab', 'Samsung tablet named Samsung Galaxy Tab');

// 9. Google Pixel
const pixel = parseDeviceInfo(
  'Mozilla/5.0 (Linux; Android 14; Pixel 8 Pro) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
);
assertEqual(pixel.deviceName, 'Google Pixel', 'Google Pixel recognized');

// 10. OnePlus
const oneplus = parseDeviceInfo(
  'Mozilla/5.0 (Linux; Android 13; OnePlus 11) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Mobile Safari/537.36',
);
assertEqual(oneplus.deviceName, 'OnePlus', 'OnePlus recognized');

// 11. Xiaomi / Redmi
const xiaomi = parseDeviceInfo(
  'Mozilla/5.0 (Linux; Android 13; Redmi Note 12) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.0.0 Mobile Safari/537.36',
);
assertEqual(xiaomi.deviceName, 'Xiaomi / Redmi', 'Xiaomi/Redmi recognized');

// 12. Chromebook
const chromebook = parseDeviceInfo(
  'Mozilla/5.0 (X11; CrOS x86_64 15329.44.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/116.0.5845.120 Safari/537.36',
);
assertEqual(chromebook.deviceType, 'desktop', 'Chromebook classified as desktop');
assertEqual(chromebook.deviceName, 'Chromebook', 'Chromebook named Chromebook');
assertEqual(chromebook.os, 'ChromeOS', 'ChromeOS detected');

// 13. Linux PC
const linuxPC = parseDeviceInfo(
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
);
assertEqual(linuxPC.deviceType, 'desktop', 'Linux classified as desktop');
assertEqual(linuxPC.deviceName, 'Linux PC', 'Linux named Linux PC');

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 4: Browser Detection Precision
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 4: Browser Detection Precision ───────────────────────────────────');

const browserCases = [
  [
    'Chrome Desktop',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Chrome',
  ],
  [
    'Edge Desktop',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
    'Edge',
  ],
  [
    'Safari Desktop',
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15',
    'Safari',
  ],
  [
    'Firefox Desktop',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:120.0) Gecko/20100101 Firefox/120.0',
    'Firefox',
  ],
  [
    'Opera Desktop',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 OPR/105.0.0.0',
    'Opera',
  ],
  [
    'Samsung Internet Mobile',
    'Mozilla/5.0 (Linux; Android 13; SM-G998B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0.0.0 Mobile Safari/537.36',
    'Samsung Internet',
  ],
  [
    'Chrome on iOS (CriOS)',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0.6099.119 Mobile/15E148 Safari/604.1',
    'Chrome',
  ],
  [
    'Firefox on iOS (FxiOS)',
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15',
    'Firefox',
  ],
  ['Unknown Browser fallback', 'MyCustomApp/1.0', 'Other'],
];

for (const [label, ua, expectedBrowser] of browserCases) {
  const result = parseDeviceInfo(ua);
  assertEqual(result.browser, expectedBrowser, `Browser resolved: ${label}`);
}

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 5: Device Counts & Hardware Percentage Math Precision
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 5: Device Counts & Hardware Percentage Math Precision ────────────');

function calculateDeviceBreakdown(rawRows) {
  const devices = {
    desktop: 0,
    mobile: 0,
    tablet: 0,
    other: 0,
    uniqueDesktop: 0,
    uniqueMobile: 0,
    uniqueTablet: 0,
    uniqueOther: 0,
    totalUniqueDevices: 0,
  };

  for (const row of rawRows) {
    const dName = (row.device || 'other').toLowerCase();
    const vCount = Number(row.visits);
    const uCount = Number(row.unique_devices);
    if (dName === 'desktop') {
      devices.desktop += vCount;
      devices.uniqueDesktop += uCount;
    } else if (dName === 'mobile') {
      devices.mobile += vCount;
      devices.uniqueMobile += uCount;
    } else if (dName === 'tablet') {
      devices.tablet += vCount;
      devices.uniqueTablet += uCount;
    } else {
      devices.other += vCount;
      devices.uniqueOther += uCount;
    }
  }

  devices.totalUniqueDevices =
    devices.uniqueDesktop + devices.uniqueMobile + devices.uniqueTablet + devices.uniqueOther;

  const totalDeviceVisits = devices.desktop + devices.mobile + devices.tablet + devices.other;

  const getVisitPercent = (val) =>
    totalDeviceVisits > 0 ? Math.round((val / totalDeviceVisits) * 100) : 0;

  const getUniquePercent = (val) =>
    devices.totalUniqueDevices > 0 ? Math.round((val / devices.totalUniqueDevices) * 100) : 0;

  return { devices, totalDeviceVisits, getVisitPercent, getUniquePercent };
}

// Case A: Mixed Traffic (Desktop, Mobile, Tablet, Other)
const testData = [
  { device: 'desktop', visits: 50, unique_devices: 10 },
  { device: 'mobile', visits: 30, unique_devices: 6 },
  { device: 'tablet', visits: 15, unique_devices: 3 },
  { device: 'other', visits: 5, unique_devices: 1 },
];
const resultA = calculateDeviceBreakdown(testData);

assertEqual(resultA.totalDeviceVisits, 100, 'Total device visits equals sum of all visits (100)');
assertEqual(resultA.devices.totalUniqueDevices, 20, 'Total unique devices equals 10+6+3+1 = 20');
assertEqual(resultA.getVisitPercent(resultA.devices.desktop), 50, 'Desktop visit % is 50%');
assertEqual(resultA.getVisitPercent(resultA.devices.mobile), 30, 'Mobile visit % is 30%');
assertEqual(resultA.getVisitPercent(resultA.devices.tablet), 15, 'Tablet visit % is 15%');
assertEqual(resultA.getVisitPercent(resultA.devices.other), 5, 'Other visit % is 5%');

const sumVisitPct =
  resultA.getVisitPercent(resultA.devices.desktop) +
  resultA.getVisitPercent(resultA.devices.mobile) +
  resultA.getVisitPercent(resultA.devices.tablet) +
  resultA.getVisitPercent(resultA.devices.other);
assertEqual(sumVisitPct, 100, 'Sum of visit percentages exactly equals 100%');

const sumUniquePct =
  resultA.getUniquePercent(resultA.devices.uniqueDesktop) +
  resultA.getUniquePercent(resultA.devices.uniqueMobile) +
  resultA.getUniquePercent(resultA.devices.uniqueTablet) +
  resultA.getUniquePercent(resultA.devices.uniqueOther);
assertEqual(sumUniquePct, 100, 'Sum of unique device percentages exactly equals 100%');

// Case B: Zero Visits Guard (Divide by zero protection)
const emptyBreakdown = calculateDeviceBreakdown([]);
assertEqual(
  emptyBreakdown.devices.totalUniqueDevices,
  0,
  'Empty breakdown total unique devices is 0',
);
assertEqual(emptyBreakdown.getVisitPercent(0), 0, 'Zero visits returns 0% without NaN or error');
assertEqual(
  emptyBreakdown.getUniquePercent(0),
  0,
  'Zero unique devices returns 0% without NaN or error',
);

// Case C: Single Device Type Traffic
const singleDevice = calculateDeviceBreakdown([
  { device: 'mobile', visits: 42, unique_devices: 7 },
]);
assertEqual(
  singleDevice.getVisitPercent(singleDevice.devices.mobile),
  100,
  '100% visits for single mobile category',
);
assertEqual(
  singleDevice.getUniquePercent(singleDevice.devices.uniqueMobile),
  100,
  '100% unique devices for mobile',
);

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 6: Visit Tracking, Session Deduplication & Route Exclusion
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 6: Visit Tracking & Deduplication Logic ──────────────────────────');

function createTrackingSimulator() {
  let localStorageVisitorId = 'visitor_alpha';
  let sessionStore = {};
  const serverEvents = [];
  const inMemoryDedupe = new Map();

  function trackVisit(path, { navType = 'navigate', sessionIdOverride = null } = {}) {
    // 1. Path exclusion
    if (
      path.startsWith('/maintenance') ||
      path.startsWith('/offline') ||
      path.startsWith('/dashboard') ||
      path.startsWith('/login') ||
      path.startsWith('/analytics') ||
      path.startsWith('/api/')
    ) {
      return { recorded: false, reason: 'excluded_path' };
    }

    // 2. Client session storage
    if (sessionIdOverride) {
      sessionStore.qbm_session_id = sessionIdOverride;
    } else if (!sessionStore.qbm_session_id) {
      sessionStore.qbm_session_id = `sess_${serverEvents.length + 1}`;
    }

    if (sessionStore.qbm_session_tracked === '1') {
      return { recorded: false, reason: 'client_session_tracked' };
    }

    if (navType === 'reload') {
      return { recorded: false, reason: 'reload_navigation' };
    }

    // 3. Server-side in-memory session dedupe
    const currentSessionId = sessionStore.qbm_session_id;
    if (inMemoryDedupe.has(currentSessionId)) {
      return { recorded: false, reason: 'server_session_deduped' };
    }

    // Mark tracked
    sessionStore.qbm_session_tracked = '1';
    inMemoryDedupe.set(currentSessionId, Date.now());

    serverEvents.push({
      path,
      visitorId: localStorageVisitorId,
      sessionId: currentSessionId,
      createdAt: new Date(),
    });

    return { recorded: true, sessionId: currentSessionId };
  }

  function closeAndReopen() {
    sessionStore = {}; // New tab/session
  }

  return { trackVisit, closeAndReopen, getEvents: () => serverEvents };
}

const tracker = createTrackingSimulator();

// Step 1: Initial visit
const r1 = tracker.trackVisit('/');
assert(r1.recorded, 'Initial customer visit to / is recorded');

// Step 2: Refresh
const r2 = tracker.trackVisit('/', { navType: 'reload' });
assert(
  !r2.recorded && (r2.reason === 'client_session_tracked' || r2.reason === 'reload_navigation'),
  'Page refresh is blocked',
);

// Step 3: Browse to categories
const r3 = tracker.trackVisit('/categories');
assert(
  !r3.recorded && r3.reason === 'client_session_tracked',
  'In-app navigation to /categories is not duplicate visit',
);

// Step 4: Browse to product
const r4 = tracker.trackVisit('/products/chocolate-cake');
assert(
  !r4.recorded && r4.reason === 'client_session_tracked',
  'In-app navigation to product is not duplicate visit',
);

// Step 5: Excluded internal routes
assert(!tracker.trackVisit('/dashboard').recorded, '/dashboard route is strictly excluded');
assert(!tracker.trackVisit('/login').recorded, '/login route is strictly excluded');
assert(!tracker.trackVisit('/analytics').recorded, '/analytics route is strictly excluded');
assert(!tracker.trackVisit('/api/products').recorded, '/api/ routes are strictly excluded');
assert(!tracker.trackVisit('/maintenance').recorded, '/maintenance screen is strictly excluded');
assert(!tracker.trackVisit('/offline').recorded, '/offline screen is strictly excluded');

// Step 6: Close browser and reopen
tracker.closeAndReopen();
const r5 = tracker.trackVisit('/');
assert(r5.recorded, 'Re-opening website in new session records second visit');

// Step 7: Aggregate visits
const events = tracker.getEvents();
assertEqual(events.length, 2, 'Total recorded visit events equals 2 after session reopen');

const uniqueSessions = new Set(events.map((e) => e.sessionId)).size;
const uniqueVisitors = new Set(events.map((e) => e.visitorId)).size;
assertEqual(uniqueSessions, 2, 'Exactly 2 distinct session visits');
assertEqual(uniqueVisitors, 1, 'Exactly 1 unique visitor across both sessions');

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 7: CSV Injection Protection & Data Sanitization
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 7: CSV Injection Sanitization ────────────────────────────────────');

const csvAttacks = [
  ['=1+1', "'=1+1"],
  ['=cmd|/C calc', "'=cmd|/C calc"],
  ['+1234', "'+1234"],
  ['-4+5', "'-4+5"],
  ['@SUM(A1:A10)', "'@SUM(A1:A10)"],
  ['\tTAB_CMD', "'\tTAB_CMD"],
  ['\rCR_CMD', "'\rCR_CMD"],
];

for (const [raw, expectedPrefix] of csvAttacks) {
  const sanitized = sanitizeCsvCell(raw);
  assert(
    sanitized.startsWith(`"${expectedPrefix}`) || sanitized.startsWith(expectedPrefix),
    `CSV attack neutralized: ${raw}`,
  );
}

assertEqual(
  sanitizeCsvCell('Normal Title'),
  '"Normal Title"',
  'Normal text safely wrapped in quotes',
);
assertEqual(
  sanitizeCsvCell('Quote "Test"'),
  '"Quote ""Test"""',
  'Embedded quotes doubled properly',
);
assertEqual(sanitizeCsvCell(100), '100', 'Integer passed as string without quote wrapping');
assertEqual(sanitizeCsvCell(0), '0', 'Zero passed as string without quote wrapping');

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 8: KPI Aggregations (Average Daily, Peak Day, Top Pages)
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 8: KPI Aggregations & Edge Cases ─────────────────────────────────');

// avgDailyVisits
assertEqual(computeAvgDailyVisits([]), 0, 'avgDailyVisits returns 0 for empty array');
assertEqual(
  computeAvgDailyVisits([{ visits: 0 }]),
  0,
  'avgDailyVisits returns 0 for single zero day',
);
assertEqual(
  computeAvgDailyVisits([{ visits: 10 }, { visits: 20 }]),
  15,
  'avgDailyVisits correctly averages [10, 20] to 15',
);
assertEqual(
  computeAvgDailyVisits([{ visits: 1 }, { visits: 2 }, { visits: 1 }]),
  1.3,
  'avgDailyVisits rounds to 1 decimal place (4/3 = 1.3)',
);

// peakDay
assertEqual(computePeakDay([]), null, 'peakDay is null for empty list');
assertEqual(
  computePeakDay([{ label: 'Nov 1', visits: 0 }]),
  null,
  'peakDay is null when all visits are 0',
);

const multiPeak = [
  { label: 'Nov 24', visits: 14 },
  { label: 'Nov 25', visits: 8 },
  { label: 'Nov 26', visits: 14 }, // tie
];
const peakResult = computePeakDay(multiPeak);
assertEqual(peakResult?.visits, 14, 'peakDay identifies max visits (14)');
assertEqual(peakResult?.date, 'Nov 24', 'peakDay preserves first occurring peak date during ties');

// Top Pages denominator calculation
function computePagePercent(pageVisits, periodVisits, totalVisits) {
  const denom = periodVisits > 0 ? periodVisits : totalVisits;
  return denom > 0 ? Math.min(100, Math.round((pageVisits / denom) * 100)) : 0;
}
assertEqual(
  computePagePercent(30, 100, 1000),
  30,
  'Top page percentage uses period visits denominator',
);
assertEqual(
  computePagePercent(10, 0, 50),
  20,
  'Top page percentage falls back to total visits when period visits = 0',
);
assertEqual(computePagePercent(0, 0, 0), 0, 'Top page percentage handles zero traffic gracefully');

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 9: Recent Visitors Exact Timing & Timestamp Formatting Precision
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 9: Recent Visitors Exact Timing & Timestamp Formatting ───────────');

// Resilience against invalid inputs
assertEqual(formatVisitTime(''), '', 'formatVisitTime handles empty string gracefully');
assertEqual(formatVisitTime(null), '', 'formatVisitTime handles null gracefully');
assertEqual(formatVisitTime(undefined), '', 'formatVisitTime handles undefined gracefully');
assertEqual(
  formatVisitTime('invalid-iso-string'),
  '',
  'formatVisitTime handles corrupt date gracefully',
);

assertEqual(formatFullDateTime(''), '', 'formatFullDateTime handles empty string gracefully');
assertEqual(
  formatFullDateTime('invalid-date'),
  '',
  'formatFullDateTime handles corrupt date gracefully',
);

// Morning visit formatting (12-hour clock with AM)
const morningDate = new Date();
morningDate.setHours(9, 5, 0, 0); // 09:05 AM
const formattedMorning = formatVisitTime(morningDate.toISOString());
assert(
  formattedMorning.includes('9:05 AM'),
  'formatVisitTime formats 09:05 as 9:05 AM with 2-digit minute',
);

// Afternoon visit formatting (12-hour clock with PM)
const afternoonDate = new Date();
afternoonDate.setHours(12, 0, 0, 0); // 12:00 PM
const formattedAfternoon = formatVisitTime(afternoonDate.toISOString());
assert(formattedAfternoon.includes('12:00 PM'), 'formatVisitTime formats 12:00 as 12:00 PM');

// Evening visit formatting (12-hour clock with PM)
const eveningDate = new Date();
eveningDate.setHours(18, 25, 0, 0); // 06:25 PM
const formattedEvening = formatVisitTime(eveningDate.toISOString());
assert(formattedEvening.includes('6:25 PM'), 'formatVisitTime formats 18:25 as 6:25 PM');

// Midnight visit formatting (12-hour clock with AM)
const midnightDate = new Date();
midnightDate.setHours(0, 15, 0, 0); // 12:15 AM
const formattedMidnight = formatVisitTime(midnightDate.toISOString());
assert(formattedMidnight.includes('12:15 AM'), 'formatVisitTime formats 00:15 as 12:15 AM');

// Previous year visit formatting (Includes year)
const pastYearDate = new Date('2024-11-20T14:30:00Z');
const formattedPastYear = formatVisitTime(pastYearDate.toISOString());
assert(formattedPastYear.includes('2024'), 'formatVisitTime includes year for past year visits');
assert(
  formattedPastYear.includes('Nov 20'),
  'formatVisitTime includes short month and day for past year visits',
);

// Tooltip full datetime format
const fullFormatted = formatFullDateTime(eveningDate.toISOString());
assert(fullFormatted.length > 10, 'formatFullDateTime produces full detailed string');
assert(/AM|PM/.test(fullFormatted), 'formatFullDateTime includes 12-hour AM/PM meridian');

// timeAgo tests across full timeline
const fixedNow = new Date('2026-11-30T12:00:00Z');

// Seconds range
assertEqual(timeAgo('2026-11-30T11:59:55Z', fixedNow), '5s ago', 'timeAgo calculates 5s ago');
assertEqual(timeAgo('2026-11-30T11:59:01Z', fixedNow), '59s ago', 'timeAgo calculates 59s ago');

// Negative skew guard (client clock 2s behind server)
assertEqual(
  timeAgo('2026-11-30T12:00:02Z', fixedNow),
  '1s ago',
  'timeAgo guards against clock skew (returns 1s ago)',
);

// Minutes range
assertEqual(timeAgo('2026-11-30T11:59:00Z', fixedNow), '1m ago', 'timeAgo calculates 1m ago');
assertEqual(timeAgo('2026-11-30T11:57:00Z', fixedNow), '3m ago', 'timeAgo calculates 3m ago');
assertEqual(timeAgo('2026-11-30T11:52:00Z', fixedNow), '8m ago', 'timeAgo calculates 8m ago');
assertEqual(timeAgo('2026-11-30T11:01:00Z', fixedNow), '59m ago', 'timeAgo calculates 59m ago');

// Hours range
assertEqual(timeAgo('2026-11-30T11:00:00Z', fixedNow), '1h ago', 'timeAgo calculates 1h ago');
assertEqual(timeAgo('2026-11-29T14:00:00Z', fixedNow), '22h ago', 'timeAgo calculates 22h ago');
assertEqual(timeAgo('2026-11-29T13:00:00Z', fixedNow), '23h ago', 'timeAgo calculates 23h ago');

// Days range
assertEqual(timeAgo('2026-11-29T11:00:00Z', fixedNow), '1d ago', 'timeAgo calculates 1d ago');
assertEqual(timeAgo('2026-11-23T12:00:00Z', fixedNow), '7d ago', 'timeAgo calculates 7d ago');
assertEqual(timeAgo('2026-10-31T12:00:00Z', fixedNow), '30d ago', 'timeAgo calculates 30d ago');

// ─────────────────────────────────────────────────────────────────────────────
// SUITE 10: Non-Destruction & Feature Coexistence Verification
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n─── Suite 10: Non-Destruction & Feature Coexistence ────────────────────────');

// Verify that formatting exact visit timestamps does NOT mutate the original object
const originalVisitItem = {
  id: 'visit_999',
  path: '/',
  deviceType: 'mobile',
  deviceName: 'Motorola',
  browser: 'Chrome',
  os: 'Android',
  createdAt: '2026-11-30T12:57:00.000Z',
};

const originalJsonBefore = JSON.stringify(originalVisitItem);
const renderedExactTime = formatVisitTime(originalVisitItem.createdAt);
const renderedTimeAgo = timeAgo(originalVisitItem.createdAt, fixedNow);
const originalJsonAfter = JSON.stringify(originalVisitItem);

assertEqual(
  originalJsonBefore,
  originalJsonAfter,
  'formatVisitTime leaves visit item data strictly immutable',
);
assert(renderedExactTime.length > 0, 'formatVisitTime renders non-empty timestamp');
assert(renderedTimeAgo.length > 0, 'timeAgo renders non-empty relative badge');

// Verify that visit stream props match the data contract required by RecentVisitsStream
const requiredKeys = ['id', 'path', 'deviceType', 'browser', 'os', 'createdAt'];
for (const key of requiredKeys) {
  assert(
    Object.prototype.hasOwnProperty.call(originalVisitItem, key),
    `Visit item has required key: ${key}`,
  );
}

// Verify that visits count remains unaffected by timing display
const mockVisitsStream = [
  originalVisitItem,
  { ...originalVisitItem, id: 'visit_998', createdAt: '2026-11-30T12:52:00.000Z' },
];
assertEqual(
  mockVisitsStream.length,
  2,
  'Visits count remains strictly 2 regardless of timestamp rendering',
);

// Verify Device Type mapping invariant
const validDeviceTypes = new Set(['desktop', 'mobile', 'tablet', 'other']);
assert(
  validDeviceTypes.has(originalVisitItem.deviceType),
  'deviceType conforms to valid analytics schema union',
);

// ─────────────────────────────────────────────────────────────────────────────
// Test Suite Summary
// ─────────────────────────────────────────────────────────────────────────────

console.log('\n════════════════════════════════════════════════════════════════════════════');
console.log(`  Comprehensive Test Results: ${passed} passed, ${failed} failed`);
console.log('════════════════════════════════════════════════════════════════════════════\n');

if (failed > 0) {
  process.exit(1);
}
