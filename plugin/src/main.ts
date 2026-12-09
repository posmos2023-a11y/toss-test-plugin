// 테스트 플러그인: 서버(/poll)를 2초마다 확인해서 들어온 상품을 POS 장바구니(draftOrder)에 담는다.
import { posPluginSdk } from '@tossplace/pos-plugin-sdk';

const sdk = posPluginSdk as any;
const DEFAULT_URL = 'https://toss-test-relay.onrender.com';
const DEFAULT_TOKEN = 'test1234';
const POLL_MS = 2000;

const $ = (id: string) => document.getElementById(id) as HTMLInputElement;
const logEl = $('log');
const stateEl = $('state');

function log(msg: string) {
  const line = `[${new Date().toLocaleTimeString()}] ${msg}\n`;
  logEl.textContent = (line + (logEl.textContent ?? '')).slice(0, 5000);
  console.log('[test-plugin]', msg);
}

// null 인 i18n 필드는 SDK 스키마가 거부하므로 지운다(기존 payment-example 에서 확인된 규칙).
function stripNullI18n(v: any): any {
  if (Array.isArray(v)) return v.map(stripNullI18n);
  if (v === null || typeof v !== 'object') return v;
  const out: any = {};
  for (const [k, x] of Object.entries(v)) {
    if ((k === 'titleI18n' || k === 'descriptionI18n') && x === null) continue;
    out[k] = stripNullI18n(x);
  }
  return out;
}

let baseItem: any = null;
async function getBaseItem() {
  if (baseItem) return baseItem;
  const list: any[] = await sdk.catalog.getCatalogs();
  baseItem = list.find((c) => c.state === 'ON_SALE') ?? list[0];
  if (!baseItem) throw new Error('POS 에 등록된 상품이 하나도 없어요(밑판 상품 필요)');
  return baseItem;
}

// POS 카탈로그 상품 원본을 밑판으로 쓰고 이름·금액만 바꾼다(최소 필드로 만들면 주문 화면이 깨짐).
async function addToCart(title: string, price: number) {
  const base = await getBaseItem();
  const basePrice = base.price ?? (Array.isArray(base.prices) ? base.prices[0] : undefined) ?? {};
  const key = `t-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const dto = stripNullI18n({
    key,
    item: { ...base, type: 'ITEM', title, options: base.options ?? [] },
    itemPrice: {
      priceType: 'FIXED',
      priceUnit: 1,
      ...basePrice,
      priceValue: price,
      title: typeof basePrice.title === 'string' ? basePrice.title : '기본',
      isTaxFree: false,
    },
    discount: [],
    memo: '',
    optionChoices: [],
    quantity: 1,
    diningOption: 'HERE',
  });
  await sdk.draftOrder.addLineItem(dto);
  log(`담음: ${title} ${price.toLocaleString()}원`);
  try { sdk.toast.success({ message: `${title} ${price.toLocaleString()}원 담았어요` }); } catch {}
}

let serverUrl = DEFAULT_URL;
let token = DEFAULT_TOKEN;
let busy = false;

async function pollOnce() {
  if (busy || !serverUrl) return;
  busy = true;
  try {
    const res = await sdk.http.get(`${serverUrl.replace(/\/+$/, '')}/poll`, [['Authorization', `Bearer ${token}`]], {
      timeoutMs: 15000,
    });
    if (res.code !== 200) {
      stateEl.textContent = `서버 응답 ${res.code}`;
      return;
    }
    stateEl.textContent = `연결됨 · ${new Date().toLocaleTimeString()}`;
    const data = JSON.parse(res.body || '{}');
    for (const it of data.items ?? []) {
      try {
        await addToCart(String(it.title), Number(it.price));
      } catch (e: any) {
        log(`담기 실패: ${e?.message ?? e}`);
      }
    }
  } catch (e: any) {
    stateEl.textContent = `연결 실패: ${e?.message ?? e}`;
  } finally {
    busy = false;
  }
}

async function start() {
  try {
    serverUrl = (await sdk.storage.get('serverUrl')) || DEFAULT_URL;
    token = (await sdk.storage.get('token')) || DEFAULT_TOKEN;
  } catch {}
  $('url').value = serverUrl;
  $('token').value = token;
  $('save').onclick = async () => {
    serverUrl = $('url').value.trim();
    token = $('token').value.trim();
    try {
      await sdk.storage.set('serverUrl', serverUrl);
      await sdk.storage.set('token', token);
    } catch {}
    log(`설정 저장: ${serverUrl}`);
  };
  $('local').onclick = () => addToCart('테스트상품', 1000).catch((e) => log(`담기 실패: ${e?.message ?? e}`));
  log('시작');
  pollOnce();
  setInterval(pollOnce, POLL_MS);
}

start();
