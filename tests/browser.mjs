import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, devices } from 'playwright';
import { PerspectiveCamera, Vector3 } from 'three';
import { INVENTORY } from '../src/data/inventory.ts';
import { viewPose } from '../src/view/poses.ts';

const baseURL = process.env.MONUMENTAL_URL || 'http://127.0.0.1:4173/';
const evidence = process.env.MONUMENTAL_EVIDENCE;
if (evidence) await mkdir(evidence, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.MONUMENTAL_CHROMIUM,
  args: ['--use-angle=' + (process.env.MONUMENTAL_ANGLE || 'swiftshader'), '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
});
const faults = [];

async function open(context) {
  const page = await context.newPage();
  page.on('pageerror', error => faults.push(error.message));
  page.on('console', message => { if (message.type() === 'error') faults.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) faults.push(response.status() + ' ' + response.url()); });
  const response = await page.goto(baseURL, { waitUntil: 'domcontentloaded' });
  assert.equal(response.status(), 200);
  await page.locator('[data-render="ready"]').waitFor({ timeout: 60000 });
  const canvas = page.locator('canvas');
  await canvas.waitFor();
  assert.ok(await canvas.evaluate(element => element.width > 10 && element.height > 10));
  return { page, canvas };
}

async function settled(page) {
  await page.evaluate(() => new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }));
}

async function screenshot(page, name) {
  if (evidence) await page.screenshot({ path: evidence + '/' + name + '.png', fullPage: true });
}

