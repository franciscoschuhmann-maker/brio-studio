import { chromium } from '@playwright/test';

const baseURL = process.argv[2]?.replace(/\/$/, '');
if (!baseURL || !baseURL.startsWith('https://')) {
  throw new Error('Uso: node scripts/verify-preview.mjs https://preview.example');
}

const routes = [
  '/',
  '/demos/barberia',
  '/demos/cafeteria',
  '/demos/escritor',
  '/demos/empresa',
  '/privacidad',
  '/terminos',
  '/gracias',
  '/404',
];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ locale: 'es-AR' });
const routeResults = [];
const failures = [];

for (const route of routes) {
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  const badResources = [];

  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(error.message));
  page.on('requestfailed', (request) => {
    failedRequests.push(`${request.method()} ${request.url()}: ${request.failure()?.errorText}`);
  });
  page.on('response', (response) => {
    const url = new URL(response.url());
    if (url.origin === baseURL && response.status() >= 400 && response.url() !== `${baseURL}/404`) {
      badResources.push(`${response.status()} ${response.url()}`);
    }
  });

  const response = await page.goto(`${baseURL}${route}`, {
    waitUntil: 'networkidle',
    timeout: 30_000,
  });
  const status = response?.status() ?? 0;
  const expectedStatus = 200;
  const robots = response?.headers()['x-robots-tag'] ?? '';
  const resourceUrls = await page.evaluate(() =>
    performance.getEntriesByType('resource').map((entry) => entry.name),
  );
  const gtmUrls = resourceUrls.filter((url) => /googletagmanager|google-analytics/i.test(url));
  const gtmNodes = await page
    .locator(
      'script[src*="googletagmanager"], script[src*="google-analytics"], iframe[src*="googletagmanager"]',
    )
    .count();

  const checks = {
    status: status === expectedStatus,
    https: page.url().startsWith('https://'),
    robots: /(?:^|[,\s])noindex(?:$|[,\s])/i.test(robots),
    resources: failedRequests.length === 0 && badResources.length === 0,
    console: consoleErrors.length === 0 && pageErrors.length === 0,
    gtmAbsent: gtmUrls.length === 0 && gtmNodes === 0,
  };

  if (Object.values(checks).some((passed) => !passed)) {
    failures.push({
      route,
      status,
      expectedStatus,
      robots,
      checks,
      failedRequests,
      badResources,
      consoleErrors,
      pageErrors,
      gtmUrls,
      gtmNodes,
    });
  }

  routeResults.push({ route, status, robots, resources: resourceUrls.length, checks });
  await page.close();
}

const notFoundPage = await context.newPage();
const notFoundResponse = await notFoundPage.goto(`${baseURL}/ruta-inexistente-codex`, {
  waitUntil: 'networkidle',
  timeout: 30_000,
});
const notFoundCheck = {
  status: notFoundResponse?.status() === 404,
  robots:
    /noindex/i.test(notFoundResponse?.headers()['x-robots-tag'] ?? '') ||
    /noindex/i.test(
      (await notFoundPage.locator('meta[name="robots"]').getAttribute('content')) ?? '',
    ),
  customPage: /no encontramos|404/i.test(await notFoundPage.locator('body').innerText()),
};
if (Object.values(notFoundCheck).some((passed) => !passed)) {
  failures.push({ notFound: notFoundCheck, status: notFoundResponse?.status() });
}
await notFoundPage.close();

const formPage = await context.newPage();
await formPage.addInitScript(() => {
  window.open = (url) => {
    sessionStorage.setItem('__previewCapturedOpen', String(url ?? ''));
    return null;
  };
});
const whatsappRequests = [];
formPage.on('request', (request) => {
  const host = new URL(request.url()).hostname;
  if (host === 'wa.me' || host.endsWith('.whatsapp.com')) whatsappRequests.push(request.url());
});

await formPage.goto(`${baseURL}/#contacto`, { waitUntil: 'networkidle', timeout: 30_000 });
await formPage.locator('[data-lead-form]').scrollIntoViewIfNeeded();
await formPage.getByRole('button', { name: 'Solicitar cotización' }).click();
const emptyValidation = {
  firstFieldInvalid: (await formPage.locator('#f-nombre').getAttribute('aria-invalid')) === 'true',
  firstFieldFocused: await formPage
    .locator('#f-nombre')
    .evaluate((element) => element === document.activeElement),
  statusAnnounced: /campos marcados/.test(await formPage.locator('[data-form-status]').innerText()),
};

await formPage.locator('#f-nombre').fill('Prueba automatizada');
await formPage.locator('#f-contacto').fill('Preview conceptual');
await formPage.locator('#f-mensaje').fill('Verificación web');
await formPage.locator('#f-contacto').fill('prueba@example.com');
await formPage.getByRole('button', { name: 'Solicitar cotización' }).click();
await formPage.waitForURL(/\/gracias\/?$/, { timeout: 10_000 });
const capturedOpen = await formPage.evaluate(() => {
  const value = sessionStorage.getItem('__previewCapturedOpen');
  sessionStorage.removeItem('__previewCapturedOpen');
  return value;
});
const validSubmission = {
  redirectedToThanks: /^\/gracias\/?$/.test(new URL(formPage.url()).pathname),
  whatsappPrepared: /wa\.me\/5490000000000/.test(capturedOpen ?? ''),
  // v2: el formulario tiene cuatro campos. "Preview conceptual" iba en
  // #f-rubro, que ya no existe; ahora se comprueba el mensaje opcional.
  dummyDataIncluded:
    /Prueba%20automatizada/.test(capturedOpen ?? '') &&
    /Verificaci%C3%B3n%20web/.test(capturedOpen ?? ''),
  noWhatsappRequestSent: whatsappRequests.length === 0,
};
const formChecks = { ...emptyValidation, ...validSubmission };
if (Object.values(formChecks).some((passed) => !passed)) {
  failures.push({ form: formChecks, capturedOpen, whatsappRequests });
}

await formPage.close();
await browser.close();

const result = {
  baseURL,
  checkedAt: new Date().toISOString(),
  routes: routeResults,
  notFound: notFoundCheck,
  form: formChecks,
  passed: failures.length === 0,
  failures,
};

console.log(JSON.stringify(result, null, 2));
if (!result.passed) process.exitCode = 1;
