// Run with Node 22+ and Chromium against a local Python HTTP server.
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp, readFile, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const base = process.argv[2] || 'http://127.0.0.1:8000';
const profile = await mkdtemp(join(tmpdir(), 'midgard-test-'));
const chrome = spawn(process.env.CHROMIUM || 'chromium', [
  ...(process.env.CHROMIUM_NO_SANDBOX === '1' ? ['--no-sandbox'] : []),
  '--headless', '--disable-dev-shm-usage', '--force-prefers-reduced-motion',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank',
], {stdio: 'inherit'});
const closed = once(chrome, 'close');
let socket;

try {
  let port;
  for (let i = 0; i < 100 && !port; i++) {
    try {
      port = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).split('\n')[0];
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      await delay(100);
    }
  }
  assert.ok(port, 'Chromium debugging endpoint');
  const [tab] = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  socket = new WebSocket(tab.webSocketDebuggerUrl);
  await Promise.race([once(socket, 'open'), delay(5000).then(() => {throw Error('DevTools connection timed out')})]);
  let onLoad;
  async function withDeadline(promise, label) {
    let timeout;
    try {
      return await Promise.race([promise, new Promise((_, reject) => {
        timeout = setTimeout(() => reject(Error(label + ' timed out')), 15000);
      })]);
    } finally {
      clearTimeout(timeout);
    }
  }
  const commands = new Map();
  let serial = 0;
  const errors = [];
  socket.onmessage = ({data}) => {
    const message = JSON.parse(data);
    if (message.method === 'Page.loadEventFired') onLoad?.();
    if (message.method === 'Runtime.exceptionThrown') {
      const detail = message.params.exceptionDetails;
      errors.push(detail.exception?.description || detail.text);
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map(arg => arg.description || arg.value).join(' '));
    }
    commands.get(message.id)?.(message);
  };
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++serial;
      const timeout = setTimeout(() => {
        commands.delete(id);
        reject(Error(method + ' timed out'));
      }, 15000);
      commands.set(id, message => {
        clearTimeout(timeout);
        commands.delete(id);
        if (message.error) reject(Error(message.error.message));
        else resolve(message.result);
      });
      socket.send(JSON.stringify({id, method, params}));
    });
  }
  async function evaluate(expression, awaitPromise = false) {
    const response = await send('Runtime.evaluate', {expression, awaitPromise, returnByValue: true});
    assert.ok(!response.exceptionDetails, response.exceptionDetails?.exception?.description);
    return response.result.value;
  }
  async function open(path) {
    const url = new URL(path, base).href;
    assert.equal((await fetch(url)).status, 200, path);
    const loaded = new Promise(resolve => {onLoad = resolve});
    await send('Page.navigate', {url});
    await withDeadline(loaded, 'Page load');
    for (let i = 0; i < 100; i++) {
      if (await evaluate('location.href === ' + JSON.stringify(url) + ' && typeof wlGet === "function" && !!document.querySelector("#ttlTap")')) return;
      await delay(100);
    }
    throw Error(path + ' did not boot');
  }
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Page.addScriptToEvaluateOnNewDocument', {source: `
    let testSeed = 12345;
    Math.random = () => {
      testSeed = (Math.imul(testSeed, 1664525) + 1013904223) >>> 0;
      return testSeed / 4294967296;
    };
  `});
  await open('/dist/midgard.html');
  assert.equal(await evaluate('$("#ttl").click(); $("#mSet").click(); !$("#modal").hidden'), true, 'Bundled menu and settings');
  console.log('PASS Standalone bundle boots and opens settings');
  await open('/index.html');
  const results = await evaluate('(' + scenarios.toString() + ')()', true);
  for (const result of results) console.log(result);
  const legacy = `localStorage.clear();
    const mk = (rid, floor, manual) => JSON.stringify({kind: 'climb', t: Date.now() - floor, manual, data: {...newRun(rollHero('easy')), rid, floor, slot: 0}});
    localStorage.setItem('ash-midgard-slot-0', mk('A', 3, false));
    localStorage.setItem('ash-midgard-slot-1', mk('A', 2, true));
    localStorage.setItem('ash-midgard-slot-7', mk('B', 5, false));
    localStorage.setItem(SAVE_KEY, JSON.stringify(newRun(rollHero('easy'))));`;
  await evaluate(legacy);
  const {identifier} = await send('Page.addScriptToEvaluateOnNewDocument', {source: `
    const realStorageSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (/^ash-midgard-wl-.+-a$/.test(key)) throw new DOMException('Test quota', 'QuotaExceededError');
      return realStorageSet.call(this, key, value);
    };
  `});
  await open('/index.html');
  const keptOnError = await evaluate("!!localStorage.getItem(SAVE_KEY) && !!localStorage.getItem('ash-midgard-slot-0') && !!localStorage.getItem('ash-midgard-slot-7')");
  await send('Page.removeScriptToEvaluateOnNewDocument', {identifier});
  await open('/index.html');
  const moved = await evaluate("!localStorage.getItem(SAVE_KEY) && !localStorage.getItem('ash-midgard-slot-0') && slotCount() === 3 && wlGet(WL_A('A')).data.floor === 3 && wlGet(WL_M('A', 1)).data.floor === 2 && wlGet(WL_A('B')).data.floor === 5 && wlGet(WL_A('A')).data.slot === undefined");
  for (const [ok, title] of [[keptOnError, 'Legacy saves kept on write error'], [moved, 'Legacy saves grouped into world lines']]) {
    results.push((ok ? 'PASS ' : 'FAIL ') + title);
    console.log(results.at(-1));
  }
  assert.deepEqual(errors, [], 'Uncaught browser errors or console.error');
  assert.ok(results.every(line => line.startsWith('PASS ')), 'Scenario failure');
} finally {
  socket?.close();
  chrome.kill();
  await closed;
  await rm(profile, {recursive: true, force: true});
}

async function scenarios() {
  const results = [];
  const check = (ok, message) => {if (!ok) throw Error(message)};
  const click = selector => {
    const button = document.querySelector(selector);
    check(button && !button.disabled, 'Available control: ' + selector);
    button.dispatchEvent(new MouseEvent('click', {bubbles: true}));
  };
  const until = async (predicate, message) => {
    for (let i = 0; i < 70; i++) {
      if (predicate()) return;
      await new Promise(resolve => setTimeout(resolve, 25));
    }
    throw Error(message);
  };
  const reset = () => {
    localStorage.clear();
    $('#toast').replaceChildren();
    S.busy = false;
    S.C = null;
    S.runDead = null;
    S.tb = null;
    S.hero = null;
    showTitle({menu: true});
  };
  const run = act => {
    S.run = newRun(rollHero('easy'));
    S.run.act = act;
    S.run.tut = false;
    S.run.traits = [];
    return S.run;
  };
  const battle = keys => {
    const r = S.run;
    r.deck = Array.from({length: 5}, () => ({id: 'slash', uid: UID++}));
    r.atk = 10;
    r.acc = 200;
    const enemies = keys.map(key => Object.assign(makeEnemy(key), {
      hp: 1000, maxHp: 1000, block: 0, traits: [], noFlee: true, lv: 4,
    }));
    r.at = {kind: 'combat', enemies: structuredClone(enemies)};
    startCombat(enemies);
    return enemies;
  };
  const select = type => {
    S.run.map.opts = [type];
    showMap();
    click('.mnode.avail');
  };
  const test = async (name, fn) => {
    reset();
    try {
      await fn();
      results.push('PASS ' + name);
    } catch (error) {
      results.push('FAIL ' + name + ' — ' + error.message);
    }
  };

  await test('Training UI, deck, attack, end turn, isolated slots', async () => {
    click('#mOut');
    click('#mTrain');
    click('#trStart8');
    click('#trFxGo');
    await until(() => $('#trFxBtn') && S.run?.train && S.C?.turn === 1, 'Training combat');
    await until(() => !$('#modal').hidden, 'Training effects menu');
    closeModal();
    const c = S.C.hand.find(card => !canPlay(card));
    check(c, 'Playable card');
    await playCard(c.uid);
    check(!S.C.hand.includes(c), 'Card consumed');
    await endTurn();
    check(S.C.turn === 2 && slotCount() === 0, 'Next turn with no campaign saves');
  });

  await test('New game through title and tutorial prompt', () => {
    click('#mClimb');
    click('#tbNo');
    click('#pClimb');
    check(S.screen === 'map' && S.run.act === 1 && S.run.floor === 0 && slotCount() === 1, 'Chapter 1 starting map and autosave');
  });

  await test('Chapter 1 map, single combat, reward, shop and reload', async () => {
    const r = run(1);
    select('battle');
    check(S.screen === 'combat' && r.floor === 1 && liveFoes().length === 1, 'First map move');
    S.C.E.noFlee = true;
    await endTurn();
    check(S.C.turn === 2 && S.C.phase === 'player', 'Enemy turn completed');
    S.C.E.block = 0;
    const gold = r.gold;
    fixedDmg(S.C.E.hp, 'test');
    await until(() => S.screen === 'reward', 'Chapter 1 reward');
    check(r.gold > gold && r.exp === 0 && !$('#rwKill'), 'Chapter 1 reward and no kill choice');
    const store = (r.store || []).length;
    click('[data-rw]');
    check((r.store || []).length === store + 1 && !$('[data-rw]'), 'Reward granted once');
    click('#goR');
    select('shop');
    click('#screen [data-i="0"]');
    check(S.screen === 'shop', 'Shop entry');
    const cash = r.gold;
    r.gold += 10000;
    showShop();
    click('[data-bc]');
    if ($('#wBuy') && !$('#modal').hidden) click('#wBuy');
    check(r.gold < cash + 10000 && (r.store || []).length === store + 2, 'Shop purchase');
    click('#sLeave');
    const before = r.gold;
    openGameMenu();
    click('#gmSave');
    check(S.screen === 'title', 'Successful save returns to title');
    click('#mCont');
    click('[data-go="' + r.rid + '"]:not([data-k])');
    check(S.screen === 'map' && S.run.gold === before && S.run !== r, 'Restored map and gold');
  });

  await test('Obsolete chapter 1 event save returns to the map', () => {
    const r = run(1);
    r.at = {kind: 'event', ev: 'counsel'};
    save();
    showTitle({menu: true});
    click('#mCont');
    click('[data-go="' + r.rid + '"]:not([data-k])');
    check(S.screen === 'map' && !S.run.at && !wlGet(WL_A(r.rid)).data.at, 'Removed event recovered and autosaved');
  });

  await test('Save and exit storage failure retains the current run', () => {
    const r = run(1);
    showMap();
    const existing = localStorage.getItem(WL_A(r.rid));
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key === WL_A(r.rid)) throw new DOMException('Test quota', 'QuotaExceededError');
      return set.call(this, key, value);
    };
    try {
      openGameMenu();
      click('#gmSave');
      check(S.run === r && S.screen === 'map' && !$('#modal').hidden, 'Save failed but player left the run');
      check(localStorage.getItem(WL_A(r.rid)) === existing, 'Existing save preserved');
    check(!$('#toast').textContent.includes('저장 기록에 저장했다'), 'No success toast after storage failure');
    } finally {
      Storage.prototype.setItem = set;
    }
  });

  await test('World line: manual saves, loading, death rollback and deletion', async () => {
    const r = run(1);
    showMap();
    const id = r.rid;
    check(wlGet(WL_A(id)) && wlGet(WL_P(id)) && slotCount() === 1, 'Autosave and map checkpoint');
    for (let k = 1; k <= WL_MAN; k++) check(manualSave(k), 'Create manual slot ' + k);
    select('battle');
    check(S.screen === 'combat' && wlGet(WL_A(id)).data.at && !wlGet(WL_P(id)).data.at, 'Checkpoint stays before the node');
    S.run.hp = 0;
    gameOver();
    await until(() => $('#goBack'), 'Death screen');
    check(!wlGet(WL_A(id)).data.at && save() === false, 'Autosave rolled back and frozen');
    click('#goBack');
    check(S.screen === 'map' && S.run.floor === 0 && S.run.rid === id && S.run.hp > 0, 'Back before the node');
    openGameMenu();
    click('#gmQuit');
    check(S.screen === 'title' && slotCount() === 1, 'Quit keeps the world line');
    click('#mCont');
    click('[data-go="' + id + '"][data-k="2"]');
    check(S.screen === 'map' && S.run.rid === id && slotCount() === 1, 'Manual save loads into the same world line');
    showTitle({menu: true});
    click('#mCont');
    click('[data-wdel="' + id + '"]');
    check(slotCount() === 1 && /진짜로/.test($('[data-wdel]').textContent), 'First press asks again');
    click('[data-wdel="' + id + '"]');
    check(slotCount() === 0 && !wlGet(WL_A(id)) && !wlGet(WL_M(id, 1)), 'Second press deletes the world line');
  });

  await test('Ten world lines: new climb asks to delete one first', () => {
    for (let i = 0; i < WL_MAX; i++) { const id = 'T' + i; wlPut(WL_A(id), {t: i, data: {...newRun(rollHero('easy')), rid: id}}); wlAdd(id); }
    let started = 0;
    slotStart(() => started++);
    check(!started && /가득/.test($('#modal .ptitle').textContent), 'Full world lines');
    click('[data-wdel="T0"]');
    check(!started, 'One press does not delete');
    click('[data-wdel="T0"]');
    check(started === 1 && slotCount() === WL_MAX - 1, 'Deleted one and started');
    for (const id of wlIds()) wlDel(id);
  });

  await test('Menu cannot save the already credited combat before reward is persisted', async () => {
    const r = run(1);
    battle(['priest']);
    save();
    fixedDmg(S.C.E.hp, 'test');
    openGameMenu();
    const offered = !$('#modal').hidden && !!$('#gmSave');
    await until(() => S.screen === 'reward', 'Reward persisted');
    check(!offered && wlGet(WL_A(r.rid)).data.at.kind === 'reward', 'Save and exit offered during reward settlement');
    openGameMenu();
    check(!$('#modal').hidden && !!$('#gmSave'), 'Menu available on the reward screen');
  });

  await test('Chapter 1 boss phase change, knights and end-of-chapter gate', async () => {
    const r = run(1);
    r.maxHp = r.hp = 10000;
    r.map.row = r.floor = BOSS_ROW - 1;
    select('boss');
    const bishop = S.C.E;
    bishop.block = 0;
    fixedDmg(bishop.hp, 'test');
    check(bishop.pendPhase === 2, 'Boss enters pending phase 2');
    await endTurn();
    check(bishop.phase === 2 && knAlive().length >= 2, 'Phase 2 and knight summon');
    for (const knight of knAlive()) knight.hp = 0;
    setTarget(bishop);
    bishop.block = 0;
    fixedDmg(bishop.hp, 'test');
    await until(() => S.screen === 'reward', 'Boss reward');
    SET.minVis = false;
    click('#goR');
    for (let i = 0; i < 240 && !(S.run.act === 2 && S.run.m2); i++) await new Promise(resolve => setTimeout(resolve, 25));
    check(S.run.act === 2 && S.run.m2, 'Chapter 1 ending leads straight into chapter 2 (story off)');
  });

  await test('Chapter 2 is open; skip goes straight to the chapter 2 map (story off) and resume stays in chapter 2', async () => {
    run(1);
    SET.minVis = false;
    skipToA2();
    for (let i = 0; i < 240 && !(S.run.act === 2 && S.run.m2 && S.screen === 'map'); i++) await new Promise(resolve => setTimeout(resolve, 25));
    check(S.run.act === 2 && S.run.m2 && S.screen === 'map', 'Skip to chapter 2 map');
    check(!S.run.flags.fallLoss, 'No landing damage with story off');
    resumeAt();
    check(S.screen === 'map' && S.run.act === 2, 'Chapter 2 resumes where it was (got ' + S.screen + ')');
    await new Promise(resolve => setTimeout(resolve, 225));
  });

  // The shipped resume and map routes gate chapter 2. Exercise its components
  // directly in this disposable browser, leaving their production routing intact.
  await test('Chapter 2 map movement, shop purchase and event', () => {
    const r = run(2);
    r.dir = 'E';
    r.m2 = genMap2(r.dir);
    r.gold = 100000;
    r.flags.melIntro = 1;
    r.flags.reg = {E: 1, W: 1, N: 1, S: 1};
    showMap2();
    const from = r.m2.cur;
    enterNode2(r.m2.nodes[from].adj.find(id => r.m2.nodes[id].kind !== 'center'));
    check(r.m2.cur !== from && r.floor === 1, 'Adjacent node movement');
    r.at = {kind: 'shop2', node: from};
    showShop2();
    const cash = r.gold;
    const count = (r.store || []).length;
    click('[data-bc]');
    check(r.gold < cash && (r.store || []).length === count + 1, 'Workshop card purchase');
    const [key, event] = Object.entries(GEV).find(([, e]) => e.place === 'nidavellir' &&
      e.choices.some(c => !c.chk && !c.cost && c.fx?.length === 0));
    const choice = event.choices.findIndex(c => !c.chk && !c.cost && c.fx?.length === 0);
    showEventKey(key);
    click('#screen [data-i="' + choice + '"]');
    check(r.flags.events.includes(key), 'Event choice recorded');
  });

  await test('Companions removed: old save companions give their cards back', () => {
    const r = run(2);
    r.store = r.store || [];
    const count = r.store.length;
    r.pal = {k: 'girl', cards: [{uid: 990001, id: r.deck[0].id}], gear: [], away: false};
    r.mates = {smith: {k: 'smith', cards: [{uid: 990002, id: r.deck[0].id}], gear: []}};
    migrateRun(r);
    check(!r.pal && !r.mates && r.store.length === count + 2, 'Companion cards returned to storage');
    check(typeof palEv === 'undefined' && typeof mateJoin === 'undefined', 'Companion code is gone');
  });

  await test('Chapter 2 target selection, card damage, multiple enemy turns and C.E restoration', async () => {
    const r = run(2);
    r.maxHp = r.hp = 10000;
    const [first, chosen] = battle(['porter', 'mech']);
    setTarget(chosen);
    const card = S.C.hand[0];
    const energy = S.C.energy;
    await playCard(card.uid);
    check(first.hp === 1000 && chosen.hp < 1000 && S.C.energy < energy, 'Attack hit only selected foe');
    /* V2.44 전격은 턴 종료 때 피해 없이 마비로 바뀜(다음 턴 시작 -5) · 소각은 간접 피해 후 -10, 타다 남은 불씨를 남김 */
    const hp1 = first.hp, hp2 = chosen.hp;
    first.el = 30;
    chosen.burn = 50;
    chosen.block = 0;
    await endTurn();
    check(first.hp === hp1 && !first.el && first.numb === 25 && chosen.hp <= hp2 - 50 && chosen.burn === 40 && S.C.ember >= 5 && S.C.turn === 2 && S.C.E === chosen && !S.busy, 'Status and turn: ' + JSON.stringify({hp:first.hp, el:first.el, numb:first.numb, burn:chosen.burn, ember:S.C.ember, turn:S.C.turn, target:S.C.E.key, busy:S.busy}));
    try {
      await withFoe(first, async () => {await Promise.resolve(); throw Error('test rejection')});
    } catch (error) {
      check(error.message === 'test rejection', 'Expected rejection');
    }
    check(S.C.E === chosen, 'Target restored even when awaited action rejects');
    const swap = S.C;
    await withFoe(first, async () => {S.C = {...swap, E: chosen}});
    check(S.C !== swap && S.C.E === chosen, 'Asynchronous cleanup leaves the replacement combat alone');
  });

  for (const choice of ['Sub', 'Kill']) {
    await test('Chapter 2 direct defeat and reward choice ' + choice, async () => {
      const r = run(2);
      const [first, last] = battle(['porter', 'mech']);
      first.hp = last.hp = 1;
      await playCard(S.C.hand[0].uid);
      await until(() => S.C.E === last, 'Retarget last foe');
      const gold = r.gold;
      await playCard(S.C.hand[0].uid);
      await until(() => S.screen === 'reward', 'Multiple-foe reward');
      check(r.gold > gold && r.at.killEx > 0 && r.lvl === 1 && r.exp === 0, 'Reward before growth choice');
      click('#rw' + choice);
      check(r.at.killDone && !$('#rwKill'), 'Choice only available once');
      check(choice === 'Kill' ? r.flags.slain && (r.lvl > 1 || r.exp > 0) :
        !r.flags.slain && r.lvl === 1 && r.exp === 0, 'Expected growth and first-kill flag');
      const saved = wlGet(WL_A(r.rid)).data;
      check(saved.at.killDone && saved.lvl === r.lvl && saved.exp === r.exp, 'Choice persisted');
    });
  }

  await test('Chapter 2 single boss phase change and victory screen via internal setup', async () => {
    const r = run(2);
    r.maxHp = r.hp = 10000;
    const [clerk] = battle(['clerk']);
    save();
    fixedDmg(clerk.hp, 'test');
    check(clerk.pendPhase === 2, 'Clerk enters pending phase 2');
    await endTurn();
    check(clerk.phase === 2 && S.C.turn === 2, 'Clerk phase 2 and next turn');
    clerk.block = 0;
    fixedDmg(clerk.hp, 'test');
    await until(() => S.screen === 'victory', 'Chapter 2 ending');
    check($('#goT') && !!wlGet(WL_A(r.rid)), 'Victory screen and world line kept');
  });

  await test('Chapter 2 workshop keywords: heat/forge, cool/freeze, food/fullness, thread weave, lore chain, bleed', async () => {
    const r = run(2);
    r.maxHp = r.hp = 10000;
    const [foe] = battle(['porter']);
    foe.hp = foe.maxHp = 100000;
    foe.ap = foe.apMax = 50;
    const give = id => {const c = {uid: UID++, id}; S.C.hand.push(c); S.C.energy = 99; return c};
    check(Object.keys(CARDS).every(k => !/^(s2|k2|a2|r2|m2)_|^w_[skar][0-9]/.test(k)), 'Old chapter 2 cards removed');
    S.C.pSteam = 25;
    await playCard(give('st_gauge').uid);
    check(S.C.heat === 1 && pTraits().some(t => t.v === 2), 'Heat gives +200%');
    heatEnd();
    check(S.C.forge === 1 && S.C.heat === 1, 'Kept heat turns forge on');
    S.C.pSteam = 0;
    heatEnd();
    check(S.C.heat === 0 && S.C.forge === 0, 'Heat ends without steam and resets forge');
    foe.ap = 30;
    const ap0 = foe.ap;
    await playCard(give('kv_barrel').uid);
    check(foe.cool === 2 && (foe.ap > ap0 || foe.ap === foe.apMax), 'Coolant pushes distance');
    await playCard(give('kv_hold').uid);
    check(isFroz(foe) && !foe.cool, 'Coolant 3 freezes');
    foodGain(null, 12, true);
    check(S.C.full === 1 && S.C.food === 2, 'Food 10 becomes fullness');
    S.C.hand.push({uid: UID++, id: 'thr_e'}, {uid: UID++, id: 'thr_d'}, {uid: UID++, id: 'thr_a'});
    const e0 = S.C.energy;
    ashWeave('test');
    check(S.C.energy === e0 + 1 && !S.C.hand.some(c => THREAD.has(c.id)) && thrV('thrAtk') > 0, 'Thread weave applies three threads');
    S.C.loreOn = true; S.C.lore = 0; S.C.order = ['atk', 'def', 'sup']; S.C.ordStep = 0;
    await playCard(give('as_text').uid);
    await playCard(give('as_keep').uid);
    await playCard(give('as_odd').uid);
    check(S.C.lore === 1 && S.C.ordStep === 0, 'Order round gives lore');
    await playCard(give('as_keep').uid);
    check(S.C.lore === 0, 'Wrong slot breaks the order');
    foe.bleed = 5;
    const hp0 = foe.hp;
    bleedFoe(foe);
    check(foe.hp <= hp0 && foe.bleed === 6, 'Bleed triggers and grows');
  });

  await test('Chapter 2 Ashbuti factions: bind, view, abduct, exhibition, order, rage, soap', async () => {
    const r = run(2);
    r.maxHp = r.hp = 10000;
    r.weapon = 'n_dagger';
    r.keep = ['acadbook'];
    const [foe, foe2] = battle(['porter', 'porter']);
    foe.hp = foe.maxHp = foe2.hp = foe2.maxHp = 100000;
    foe.ap = foe.apMax = foe2.ap = foe2.apMax = 50;
    const give = id => {const c = {uid: UID++, id}; S.C.hand.push(c); S.C.energy = 99; return c};
    const pickWk = async p => {await until(() => document.querySelector('[data-wk]'), 'Work picker'); click('[data-wk="0"]'); await p};
    check(Object.keys(CARDS).filter(k => CARDS[k].ws2 === 'ash').length === 34, 'Ashbuti has 34 cards');
    await playCard(give('as_bind').uid);
    check(isBound(foe) && foe.blockNext === 1 && S.C.hand.some(c => THREAD.has(c.id)), 'Bind blocks next card and gives a thread');
    await playCard(give('as_view').uid);
    check(foe.viewSkip && !isBound(foe), 'Forced viewing skips the next turn and unbinds');
    foe.ap = 40;
    await playCard(give('as_abduct').uid);
    check(foe.ap <= 20 && foe.blockNext === 1, 'Abduction halves distance and blocks a card');
    await playCard(give('as_link').uid);
    check(foe.linkTo === foe2, 'Link ties two enemies');
    const hp2 = foe2.hp;
    fixedDmg(1000, 'test');
    S.C.hand.push({uid: UID++, id: 'art_wip', temp: true});
    const h0 = foe.hp, h1 = foe2.hp;
    await pickWk(playCard(give('as_open').uid));
    check(foe.hp < h0 && foe2.hp < h1 && !workList().length, 'Exhibition spends a work and hits every enemy');
    S.C.rageArm = 1;
    await playCard(give('as_lost').uid);
    check(!S.C.rageArm, 'Rage is spent by the next attack card');
    S.C.weaving = 1;
    ashFoeHit(foe, 10, false);
    check(!S.C.weaving && S.C.rageArm, 'Hit while weaving starts rage');
    S.C.block = 130;
    await playCard(give('as_frame').uid);
    check(S.C.block === 0 && workList().length === 2, 'Frame turns block into works');
    await playCard(give('as_soap').uid);
    const ex0 = S.C.exh.length;
    await playCard(give('st_valve').uid);
    await playCard(give('kv_hold').uid);
    await playCard(give('as_keep').uid);
    check(S.C.exh.some(c => c.soapCopy), 'Soap repeats the third workshop card');
    const e1 = foe.blockNext || 0;
    S.C.order = ['sup', 'atk', 'def']; S.C.ordStep = 0; S.C.loreOn = true; S.C.lore = 4;
    r.weapon = 't_hammer';
    await playCard(give('as_judge').uid);
    check(S.C.lore === 0, 'Judgement out of order resets lore');
  });

  await test('Chapter 2 elites: every elite plays turns and arms its named ultimate', async () => {
    const arm = {
      elder: E => { E.heat = 2; }, masterA: E => { E.forge = 3; }, masterB: () => { S.C.pBleed = 9; },
      freezer: () => { S.C.pFrozen = true; S.C.pFrozenTurn = 99; }, carrier: () => { S.C.turn = 3; }, tuner: () => { S.C.pCrack = 2; },
      fate: E => { E.thread = 3; }, warp: E => { E.art = 2; }, vigil: E => { E.lore = 3; }, connector: () => { S.C.turn = 4; },
      zoneChief: () => { S.C.seal = {a: 2, b: 2}; }, observer: () => { S.C.turn = 2; },
    };
    const names = [];
    for (const key of Object.keys(arm)) {
      const r = run(2);
      r.maxHp = r.hp = 100000;
      const [foe] = battle([key]);
      const u = Object.keys(ENEMY[key].deck).find(n => ACT[n].ult);
      await endTurn();
      check(S.C.turn === 2 && !S.busy && r.hp > 0, key + ' turn passes');
      arm[key](foe);
      foe.hand = [u];
      ultCheck();
      check(foe.ultArmed === u, key + ' arms ' + u);
      foe.c = 9;
      await endTurn();
      check(!S.busy && r.hp > 0, key + ' uses ' + u);
      if (key === 'fate') check(foe.thread === 0 && Object.keys(S.C.seal).length > 0, 'Fate cut seals next cards');
      if (key === 'observer') check(foe.anal && foe.deckO && foe.deckO['재창조'], 'Observer switches to recreation');
      names.push(u);
    }
    check(ENEMY.clerk.name === '마지막 기입관' && ACT['최종 기입'].ult, 'Boss renamed with ultimate');
    check(['examiner', 'craftsman', 'collab', 'docent', 'chef', 'guard'].every(k => !ENEMY[k]), 'Old elites removed');
    check(a2Elite('W').every(e => e.tier === 'normal') && a2Elite('C').every(e => e.tier === 'elite'), 'Remi has no elite');
  });

  await test('Chapter 2 indirect damage stops at 1 HP; non-hit kills give no kill experience', async () => {
    const r = run(2);
    const [foe] = battle(['porter']);
    foe.block = 0;
    foe.hp = 40;
    foe.burn = 300;
    foe.bleed = 30;
    bleedFoe(foe);
    await endTurn();
    check(foe.hp === 1 && alive(foe), 'Indirect floor: ' + JSON.stringify({hp:foe.hp}));
    foe.block = 0;
    foe.weath = 10;
    weathBlast(foe, 15);
    await until(() => S.screen === 'reward', 'Detonation kill reward');
    check(foe.dotKill && r.at.killEx === 0 && !$('#rwKill') && r.exp === 0, 'No direct-kill experience');
  });

  return results;
}