try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 920 }, reducedMotion: 'reduce' });
  const { page, canvas } = await open(desktop);
  await page.getByRole('heading', { name: 'Estadio Monumental', exact: true }).waitFor();
  await page.locator('.intro-image').evaluate(image => image.decode());
  await page.getByRole('link', { name: 'Explorar estadio', exact: true }).click();
  await settled(page);
  await screenshot(page, 'escritorio');
  const initial = await canvas.screenshot();
  const stage = page.locator('#explorador');
  const area = await canvas.boundingBox();
  await page.mouse.move(area.x + area.width * .4, area.y + 240);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * .48, area.y + 265, { steps: 8 });
  await page.mouse.up();
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), initial, 'la cámara orbital cambia la imagen');
  const orbited = await canvas.screenshot();
  await page.getByRole('button', { name: 'Acercar', exact: true }).click();
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), orbited, 'el zoom cambia la imagen');
  // The raycast fixture projects an exact seat from a preset and starts without orbit damping.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.locator('[data-render="ready"]').waitFor({ timeout: 60000 });
  await settled(page);
  await page.getByRole('button', { name: 'Aérea', exact: true }).click();
  assert.equal(await stage.getAttribute('data-mode'), 'aerial');
  await page.getByRole('button', { name: 'Etiquetas de sectores' }).click();
  await settled(page);
  await screenshot(page, 'aerea');
  await page.locator('[data-sector-marker="cordillera"]').click();
  await page.getByRole('heading', { name: 'Cordillera' }).waitFor();
  await settled(page);

  // Project a known available seat with the same pose and click its chair in the WebGL canvas.
  const box = await canvas.boundingBox();
  const aspect = box.width / box.height;
  const pose = viewPose('sector', aspect, 'cordillera', null);
  const camera = new PerspectiveCamera(43, aspect, .55, 800);
  camera.position.set(...pose.position);
  camera.lookAt(...pose.target);
  camera.updateMatrixWorld();
  const seat = INVENTORY.get('cordillera').find(s => s.row === 12 && s.number > 62 && s.available);
  assert.ok(seat);
  const goal = new Vector3(...seat.position);
  goal.y += .58;
  goal.x -= Math.sin(seat.yaw) * .18;
  goal.z -= Math.cos(seat.yaw) * .18;
  goal.project(camera);
  await page.mouse.click(box.x + (goal.x * .5 + .5) * box.width, box.y + (.5 - goal.y * .5) * box.height);
  await page.getByText(seat.id, { exact: true }).waitFor({ timeout: 8000 });
  await page.getByRole('button', { name: 'Ver desde mi butaca' }).click();
  assert.equal(await stage.getAttribute('data-mode'), 'seat');
  await settled(page);
  await screenshot(page, 'butaca-cordillera');
  const firstView = await canvas.screenshot();
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), firstView, 'se puede mirar alrededor desde la butaca');
  await page.getByRole('button', { name: 'Confirmar selección' }).click();
  await page.getByRole('status').filter({ hasText: 'Selección de demostración confirmada' }).waitFor({ timeout: 3500 });
  await page.getByRole('button', { name: 'General', exact: true }).click();
  await page.getByText(seat.id, { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Buscar por código' }).click();
  await page.getByLabel('Código de localidad').fill('RN-77-999');
  await page.getByRole('button', { name: 'Buscar localidad' }).click();
  await page.getByRole('alert').waitFor();
  await page.getByLabel('Código de localidad').fill('rn 4 10');
  await page.getByRole('button', { name: 'Buscar localidad' }).click();
  await page.getByText('RN-04-010', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Ver desde mi butaca' }).click();
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), firstView, 'dos localidades muestran perspectivas diferentes');
  await screenshot(page, 'butaca-rapa-nui');
  const comparison = page.getByRole('region', { name: 'Comparar perspectivas' });
  const rapaNui = await canvas.screenshot();
  await comparison.getByRole('button', { name: 'Ver perspectiva ' + seat.id, exact: true }).click();
  assert.equal(await stage.getAttribute('data-mode'), 'seat');
  assert.equal(await comparison.getByRole('button', { name: 'Ver perspectiva ' + seat.id, exact: true }).getAttribute('aria-pressed'), 'true');
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), rapaNui, 'el comparador mueve la cámara a la butaca anterior');
  await comparison.getByRole('button', { name: 'Ver perspectiva RN-04-010', exact: true }).click();
  await settled(page);
  assert.equal(await comparison.getByRole('button', { name: 'Ver perspectiva RN-04-010', exact: true }).getAttribute('aria-pressed'), 'true');
  const day = await canvas.screenshot();
  await page.getByRole('button', { name: 'Iluminación nocturna' }).click();
  assert.equal(await stage.getAttribute('data-light'), 'night');
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), day, 'el cambio a noche modifica la escena');
  await page.getByRole('button', { name: 'General', exact: true }).click();
  await settled(page);
  await screenshot(page, 'noche');

  const sunPanel = page.locator('.match-sun');
  await sunPanel.locator('summary').click();
  await sunPanel.getByRole('checkbox', { name: 'Simular fecha y hora' }).check();
  await sunPanel.getByLabel('Fecha del partido').fill('2026-12-21');
  await sunPanel.getByLabel('Hora del partido').fill('09:00');
  await sunPanel.locator('output').getByText(/RN-04-010.*(Sol|Sombra)/).waitFor();
  await settled(page);
  const earlySun = await canvas.screenshot();
  await sunPanel.getByLabel('Hora del partido').fill('18:00');
  await settled(page);
  assert.notDeepEqual(await canvas.screenshot(), earlySun, 'el horario cambia el sol de la escena');
  await sunPanel.getByLabel('Hora del partido').fill('23:30');
  await sunPanel.locator('output').getByText(/Sol bajo el horizonte/).waitFor();
  assert.equal(await stage.getAttribute('data-light'), 'night');
  await sunPanel.locator('summary').click();

  await page.getByRole('button', { name: 'Todos los sectores' }).click();
  assert.equal(await page.locator('.sector-button').count(), 9);
  const map = page.getByRole('group', { name: 'Plano de los nueve sectores' });
  assert.equal(await map.getByRole('button').count(), 9);
  const arica = map.getByRole('button', { name: 'Arica en el plano', exact: true });
  await arica.click();
  assert.equal(await arica.getAttribute('aria-pressed'), 'true');
  await page.getByRole('heading', { name: 'Arica' }).waitFor();
  await page.getByLabel('Fila', { exact: true }).selectOption('2');
  await page.getByLabel('Bloque', { exact: true }).selectOption('1');
  const row = page.getByRole('group', { name: 'Asientos de la fila 2' });
  const seats = INVENTORY.get('arica').filter(s => s.row === 2 && s.block === 1);
  assert.equal(await row.getByRole('button').count(), seats.length);
  await page.getByRole('button', { name: /no disponible/ }).first().click();
  assert.equal(await page.getByRole('button', { name: 'Confirmar selección' }).isEnabled(), false);
  await desktop.close();
  console.log('Escritorio: plano, bloques, comparación, giro, zoom, raycast, búsqueda, iluminación y confirmación.');

  const tablet = await browser.newContext({ ...devices['iPad (gen 7)'], reducedMotion: 'reduce' });
  const tabletPage = await open(tablet);
  await tabletPage.page.evaluate(() => document.fonts.ready);
  assert.ok(await tabletPage.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await tabletPage.page.getByRole('link', { name: 'Abrir plano de localidades', exact: true }).tap();
  const tabletPlan = tabletPage.page.getByRole('group', { name: 'Plano de los nueve sectores' });
  await tabletPlan.getByRole('button', { name: 'Rapa Nui en el plano', exact: true }).tap();
  await tabletPage.page.getByRole('heading', { name: 'Rapa Nui', exact: true }).waitFor();
  await tabletPlan.getByRole('button', { name: 'Océano en el plano', exact: true }).tap();
  await tabletPage.page.getByRole('heading', { name: 'Océano', exact: true }).waitFor();
  await tabletPage.page.getByRole('button', { name: 'Aérea', exact: true }).tap();
  await settled(tabletPage.page);
  await screenshot(tabletPage.page, 'tablet');
  await tablet.close();
  console.log('Tablet: selección táctil de Océano y Rapa Nui, vista aérea y sin desbordamiento.');

  const mobile = await browser.newContext({ ...devices['iPhone 13'], reducedMotion: 'reduce' });
  const phone = await open(mobile);
  await phone.page.evaluate(() => document.fonts.ready);
  assert.ok(await phone.page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
  await phone.page.getByRole('link', { name: 'Explorar estadio', exact: true }).tap();
  const phoneBox = await phone.canvas.boundingBox();
  const cdp = await mobile.newCDPSession(phone.page);
  const x = Math.round(phoneBox.x + phoneBox.width * .42), y = Math.round(phoneBox.y + phoneBox.height * .55);
  await settled(phone.page);
  const beforeTouch = await phone.canvas.screenshot();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
  for (let i = 1; i <= 7; i++) await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + i * 6, y: y + i }] });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await settled(phone.page);
  assert.notDeepEqual(await phone.canvas.screenshot(), beforeTouch, 'la órbita responde al arrastre táctil');
  await screenshot(phone.page, 'telefono');
  await phone.page.getByRole('button', { name: 'Tucapel en el plano', exact: true }).tap();
  await phone.page.getByRole('heading', { name: 'Tucapel' }).waitFor();
  await phone.page.getByLabel('Fila', { exact: true }).selectOption('4');
  await phone.page.getByLabel('Bloque', { exact: true }).selectOption('1');
  const firstMobile = phone.page.getByRole('button', { name: /, disponible/ }).first();
  const mobileCode = await firstMobile.getAttribute('title');
  await firstMobile.tap();
  await phone.page.getByRole('button', { name: 'Ver desde mi butaca' }).tap();
  const mobileViewer = phone.page.locator('#explorador');
  assert.equal(await mobileViewer.getAttribute('data-mode'), 'seat');
  await phone.page.getByRole('button', { name: 'Buscar por código' }).tap();
  await phone.page.getByLabel('Código de localidad').fill('RN-04-010');
  await phone.page.getByRole('button', { name: 'Buscar localidad' }).tap();
  await phone.page.getByRole('button', { name: 'Ver desde mi butaca' }).tap();
  const mobileCompare = phone.page.getByRole('button', { name: 'Ver perspectiva ' + mobileCode, exact: true });
  await mobileCompare.tap();
  assert.equal(await mobileCompare.getAttribute('aria-pressed'), 'true');
  assert.equal(await mobileViewer.getAttribute('data-mode'), 'seat');
  await mobileViewer.getByText(/Tucapel · Fila 4/).waitFor();
  await mobile.close();
  console.log('Teléfono: órbita táctil, sector, bloque y fila, búsqueda y comparación de perspectivas.');
  assert.deepEqual(faults, [], 'sin errores de consola, página o HTTP');
} finally {
  await browser.close();
}
