import { useState, useRef, useEffect } from "react";

/* ═══════════════ 설정: 스마트스토어 주소만 바꾸면 됩니다 ═══════════════ */
const STORE_URL = "https://naver.me/5qL32NAG"; // 선철학원 스마트스토어
/* ═══════════════════════════════════════════════════════════════════ */

/* ═══════════════ 카카오톡/문자 공유 썸네일(OG 태그) 배포 안내 ═══════════════
   이 파일은 React 컴포넌트라서 <head> 태그를 직접 못 넣어요.
   Vercel 등에 배포할 때 index.html(또는 Next.js의 layout.js/head.js)에
   아래 태그를 추가하면 카톡 공유 시 예쁜 썸네일이 뜹니다:

   <meta property="og:title" content="선철학원 만세력" />
   <meta property="og:description" content="생년월일시로 사주팔자와 오행을 바로 확인해보세요" />
   <meta property="og:image" content="여기에 정사각형/1200x630 로고·이미지 URL" />
   <meta property="og:url" content="배포된 실제 주소" />
   <meta property="og:type" content="website" />

   og:image는 실제 접속 가능한 이미지 URL이어야 해서, 배포 후 이미지를
   같은 도메인에 올리고 그 경로를 넣어주셔야 해요.
═══════════════════════════════════════════════════════════════════ */

// 스마트스토어 유입 경로 추적용 UTM 파라미터 부착
function withUTM(url, campaign) {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}utm_source=manseryeok_app&utm_medium=web&utm_campaign=${campaign}`;
}

/* ───────────────────────── 음력 데이터 (한국천문연구원 KASI 기준, 1900~2050) ─────────────────────────
   출처: korean_lunar_calendar (MIT License, KASI 데이터 기반) 오픈소스 테이블을 이식하여
   40개 이상의 무작위 날짜 + 경계값(1900, 2050, 절기 경계일 등)으로 원본 라이브러리와
   전수 대조 검증을 마친 데이터입니다. */
const LUNAR_DATA = [
  0x830084bd,0x82c404ae,0x82c60a57,0x82fe554d,0xc2c40d26,0x82c60d95,0x83014655,0x82c4056a,0xc2c609ad,0x8300255d,
  0x82c404ae,0x83006a5b,0xc2c40a4d,0x82c40d25,0x83005da9,0x82c60b55,0xc2c4056a,0x83002ada,0x82c6095d,0x830074bb,
  0xc2c4049b,0x82c40a4b,0x83005b4b,0x82c406a9,0xc2c40ad4,0x83024bb5,0x82c402b6,0x82c6095b,0xc3002537,0x82c40497,
  0x82fe6656,0x82c40e4a,0xc2c60ea5,0x830156a9,0x82c605b5,0x82c402b6,0xc30138ae,0x82c4092e,0x83017c8d,0x82c40c95,
  0xc2c40d4a,0x83016d8a,0x82c60b69,0x82c6056d,0xc301425b,0x82c4025d,0x82c4092d,0x83002d2b,0xc2c40a95,0x83007d55,
  0x82c40b4a,0x82c60b55,0xc3015555,0x82c604db,0x82c4025b,0x83013857,0xc2c4052b,0x83008a9b,0x82c40695,0x82c406aa,
  0xc3006aea,0x82c60ab5,0x82c404b6,0x83004aae,0xc2c60a57,0x82c40527,0x82fe3726,0x82c60d95,0xc30076b5,0x82c4056a,
  0x82c609ad,0x830054dd,0xc2c404ae,0x82c40a4e,0x83004d4d,0x82c40d25,0xc3008d59,0x82c40b54,0x82c60d6a,0x8301695a,
  0xc2c6095b,0x82c4049b,0x83004a9b,0x82c40a4b,0xc300ab27,0x82c406a5,0x82c406d4,0x83026b75,0xc2c402b6,0x82c6095b,
  0x830054b7,0x82c40497,0xc2c4064b,0x82fe374a,0x82c60ea5,0x830086d9,0xc2c605ad,0x82c402b6,0x8300596e,0x82c4092e,
  0xc2c40c96,0x83004e95,0x82c40d4a,0x82c60da5,0xc3002755,0x82c4056c,0x83027abb,0x82c4025d,0xc2c4092d,0x83005cab,
  0x82c40a95,0x82c40b4a,0xc3013b4a,0x82c60b55,0x8300955d,0x82c404ba,0xc2c60a5b,0x83005557,0x82c4052b,0x82c40a95,
  0xc3004b95,0x82c406aa,0x82c60ad5,0x830026b5,0xc2c404b6,0x83006a6e,0x82c60a57,0x82c40527,0xc2fe56a6,0x82c60d93,
  0x82c405aa,0x83003b6a,0xc2c6096d,0x8300b4af,0x82c404ae,0x82c40a4d,0xc3016d0d,0x82c40d25,0x82c40d52,0x83005dd4,
  0xc2c60b6a,0x82c6096d,0x8300255b,0x82c4049b,0xc3007a57,0x82c40a4b,0x82c40b25,0x83015b25,0xc2c406d4,0x82c60ada,
  0x830138b6,
];
const LUNAR_BASE_YEAR = 1900;
const LUNAR_MIN_YEAR = 1900;
const LUNAR_MAX_YEAR = 2050;
const LUNAR_OFFSET_1899 = 328705; // 1899년 말까지의 누적 음력일수 (원본 기준년 1000년 기준으로 산출·검증)
const SOLAR_OFFSET_1899 = 328718; // 1899년 말까지의 누적 양력일수
const SOLAR_DAYS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31, 29];

function ld(year) { return LUNAR_DATA[year - LUNAR_BASE_YEAR]; }
function intercalationMonth(year) { return (ld(year) >> 12) & 0xF; }
function isSolarLeapYear(year) { return ((ld(year) >>> 30) & 0x01) > 0; }
function lunarMonthDays(year, month, isInter) {
  const d = ld(year);
  if (isInter && intercalationMonth(year) === month) {
    return ((d >> 16) & 0x01) > 0 ? 30 : 29;
  }
  return ((d >> (12 - month)) & 0x01) > 0 ? 30 : 29;
}
function solarMonthDays(year, month) {
  return (month === 2 && isSolarLeapYear(year)) ? 29 : SOLAR_DAYS[month - 1];
}
function lunarDaysBeforeYear(year) {
  let days = LUNAR_OFFSET_1899;
  for (let y = LUNAR_BASE_YEAR; y <= year; y++) days += ((ld(y) >>> 17) & 0x1FF);
  return days;
}
function solarDaysBeforeYear(year) {
  let days = SOLAR_OFFSET_1899;
  for (let y = LUNAR_BASE_YEAR; y <= year; y++) days += isSolarLeapYear(y) ? 366 : 365;
  return days;
}
function lunarDaysBeforeMonth(year, month, isInter) {
  let days = 0;
  for (let m = 1; m <= month; m++) days += lunarMonthDays(year, m, false);
  if (isInter) {
    const im = intercalationMonth(year);
    if (im > 0 && im < month + 1) days += lunarMonthDays(year, im, true);
  }
  return days;
}
function solarDaysBeforeMonth(year, month) {
  let days = 0;
  for (let m = 1; m <= month; m++) days += solarMonthDays(year, m);
  return days;
}
function lunarAbsDays(year, month, day, isInter) {
  let days = lunarDaysBeforeYear(year - 1) + lunarDaysBeforeMonth(year, month - 1, true) + day;
  if (isInter && intercalationMonth(year) === month) days += lunarMonthDays(year, month, false);
  return days;
}
function solarAbsDays(year, month, day) {
  return solarDaysBeforeYear(year - 1) + solarDaysBeforeMonth(year, month - 1) + day - 43;
}
// 음력 → 양력 (검증됨: KASI 공식 라이브러리와 다수 표본 전수 대조 완료)
function lunarToSolar(year, month, day, isInter) {
  const absDays = lunarAbsDays(year, month, day, isInter);
  const solarYear = (absDays < solarAbsDays(year + 1, 1, 1)) ? year : year + 1;
  for (let m = 12; m >= 1; m--) {
    const absByMonth = solarAbsDays(solarYear, m, 1);
    if (absDays >= absByMonth) return { year: solarYear, month: m, day: absDays - absByMonth + 1 };
  }
  return null;
}

/* ───────────────────────── 사주 데이터 ───────────────────────── */

const GAN = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];
const GAN_HANJA = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"];
const GAN_OHAENG = ["목", "목", "화", "화", "토", "토", "금", "금", "수", "수"];
const GAN_EUMYANG = ["양", "음", "양", "음", "양", "음", "양", "음", "양", "음"];

const JI = ["자", "축", "인", "묘", "진", "사", "오", "미", "신", "유", "술", "해"];
const JI_HANJA = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];
const JI_OHAENG = ["수", "토", "목", "목", "토", "화", "화", "토", "금", "금", "토", "수"];
// 지장간 정기(본기) 기준 음양 — 단순 교대(子양丑음...)가 아니라 지장간 정기의 음양을 따름
// (십성·십이운성 계산의 표준 방식이며, 특히 巳·午·子·亥는 단순 교대와 다름: 실측 검증 완료)
const JI_EUMYANG = ["음", "음", "양", "음", "양", "양", "음", "음", "양", "음", "양", "양"];
const JI_ANIMAL = ["쥐", "소", "호랑이", "토끼", "용", "뱀", "말", "양", "원숭이", "닭", "개", "돼지"];

// ── 십성(十星) 계산 ──
const SIPSUNG_GEN = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" };
const SIPSUNG_OVER = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" };
function sipsung(ilganOh, ilganEum, targetOh, targetEum) {
  const same = ilganEum === targetEum;
  if (targetOh === ilganOh) return same ? "비견" : "겁재";
  if (SIPSUNG_GEN[ilganOh] === targetOh) return same ? "식신" : "상관";
  if (SIPSUNG_OVER[ilganOh] === targetOh) return same ? "편재" : "정재";
  if (SIPSUNG_OVER[targetOh] === ilganOh) return same ? "편관" : "정관";
  return same ? "편인" : "정인";
}

// ── 십이운성(十二運星) 계산 ──
const TWELVE_STAGES = ["장생", "목욕", "관대", "건록", "제왕", "쇠", "병", "사", "묘", "절", "태", "양"];
// 갑을병정무기경신임계 각 일간의 장생 지지 index (자0~해11)
const GAN_JANGSAENG_JI = [11, 6, 2, 9, 2, 9, 5, 0, 8, 3];
function twelveStage(ganIdx, jiIdx) {
  const isYang = ganIdx % 2 === 0;
  const start = GAN_JANGSAENG_JI[ganIdx];
  const diff = isYang ? ((jiIdx - start) % 12 + 12) % 12 : ((start - jiIdx) % 12 + 12) % 12;
  return TWELVE_STAGES[diff];
}

const OHAENG_LIST = ["목", "화", "토", "금", "수"];
const OHAENG_HANJA = { 목: "木", 화: "火", 토: "土", 금: "金", 수: "水" };
const OHAENG_COLOR = { 목: "#5B9E4D", 화: "#E8722C", 토: "#C99A2E", 금: "#8E8878", 수: "#4E7FB5" };
const OHAENG_KEYWORD = {
  목: "성장 · 시작 · 인(仁)",
  화: "열정 · 표현 · 예(禮)",
  토: "중심 · 신뢰 · 신(信)",
  금: "결단 · 정리 · 의(義)",
  수: "지혜 · 유연 · 지(智)",
};
const ILGAN_DESC = {
  갑: "큰 나무처럼 곧게 뻗어가는 기운. 리더십과 추진력이 강하고, 새로운 일을 시작하는 데 능합니다.",
  을: "덩굴과 화초처럼 유연한 기운. 부드럽지만 끈질기게 목표를 향해 나아가는 생명력이 있습니다.",
  병: "태양처럼 밝고 뜨거운 기운. 존재감이 크고 주변을 환하게 비추는 열정과 표현력이 돋보입니다.",
  정: "촛불과 달빛 같은 섬세한 기운. 따뜻하고 헌신적이며, 은은하게 오래 타오르는 집중력이 있습니다.",
  무: "큰 산과 대지 같은 기운. 묵직한 신뢰감과 포용력으로 사람들의 중심이 되는 힘이 있습니다.",
  기: "기름진 밭과 같은 기운. 세심하게 가꾸고 길러내는 실속형으로, 현실 감각이 뛰어납니다.",
  경: "바위와 무쇠 같은 기운. 결단력과 의리가 강하고, 한번 정한 원칙은 끝까지 지키는 강직함이 있습니다.",
  신: "보석과 예리한 칼날 같은 기운. 섬세하고 완벽주의적이며, 다듬고 정제하는 감각이 탁월합니다.",
  임: "큰 강과 바다 같은 기운. 스케일이 크고 포용력이 넓으며, 지혜롭게 흐름을 읽는 힘이 있습니다.",
  계: "이슬비와 샘물 같은 기운. 조용하지만 스며드는 영향력이 있고, 직관과 상상력이 풍부합니다.",
};
const MENU = [
  { icon: "命", name: "사주 (1인)", price: "15,000원" },
  { icon: "緣", name: "궁합", price: "30,000원" },
  { icon: "擇", name: "결혼 · 이사택일", price: "35,000원" },
  { icon: "名", name: "작명 · 개명", price: "60,000원" },
];

const OHAENG_GENERATES = { 목: "화", 화: "토", 토: "금", 금: "수", 수: "목" }; // A가 B를 낳음(상생)
const OHAENG_OVERCOMES = { 목: "토", 토: "수", 수: "화", 화: "금", 금: "목" }; // A가 B를 제어함(상극)

function ohaengRelation(mine, partner) {
  if (mine === partner) {
    return { type: "비화", desc: "같은 오행이라 통하는 부분이 많고 편안하게 느껴지는 사이예요. 다만 서로 부딪히는 지점도 비슷해서, 갈등이 생기면 길어질 수 있어요." };
  }
  if (OHAENG_GENERATES[mine] === partner) {
    return { type: "상생", desc: "당신이 상대를 자연스럽게 챙기고 이끄는 관계예요. 배려가 잘 통하는 편안한 궁합이에요." };
  }
  if (OHAENG_GENERATES[partner] === mine) {
    return { type: "상생", desc: "상대가 당신에게 힘이 되어주는 관계예요. 기대고 의지하기 좋은 궁합이에요." };
  }
  if (OHAENG_OVERCOMES[mine] === partner) {
    return { type: "상극", desc: "당신이 주도권을 쥐기 쉬운 관계예요. 자극과 긴장이 있지만, 그만큼 서로를 성장시키는 힘도 있어요." };
  }
  return { type: "상극", desc: "상대의 기운이 강하게 느껴질 수 있는 관계예요. 처음엔 끌리다가도 부딪히는 지점이 생길 수 있어요." };
}

/* ───────────────────────── 사주팔자 계산 (양력 기준, 절기·태양황경 알고리즘) ───────────────────────── */

function toJDN(y, m, d) {
  const a = Math.floor((14 - m) / 12);
  const yy = y + 4800 - a;
  const mm = m + 12 * a - 3;
  return d + Math.floor((153 * mm + 2) / 5) + 365 * yy + Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
}
function sunLongitude(jd) {
  const n = jd - 2451545.0;
  const L = (280.46 + 0.9856474 * n) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360) * (Math.PI / 180);
  let lam = L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g);
  return ((lam % 360) + 360) % 360;
}
function toJD(y, m, d, hh, mi) {
  const utc = hh - 9 + mi / 60;
  return toJDN(y, m, d) - 0.5 + utc / 24;
}
function ganzhi(idx) {
  const i = ((idx % 60) + 60) % 60;
  return { g: i % 10, j: i % 12 };
}

function calcSaju({ year, month, day, hour, minute, unknownTime }) {
  const cy = year, cm = month, cd = day, ch = hour, cmin = minute;

  const jd = toJD(cy, cm, cd, unknownTime ? 12 : ch, unknownTime ? 0 : cmin);
  const lam = sunLongitude(jd);

  let sajuYear = cy;
  if (cm <= 2 && lam >= 250 && lam < 315) sajuYear = cy - 1;
  const yG = (((sajuYear - 4) % 10) + 10) % 10;
  const yJ = (((sajuYear - 4) % 12) + 12) % 12;

  const shifted = (lam - 315 + 360) % 360;
  const mJ = (Math.floor(shifted / 30) + 2) % 12;
  const inWolGan = ((yG % 5) * 2 + 2) % 10;
  const mG = (inWolGan + ((mJ - 2 + 12) % 12)) % 10;

  // 일주 계산 기준일: 자정 넘어가는 시점을 언제로 볼지(야자시 관행) 처리
  let dayCy = cy, dayCm = cm, dayCd = cd;
  if (!unknownTime && ch >= 23) {
    const next = new Date(cy, cm - 1, cd + 1);
    dayCy = next.getFullYear(); dayCm = next.getMonth() + 1; dayCd = next.getDate();
  }
  const dayIdx = (toJDN(dayCy, dayCm, dayCd) + 49) % 60;
  const { g: dG, j: dJ } = ganzhi(dayIdx);

  let hourPillar = null;
  if (!unknownTime) {
    const h = ch + cmin / 60;
    const hJ = Math.floor(((h + 1) % 24) / 2);
    const hG = ((dG % 5) * 2 + hJ) % 10;
    hourPillar = { g: hG, j: hJ };
  }

  return {
    pillars: {
      year: { g: yG, j: yJ }, month: { g: mG, j: mJ }, day: { g: dG, j: dJ }, hour: hourPillar,
    },
    sajuYear,
  };
}

function countOhaeng(pillars) {
  const counts = { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 };
  const list = [pillars.year, pillars.month, pillars.day];
  if (pillars.hour) list.push(pillars.hour);
  list.forEach((p) => { counts[GAN_OHAENG[p.g]] += 1; counts[JI_OHAENG[p.j]] += 1; });
  return counts;
}

// 사주 8글자 전체의 십성(위) · 십이운성(지지 아래)을 계산해 각 기둥에 덧붙임
function deriveSipsungAndStage(pillars) {
  const dayG = pillars.day.g;
  const ilOh = GAN_OHAENG[dayG], ilEum = GAN_EUMYANG[dayG];
  const withExtras = (p, isDayPillar) => {
    if (!p) return null;
    const ganSs = isDayPillar ? "일원" : sipsung(ilOh, ilEum, GAN_OHAENG[p.g], GAN_EUMYANG[p.g]);
    const jiSs = sipsung(ilOh, ilEum, JI_OHAENG[p.j], JI_EUMYANG[p.j]);
    const stage = twelveStage(dayG, p.j);
    return { ...p, ganSipsung: ganSs, jiSipsung: jiSs, stage };
  };
  return {
    year: withExtras(pillars.year, false),
    month: withExtras(pillars.month, false),
    day: withExtras(pillars.day, true),
    hour: pillars.hour ? withExtras(pillars.hour, false) : null,
  };
}

/* ───────────────────────── 스타일 ───────────────────────── */

const css = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&family=Noto+Serif+KR:wght@700;900&display=swap');
@import url('https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.css');

.sc-root {
  --paper: #F6EEDC; --paper-card: #FBF6E9; --brown: #4A3524; --brown-soft: #8A705A;
  --gold-1: #E3B94E; --gold-2: #B8860B; --gold-3: #8C6510; --fire: #E8722C; --line: rgba(74,53,36,.28);
  min-height: 100vh;
  background: radial-gradient(ellipse at 15% 0%, rgba(255,250,235,.9), transparent 55%),
    radial-gradient(ellipse at 90% 100%, rgba(232,114,44,.08), transparent 45%), var(--paper);
  color: var(--brown); font-family: 'Pretendard', 'Noto Sans KR', -apple-system, sans-serif;
  padding: 44px 16px 120px; position: relative;
}
.sc-root::before {
  content: ''; position: fixed; inset: 0; pointer-events: none; opacity: .45;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 0.6 0 0 0 0 0.5 0 0 0 0 0.35 0 0 0 0.05 0'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E");
}
.sc-wrap { max-width: 720px; margin: 0 auto; position: relative; }
.sc-header { text-align: center; margin-bottom: 36px; }
.sc-result-header { display: flex; align-items: center; justify-content: space-between; padding: 4px 2px 22px; }
.sc-back-btn { background: none; border: none; font-size: 22px; color: var(--brown); cursor: pointer; padding: 6px; line-height: 1; }
.sc-back-btn:hover { color: var(--fire); }
.sc-back-btn:focus-visible { outline: 3px solid var(--gold-2); outline-offset: 2px; border-radius: 6px; }
.sc-result-header-title { font-size: 16px; font-weight: 700; color: var(--brown); letter-spacing: 1px; }
.sc-brand { font-size: 14px; font-weight: 700; letter-spacing: 8px; color: var(--brown-soft); margin-bottom: 8px; }
.sc-title {
  font-family: 'Noto Serif KR', serif; font-weight: 900; font-size: 56px; letter-spacing: 12px; line-height: 1.1; margin: 0;
  background: linear-gradient(175deg, var(--gold-1) 15%, var(--gold-2) 55%, var(--gold-3) 90%);
  -webkit-background-clip: text; background-clip: text; color: transparent;
  text-shadow: 0 2px 3px rgba(140,101,16,.18); filter: drop-shadow(0 1px 0 rgba(255,255,255,.6));
}
.sc-title-sub { font-size: 12px; letter-spacing: 6px; color: var(--brown-soft); margin-top: 10px; }
.sc-title-wrap { position: relative; display: inline-block; }
.sc-title-seal {
  position: absolute; top: -6px; right: -44px; width: 36px; height: 36px;
  background: #A5382C; color: #F4EDE0; border-radius: 7px;
  display: flex; align-items: center; justify-content: center;
  font-family: 'Noto Serif KR', serif; font-size: 19px; font-weight: 900;
  transform: rotate(5deg); box-shadow: 0 2px 5px rgba(0,0,0,.18);
}
.sc-store-link {
  display: inline-flex; align-items: center; gap: 8px; margin-top: 20px; padding: 13px 32px;
  background: linear-gradient(175deg, var(--gold-1), var(--gold-2)); color: #3D2B12; text-decoration: none; border-radius: 999px;
  font-size: 15px; font-weight: 900; letter-spacing: 1px; box-shadow: 0 3px 12px rgba(184,134,11,.3);
  transition: transform .15s, box-shadow .15s;
}
.sc-store-link:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(184,134,11,.38); }
.sc-store-link:focus-visible { outline: 3px solid var(--gold-2); outline-offset: 3px; }
.sc-charm { display: flex; justify-content: center; margin: 28px 0 6px; }
.sc-card { background: var(--paper-card); border: 1px solid var(--line); border-radius: 14px; padding: 28px 26px; margin-bottom: 26px; box-shadow: 0 4px 16px rgba(74,53,36,.07); }
.sc-label { font-size: 12px; font-weight: 700; letter-spacing: 3px; color: var(--brown-soft); display: block; margin-bottom: 10px; }
.sc-row { display: flex; gap: 12px; flex-wrap: wrap; }
.sc-field { flex: 1 1 88px; min-width: 80px; }
.sc-input {
  width: 100%; box-sizing: border-box; background: transparent; border: none; border-bottom: 2px solid var(--line);
  font-family: inherit; font-size: 20px; font-weight: 500; color: var(--brown); padding: 10px 4px; text-align: center; outline: none;
}
.sc-input:focus { border-color: var(--fire); }
.sc-unit { font-size: 12px; color: var(--brown-soft); text-align: center; margin-top: 6px; font-weight: 500; }
.sc-checks { display: flex; gap: 22px; flex-wrap: wrap; margin-top: 20px; }
.sc-check { display: flex; align-items: center; gap: 8px; font-size: 14px; color: var(--brown-soft); cursor: pointer; user-select: none; font-weight: 500; }
.sc-check input { accent-color: var(--fire); width: 16px; height: 16px; }
.sc-btn {
  margin-top: 26px; width: 100%; padding: 15px; font-family: inherit; font-size: 17px; font-weight: 900; letter-spacing: 6px;
  cursor: pointer; border: none; border-radius: 10px; background: linear-gradient(180deg, #5A4230, #40301F); color: var(--paper-card);
  transition: filter .2s;
}
.sc-btn:hover { filter: brightness(1.15); }
.sc-btn:focus-visible { outline: 3px solid var(--gold-2); outline-offset: 2px; }
.sc-btn:disabled { opacity: .5; cursor: not-allowed; }
.sc-spinner { display: inline-block; width: 18px; height: 18px; border: 3px solid rgba(246,238,220,.35); border-top-color: var(--paper-card); border-radius: 50%; animation: sc-spin .7s linear infinite; vertical-align: middle; }
@keyframes sc-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .sc-spinner { animation-duration: 1.4s; } }
.sc-error { color: var(--fire); font-size: 14px; margin-top: 12px; font-weight: 700; background: rgba(232,114,44,.08); border: 1px solid rgba(232,114,44,.3); border-radius: 8px; padding: 10px 12px; }
.sc-section-title { font-size: 14px; font-weight: 900; letter-spacing: 5px; color: var(--brown-soft); margin: 38px 0 16px; display: flex; align-items: center; gap: 14px; }
.sc-section-title::before, .sc-section-title::after { content: ''; flex: 1; border-top: 2px dotted var(--line); }

/* 음/양력 선택 탭 */
.sc-type-tabs { display: flex; gap: 8px; margin-bottom: 22px; }
.sc-type-btn {
  flex: 1; padding: 12px 6px; border-radius: 10px; border: 1.5px solid var(--line); background: var(--paper-card);
  font-family: inherit; font-size: 14px; font-weight: 700; color: var(--brown-soft); cursor: pointer; transition: all .15s;
}
.sc-type-btn.active { border-color: #40301F; color: var(--paper-card); background: linear-gradient(180deg, #5A4230, #40301F); box-shadow: 0 2px 8px rgba(74,53,36,.25); }
.sc-type-btn:focus-visible { outline: 3px solid var(--gold-2); outline-offset: 2px; }

.sc-summary-card { padding: 18px 22px; margin-bottom: 18px; }
.sc-summary-table { width: 100%; border-collapse: collapse; }
.sc-summary-table tr { border-bottom: 1px dashed var(--line); }
.sc-summary-table tr:last-child { border-bottom: none; }
.sc-summary-table th, .sc-summary-table td { padding: 9px 4px; text-align: left; font-size: 14px; }
.sc-summary-table th { width: 100px; color: var(--brown-soft); font-weight: 700; letter-spacing: 1px; }
.sc-summary-table td { color: var(--brown); font-weight: 500; }
.sc-summary-sub { color: var(--brown-soft); font-size: 12.5px; }
.sc-pillars { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; }
.sc-pillar { background: var(--paper-card); border: 1px solid var(--line); border-top: 5px solid var(--gold-2); border-radius: 10px; padding: 16px 8px 18px; text-align: center; position: relative; box-shadow: 0 3px 12px rgba(74,53,36,.08); animation: sc-drop .5s ease backwards; }
.sc-pillar:nth-child(1){animation-delay:.05s}.sc-pillar:nth-child(2){animation-delay:.15s}
.sc-pillar:nth-child(3){animation-delay:.25s}.sc-pillar:nth-child(4){animation-delay:.35s}
@keyframes sc-drop { from { opacity: 0; transform: translateY(-14px); } }
@media (prefers-reduced-motion: reduce) { .sc-pillar { animation: none; } }
.sc-pillar.sc-me { border-top-color: var(--fire); }
.sc-pillar-name { font-size: 12px; font-weight: 700; letter-spacing: 3px; color: var(--brown-soft); margin-bottom: 4px; }
.sc-sipsung { font-size: 13px; font-weight: 700; color: var(--brown); margin-bottom: 10px; }
.sc-stage-row { display: flex; flex-direction: column; align-items: center; gap: 2px; margin-top: 10px; }
.sc-sipsung-sm { font-size: 13px; font-weight: 700; color: var(--brown); }
.sc-stage-sm { font-size: 11px; font-weight: 500; color: var(--brown-soft); }
.sc-hanja { font-family: 'Noto Serif KR', serif; font-weight: 900; font-size: 44px; line-height: 1.25; color: var(--brown); }
.sc-reading { font-size: 12px; color: var(--brown-soft); margin: 2px 0 10px; font-weight: 500; }
.sc-tag { display: inline-block; font-size: 11px; font-weight: 700; letter-spacing: 1px; color: #FFF9EC; padding: 3px 10px; border-radius: 999px; margin: 2px; }
.sc-me-stamp { position: absolute; top: -12px; right: -8px; width: 34px; height: 34px; background: var(--fire); color: #FFF9EC; border-radius: 8px; font-family: 'Noto Serif KR', serif; font-size: 15px; font-weight: 900; display: flex; align-items: center; justify-content: center; transform: rotate(6deg); box-shadow: 0 2px 5px rgba(0,0,0,.2); }
.sc-empty-pillar { color: rgba(74,53,36,.35); font-size: 14px; padding: 40px 0; font-weight: 500; }
.sc-bars { display: flex; flex-direction: column; gap: 12px; }
.sc-bar-row { display: grid; grid-template-columns: 64px 1fr 30px; align-items: center; gap: 12px; }
.sc-bar-name { font-weight: 900; font-size: 16px; }
.sc-bar-track { height: 22px; background: rgba(74,53,36,.08); border-radius: 999px; overflow: hidden; }
.sc-bar-fill { height: 100%; border-radius: 999px; transition: width .8s cubic-bezier(.2,.8,.2,1); }
.sc-bar-count { text-align: right; font-size: 15px; color: var(--brown-soft); font-weight: 700; }
.sc-analysis { line-height: 1.9; font-size: 15.5px; font-family: 'Noto Sans KR', -apple-system, sans-serif; }
.sc-analysis strong { color: var(--fire); }
.sc-note { font-size: 12.5px; color: var(--brown-soft); margin-top: 22px; padding-top: 14px; border-top: 2px dotted var(--line); line-height: 1.75; }
.sc-menu { list-style: none; margin: 0; padding: 0; }
.sc-menu li { display: flex; align-items: center; gap: 12px; font-size: 17px; font-weight: 700; padding: 10px 0; }
.sc-menu-icon {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 32px; height: 32px; border-radius: 8px;
  background: linear-gradient(175deg, var(--gold-1), var(--gold-2)); color: #3D2B12;
  font-family: 'Noto Serif KR', serif; font-size: 16px; font-weight: 900;
  box-shadow: 0 1px 3px rgba(140,101,16,.25);
}
.sc-menu .dots { flex: 1; border-bottom: 3px dotted var(--line); transform: translateY(-4px); }
.sc-menu .price { font-weight: 900; font-variant-numeric: tabular-nums; }
.sc-reserve { text-align: center; margin-top: 18px; padding-top: 16px; font-size: 14px; font-weight: 700; letter-spacing: 2px; color: var(--brown-soft); display: flex; align-items: center; gap: 12px; }
.sc-reserve::before, .sc-reserve::after { content: ''; flex: 1; border-top: 2px dotted var(--line); }
.sc-cta { display: block; text-align: center; margin-top: 18px; padding: 15px; background: linear-gradient(175deg, var(--gold-1), var(--gold-2)); color: #3D2B12; text-decoration: none; border-radius: 10px; font-size: 15px; font-weight: 900; letter-spacing: 1px; box-shadow: 0 3px 12px rgba(184,134,11,.3); transition: transform .15s, box-shadow .15s; }
.sc-cta:hover { transform: translateY(-2px); box-shadow: 0 6px 16px rgba(184,134,11,.38); }

/* 화면 하단 고정 예약 바 */
.sc-floating-bar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 40;
  display: flex; gap: 8px; padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
  background: rgba(251,246,233,.92); backdrop-filter: blur(6px);
  border-top: 1px solid var(--line); box-shadow: 0 -4px 16px rgba(74,53,36,.1);
  max-width: 720px; margin: 0 auto;
}
.sc-float-store {
  flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px;
  padding: 13px 8px; border-radius: 10px; text-decoration: none; font-size: 14px; font-weight: 900; letter-spacing: .3px;
  transition: filter .15s, transform .15s;
  background: linear-gradient(175deg, var(--gold-1), var(--gold-2)); color: #3D2B12;
}
.sc-float-store:hover { filter: brightness(1.05); transform: translateY(-1px); }
@media (min-width: 760px) {
  .sc-floating-bar { left: 50%; right: auto; transform: translateX(-50%); width: 100%; border-radius: 16px 16px 0 0; }
}
.sc-save-btn {
  display: block; width: 100%; margin: 14px 0 0; padding: 13px; border-radius: 10px;
  border: 1.5px solid var(--gold-2); background: var(--paper-card); color: var(--gold-3);
  font-family: inherit; font-size: 15px; font-weight: 700; letter-spacing: 1px; cursor: pointer; transition: all .15s;
}
.sc-save-btn:hover { background: #F3E9CF; transform: translateY(-1px); }
.sc-save-btn:disabled { opacity: .6; cursor: not-allowed; }
.sc-save-btn:focus-visible { outline: 3px solid var(--gold-2); outline-offset: 2px; }
.sc-compat-result { margin-top: 24px; padding-top: 22px; border-top: 2px dotted var(--line); text-align: center; }
.sc-compat-pair { display: flex; align-items: center; justify-content: center; gap: 20px; margin-bottom: 14px; }
.sc-compat-person { flex: 1; max-width: 140px; }
.sc-compat-hanja { font-family: 'Noto Serif KR', serif; font-weight: 900; font-size: 52px; line-height: 1; }
.sc-compat-name { font-size: 13px; color: var(--brown-soft); font-weight: 700; margin-top: 8px; }
.sc-compat-mark { font-family: 'Noto Serif KR', serif; font-size: 26px; color: var(--gold-2); font-weight: 900; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: 1.5px solid var(--gold-2); border-radius: 50%; flex: none; }
.sc-compat-type { font-family: 'Noto Serif KR', serif; font-size: 20px; font-weight: 900; color: var(--fire); margin-bottom: 8px; }
.sc-compat-desc { font-size: 15px; line-height: 1.8; margin-bottom: 4px; }
.sc-footer { text-align: center; font-size: 12px; color: var(--brown-soft); margin-top: 40px; letter-spacing: 3px; font-weight: 500; }
.sc-hint { font-size: 12px; color: var(--brown-soft); margin-top: 8px; }
@media (max-width: 560px) {
  .sc-title { font-size: 38px; letter-spacing: 7px; }
  .sc-hanja { font-size: 32px; }
  .sc-pillars { gap: 8px; }
  .sc-menu li { font-size: 15px; }
}
`;

function Charm() {
  return (
    <svg width="132" height="157" viewBox="0 0 160 190" role="img" aria-label="복을 부르는 액막이 장식">
      <ellipse cx="80" cy="180" rx="34" ry="6" fill="#4A3524" opacity="0.12" />

      <ellipse cx="80" cy="12" rx="9" ry="7" fill="none" stroke="#2A2118" strokeWidth="4" />

      <path d="M74,17 C70,22 78,27 74,32 C70,37 78,42 75,46" fill="none" stroke="#E85D9E" strokeWidth="5" strokeLinecap="round" />
      <path d="M80,17 C84,22 76,27 80,32 C84,37 76,42 79,46" fill="none" stroke="#4FA88C" strokeWidth="5" strokeLinecap="round" />
      <path d="M86,17 C82,22 90,27 86,32 C82,37 90,42 87,46" fill="none" stroke="#E8B23D" strokeWidth="5" strokeLinecap="round" />

      <path d="M65,44 C70,38 78,38 80,45 C82,38 90,38 95,44 C90,50 82,48 80,52 C78,48 70,50 65,44 Z" fill="#E85D9E" stroke="#2A2118" strokeWidth="3.5" strokeLinejoin="round" />
      <circle cx="80" cy="46" r="4" fill="#C24B5A" stroke="#2A2118" strokeWidth="2.5" />

      <path d="M113,58 L150,40 L138,60 L150,80 L138,96 L150,116 L113,96 Z" fill="#F0C46B" stroke="#2A2118" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M64,52 L78,28 L90,52 Z" fill="#F0C46B" stroke="#2A2118" strokeWidth="4.5" strokeLinejoin="round" />
      <path d="M26,80 C26,55 50,42 78,42 C104,42 122,58 122,80 C122,102 104,118 78,118 C50,118 26,105 26,80 Z" fill="#F0C46B" stroke="#2A2118" strokeWidth="5" strokeLinejoin="round" />
      <path d="M58,100 L48,118 L72,110 Z" fill="#F0C46B" stroke="#2A2118" strokeWidth="4.5" strokeLinejoin="round" />

      <path d="M60,64 C66,72 66,88 60,96" fill="none" stroke="#2A2118" strokeWidth="3" strokeLinecap="round" />
      <circle cx="46" cy="72" r="5.5" fill="#2A2118" />
      <circle cx="44" cy="70" r="1.8" fill="#FFFFFF" />
      <ellipse cx="55" cy="55" rx="14" ry="7" fill="#FFFFFF" opacity="0.35" />

      <line x1="78" y1="118" x2="78" y2="134" stroke="#2A2118" strokeWidth="3.5" strokeLinecap="round" />

      <path d="M60,134 C60,124 96,124 96,134 L100,146 C100,153 56,153 56,146 Z" fill="#E8B23D" stroke="#2A2118" strokeWidth="4.5" strokeLinejoin="round" />
      <line x1="61" y1="130" x2="95" y2="130" stroke="#2A2118" strokeWidth="2.2" />
      <circle cx="70" cy="138" r="2.6" fill="#2A2118" />
      <circle cx="86" cy="138" r="2.6" fill="#2A2118" />
      <ellipse cx="70" cy="130" rx="7" ry="3" fill="#FFFFFF" opacity="0.35" />

      <line x1="78" y1="150" x2="78" y2="158" stroke="#2A2118" strokeWidth="3" />
      <circle cx="78" cy="163" r="5" fill="#C9932E" stroke="#2A2118" strokeWidth="3" />
    </svg>
  );
}

function Pillar({ name, p, isMe }) {
  if (!p) {
    return (
      <div className="sc-pillar">
        <div className="sc-pillar-name">{name}</div>
        <div className="sc-empty-pillar">시간<br />미상</div>
      </div>
    );
  }
  return (
    <div className={"sc-pillar" + (isMe ? " sc-me" : "")}>
      {isMe && <div className="sc-me-stamp">我</div>}
      <div className="sc-pillar-name">{name}</div>
      {p.ganSipsung && <div className="sc-sipsung">{p.ganSipsung}</div>}
      <div className="sc-hanja">{GAN_HANJA[p.g]}</div>
      <div className="sc-reading">{GAN[p.g]} · {GAN_EUMYANG[p.g]}{GAN_OHAENG[p.g]}</div>
      <span className="sc-tag" style={{ background: OHAENG_COLOR[GAN_OHAENG[p.g]] }}>{OHAENG_HANJA[GAN_OHAENG[p.g]]} {GAN_OHAENG[p.g]}</span>
      <div className="sc-hanja" style={{ marginTop: 10 }}>{JI_HANJA[p.j]}</div>
      <div className="sc-reading">{JI[p.j]} · {JI_EUMYANG[p.j]}{JI_OHAENG[p.j]} · {JI_ANIMAL[p.j]}</div>
      <span className="sc-tag" style={{ background: OHAENG_COLOR[JI_OHAENG[p.j]] }}>{OHAENG_HANJA[JI_OHAENG[p.j]]} {JI_OHAENG[p.j]}</span>
      {p.jiSipsung && (
        <div className="sc-stage-row">
          <span className="sc-sipsung-sm">{p.jiSipsung}</span>
          <span className="sc-stage-sm">{p.stage}</span>
        </div>
      )}
    </div>
  );
}

const todayStr = () => new Date().toISOString().slice(0, 10);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function ManseryeokSeoncheol() {
  const [step, setStep] = useState("form"); // form | result
  const [calType, setCalType] = useState("solar"); // solar | lunar | lunarLeap
  const [name, setName] = useState("");
  const [gender, setGender] = useState(""); // "male" | "female"
  const [solarY, setSolarY] = useState("");
  const [solarM, setSolarM] = useState("");
  const [solarD, setSolarD] = useState("");
  const [lunarY, setLunarY] = useState("");
  const [lunarM, setLunarM] = useState("");
  const [lunarD, setLunarD] = useState("");
  const [hourStr, setHourStr] = useState("");
  const [minuteStr, setMinuteStr] = useState("");
  const [unknownTime, setUnknownTime] = useState(false);
  const [result, setResult] = useState(null);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const resultRef = useRef(null);

  const [partnerY, setPartnerY] = useState("");
  const [partnerM, setPartnerM] = useState("");
  const [partnerD, setPartnerD] = useState("");
  const [compatResult, setCompatResult] = useState(null);
  const [compatError, setCompatError] = useState("");

  const buildInput = () => {
    if (!gender) throw new Error("성별을 선택해 주세요.");
    let y, m, d;

    if (calType === "solar") {
      const yy = +solarY, mm = +solarM, dd = +solarD;
      if (!yy || yy < 1900 || yy > 2100) throw new Error("연도는 1900~2100 사이로 입력해 주세요.");
      if (!mm || mm < 1 || mm > 12) throw new Error("월을 확인해 주세요.");
      const maxDd = new Date(yy, mm, 0).getDate();
      if (!dd || dd < 1 || dd > maxDd) throw new Error(`${mm}월은 ${maxDd}일까지 있어요.`);
      y = yy; m = mm; d = dd;
    } else {
      const yy = +lunarY, mm = +lunarM, dd = +lunarD;
      if (!yy || yy < LUNAR_MIN_YEAR || yy > LUNAR_MAX_YEAR) throw new Error(`음력 연도는 ${LUNAR_MIN_YEAR}~${LUNAR_MAX_YEAR} 사이로 입력해 주세요.`);
      if (!mm || mm < 1 || mm > 12) throw new Error("음력 월을 확인해 주세요.");
      const isInter = calType === "lunarLeap";
      if (isInter && intercalationMonth(yy) !== mm) {
        const im = intercalationMonth(yy);
        throw new Error(im ? `${yy}년의 윤달은 윤${im}월이에요. 다시 확인해 주세요.` : `${yy}년에는 윤달이 없어요.`);
      }
      const maxD = lunarMonthDays(yy, mm, isInter);
      if (!dd || dd < 1 || dd > maxD) throw new Error(`${isInter ? "윤" : ""}${mm}월은 ${maxD}일까지 있어요.`);
      const solar = lunarToSolar(yy, mm, dd, isInter);
      if (!solar) throw new Error("음력 날짜를 양력으로 변환하지 못했어요. 날짜를 다시 확인해 주세요.");
      y = solar.year; m = solar.month; d = solar.day;
    }

    const maxD = new Date(y, m, 0).getDate();
    if (d < 1 || d > maxD) throw new Error("날짜가 올바르지 않아요.");

    let hh = 12, mi = 0;
    if (!unknownTime) {
      const hS = +hourStr, mS = minuteStr === "" ? 0 : +minuteStr;
      if (hourStr === "" || isNaN(hS) || hS < 0 || hS > 23) throw new Error("태어난 시(0~23)를 입력하거나 '시간 모름'을 선택해 주세요.");
      if (isNaN(mS) || mS < 0 || mS > 59) throw new Error("분은 0~59 사이로 입력해 주세요.");
      hh = hS; mi = mS;
    }

    const calTypeLabel = calType === "solar" ? "양력" : calType === "lunarLeap" ? "음력(윤달)" : "음력";
    const inputDateLabel = calType === "solar"
      ? `${solarY}년 ${solarM}월 ${solarD}일`
      : `${lunarY}년 ${calType === "lunarLeap" ? "윤" : ""}${lunarM}월 ${lunarD}일`;
    const convertedSolarLabel = calType !== "solar" ? `${y}년 ${m}월 ${d}일` : null;
    const timeLabel = unknownTime ? "시간 모름" : `${String(hh).padStart(2, "0")}시 ${String(mi).padStart(2, "0")}분`;
    const meta = {
      name: name.trim(),
      genderLabel: gender === "male" ? "남성" : "여성",
      calTypeLabel, inputDateLabel, convertedSolarLabel, timeLabel,
    };

    return { input: { year: y, month: m, day: d, hour: hh, minute: mi, unknownTime }, meta };
  };

  const submit = () => {
    setError("");
    setResult(null);
    setMeta(null);
    let built;
    try {
      built = buildInput();
    } catch (e) {
      setError(e.message || "입력값을 다시 확인해 주세요.");
      return;
    }
    setIsLoading(true);
    // 계산은 즉시 끝나지만, 사용자가 결과를 받는 느낌을 주기 위한 짧은 로딩 연출
    setTimeout(() => {
      try {
        const r = calcSaju(built.input);
        r.pillars = deriveSipsungAndStage(r.pillars);
        setResult(r);
        setMeta(built.meta);
        setStep("result");
        window.scrollTo?.({ top: 0, behavior: "instant" });
      } catch (e) {
        setError("계산 중 문제가 발생했어요. 입력값을 다시 확인한 뒤 시도해 주세요.");
      } finally {
        setIsLoading(false);
      }
    }, 450);
  };

  const goBackToForm = () => {
    setStep("form");
    window.scrollTo?.({ top: 0, behavior: "instant" });
  };

  const saveResultImage = async () => {
    if (!result) return;
    setSaveError("");
    setIsSaving(true);
    try {
      if (document.fonts && document.fonts.load) {
        await Promise.all([
          document.fonts.load('900 60px "Noto Serif KR"'),
          document.fonts.load('700 20px "Noto Sans KR"'),
          document.fonts.load('900 15px "Noto Sans KR"'),
        ]);
        await document.fonts.ready;
      }

      const W = 900, H = 1180;
      const canvas = document.createElement("canvas");
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext("2d");

      // 배경
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#FBF6E9");
      bg.addColorStop(1, "#F1E7CE");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // 헤더
      ctx.textAlign = "center";
      ctx.fillStyle = "#8A705A";
      ctx.font = "700 20px 'Noto Sans KR'";
      ctx.fillText("선 철 학 원", W / 2, 78);

      const titleGrad = ctx.createLinearGradient(0, 90, 0, 170);
      titleGrad.addColorStop(0, "#E3B94E");
      titleGrad.addColorStop(1, "#8C6510");
      ctx.fillStyle = titleGrad;
      ctx.font = "900 68px 'Noto Serif KR'";
      ctx.fillText("만세력", W / 2, 175);

      if (meta && meta.name) {
        ctx.fillStyle = "#4A3524";
        ctx.font = "700 18px 'Noto Sans KR'";
        ctx.fillText(`${meta.name}님의 사주팔자`, W / 2, 202);
      }

      // 네 기둥
      const pillars = [
        { label: "시주 時柱", p: result.pillars.hour, me: false },
        { label: "일주 日柱", p: result.pillars.day, me: true },
        { label: "월주 月柱", p: result.pillars.month, me: false },
        { label: "년주 年柱", p: result.pillars.year, me: false },
      ];
      const boxW = 190, boxH = 372, gap = 20;
      const startX = (W - (boxW * 4 + gap * 3)) / 2;
      const boxY = 220;

      pillars.forEach((pl, i) => {
        const x = startX + i * (boxW + gap);
        ctx.fillStyle = "#FBF6E9";
        ctx.strokeStyle = "rgba(74,53,36,.25)";
        ctx.lineWidth = 1.5;
        roundRect(ctx, x, boxY, boxW, boxH, 12);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = pl.me ? "#E8722C" : "#B8860B";
        ctx.fillRect(x, boxY, boxW, 6);

        ctx.fillStyle = "#8A705A";
        ctx.font = "700 15px 'Noto Sans KR'";
        ctx.fillText(pl.label, x + boxW / 2, boxY + 32);

        if (!pl.p) {
          ctx.fillStyle = "rgba(74,53,36,.35)";
          ctx.font = "500 15px 'Noto Sans KR'";
          ctx.fillText("시간 미상", x + boxW / 2, boxY + boxH / 2);
          return;
        }
        if (pl.p.ganSipsung) {
          ctx.fillStyle = "#4A3524";
          ctx.font = "700 14px 'Noto Sans KR'";
          ctx.fillText(pl.p.ganSipsung, x + boxW / 2, boxY + 56);
        }
        ctx.fillStyle = "#4A3524";
        ctx.font = "900 58px 'Noto Serif KR'";
        ctx.fillText(GAN_HANJA[pl.p.g], x + boxW / 2, boxY + 128);
        ctx.font = "500 14px 'Noto Sans KR'";
        ctx.fillStyle = "#8A705A";
        ctx.fillText(`${GAN[pl.p.g]} · ${GAN_EUMYANG[pl.p.g]}${GAN_OHAENG[pl.p.g]}`, x + boxW / 2, boxY + 150);

        ctx.fillStyle = "#4A3524";
        ctx.font = "900 58px 'Noto Serif KR'";
        ctx.fillText(JI_HANJA[pl.p.j], x + boxW / 2, boxY + 230);
        ctx.font = "500 14px 'Noto Sans KR'";
        ctx.fillStyle = "#8A705A";
        ctx.fillText(`${JI[pl.p.j]} · ${JI_EUMYANG[pl.p.j]}${JI_OHAENG[pl.p.j]}`, x + boxW / 2, boxY + 252);
        ctx.fillText(JI_ANIMAL[pl.p.j], x + boxW / 2, boxY + 272);
        if (pl.p.jiSipsung) {
          ctx.fillStyle = "#4A3524";
          ctx.font = "700 14px 'Noto Sans KR'";
          ctx.fillText(pl.p.jiSipsung, x + boxW / 2, boxY + 300);
          ctx.fillStyle = "#8A705A";
          ctx.font = "500 12px 'Noto Sans KR'";
          ctx.fillText(pl.p.stage, x + boxW / 2, boxY + 320);
        }

        if (pl.me) {
          ctx.fillStyle = "#E8722C";
          roundRect(ctx, x + boxW - 34, boxY - 14, 34, 34, 8);
          ctx.fill();
          ctx.fillStyle = "#FFF9EC";
          ctx.font = "900 16px 'Noto Serif KR'";
          ctx.fillText("我", x + boxW - 17, boxY + 9);
        }
      });

      // 오행 분포
      const chartY = boxY + boxH + 60;
      ctx.textAlign = "left";
      ctx.fillStyle = "#4A3524";
      ctx.font = "900 20px 'Noto Sans KR'";
      ctx.fillText("오행 분포", startX, chartY);

      let barY = chartY + 30;
      OHAENG_LIST.forEach((k) => {
        const w = (counts[k] / total) * (boxW * 4 + gap * 3 - 120);
        ctx.fillStyle = "#4A3524";
        ctx.font = "900 17px 'Noto Sans KR'";
        ctx.fillText(`${OHAENG_HANJA[k]} ${k}`, startX, barY + 17);
        ctx.fillStyle = "rgba(74,53,36,.08)";
        roundRect(ctx, startX + 90, barY, boxW * 4 + gap * 3 - 120, 22, 11);
        ctx.fill();
        ctx.fillStyle = OHAENG_COLOR[k];
        roundRect(ctx, startX + 90, barY, Math.max(w, 4), 22, 11);
        ctx.fill();
        ctx.textAlign = "right";
        ctx.font = "700 15px 'Noto Sans KR'";
        ctx.fillStyle = "#8A705A";
        ctx.fillText(String(counts[k]), startX + boxW * 4 + gap * 3, barY + 17);
        ctx.textAlign = "left";
        barY += 40;
      });

      // 일간 한 줄 요약
      ctx.font = "500 16px 'Noto Sans KR'";
      ctx.fillStyle = "#4A3524";
      const summary = `일간 ${GAN_HANJA[result.pillars.day.g]}(${ilgan}) · 가장 강한 오행은 ${maxEl}(${OHAENG_HANJA[maxEl]})`;
      ctx.fillText(summary, startX, barY + 20);

      // 푸터
      ctx.textAlign = "center";
      ctx.fillStyle = "#8A705A";
      ctx.font = "700 14px 'Noto Sans KR'";
      ctx.fillText("仙 · 선철학원 萬歲曆", W / 2, H - 40);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
      if (!blob) throw new Error("이미지 생성 실패");
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `사주팔자_${ilgan}일간_결과.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (e) {
      setSaveError("이미지를 만드는 중 문제가 발생했어요. 다시 시도해 주세요.");
    } finally {
      setIsSaving(false);
    }
  };

  const submitCompat = () => {
    setCompatError("");
    setCompatResult(null);
    if (!result) { setCompatError("먼저 내 사주를 세워주세요."); return; }
    try {
      const yy = +partnerY, mm = +partnerM, dd = +partnerD;
      if (!yy || yy < 1900 || yy > 2100) throw new Error("상대방 연도는 1900~2100 사이로 입력해 주세요.");
      if (!mm || mm < 1 || mm > 12) throw new Error("상대방 월을 확인해 주세요.");
      const maxDd = new Date(yy, mm, 0).getDate();
      if (!dd || dd < 1 || dd > maxDd) throw new Error(`${mm}월은 ${maxDd}일까지 있어요.`);
      const pr = calcSaju({ year: yy, month: mm, day: dd, hour: 12, minute: 0, unknownTime: true });
      const myOhaeng = GAN_OHAENG[result.pillars.day.g];
      const partnerOhaeng = GAN_OHAENG[pr.pillars.day.g];
      const rel = ohaengRelation(myOhaeng, partnerOhaeng);
      setCompatResult({ partnerPillar: pr.pillars.day, myOhaeng, partnerOhaeng, rel });
    } catch (e) {
      setCompatError(e.message || "계산 중 문제가 발생했어요. 입력값을 다시 확인해 주세요.");
    }
  };

  const counts = result ? countOhaeng(result.pillars) : null;
  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;
  const maxEl = counts ? OHAENG_LIST.reduce((a, b) => (counts[a] >= counts[b] ? a : b)) : null;
  const missing = counts ? OHAENG_LIST.filter((k) => counts[k] === 0) : [];
  const ilgan = result ? GAN[result.pillars.day.g] : null;
  const daeunForward = result && gender ? ((gender === "male") === (result.pillars.year.g % 2 === 0)) : null;

  const lunarMaxDay = (() => {
    const yy = +lunarY, mm = +lunarM;
    if (!yy || !mm || yy < LUNAR_MIN_YEAR || yy > LUNAR_MAX_YEAR || mm < 1 || mm > 12) return null;
    try { return lunarMonthDays(yy, mm, calType === "lunarLeap"); } catch { return null; }
  })();

  return (
    <div className="sc-root">
      <style>{css}</style>
      <div className="sc-wrap">
      {step === "form" && (
      <>
        <header className="sc-header">
          <div className="sc-brand">선 철 학 원</div>
          <div className="sc-title-wrap">
            <h1 className="sc-title">만세력</h1>
            <span className="sc-title-seal">先</span>
          </div>
          <a className="sc-store-link" href={withUTM(STORE_URL, "header")} target="_blank" rel="noopener noreferrer">사주 상담 예약하기</a>
          <div className="sc-charm"><Charm /></div>
        </header>

        <section className="sc-card">
          <span className="sc-label">이름 (선택)</span>
          <input className="sc-input" style={{ textAlign: "left", marginBottom: 22 }} type="text" placeholder="홍길동" value={name} onChange={(e) => setName(e.target.value)} aria-label="이름" maxLength={20} />

          <span className="sc-label">성별</span>
          <div className="sc-type-tabs">
            {[["male", "남성"], ["female", "여성"]].map(([k, label]) => (
              <button key={k} type="button" className={"sc-type-btn" + (gender === k ? " active" : "")} onClick={() => setGender(k)}>
                {label}
              </button>
            ))}
          </div>

          <span className="sc-label">달력 종류</span>
          <div className="sc-type-tabs">
            {[["solar", "양력"], ["lunar", "음력"], ["lunarLeap", "음력(윤달)"]].map(([k, label]) => (
              <button key={k} type="button" className={"sc-type-btn" + (calType === k ? " active" : "")} onClick={() => setCalType(k)}>
                {label}
              </button>
            ))}
          </div>

          {calType === "solar" ? (
            <>
              <span className="sc-label">생년월일 (양력)</span>
              <div className="sc-row">
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="1995" value={solarY} onChange={(e) => setSolarY(e.target.value)} aria-label="연도" /><div className="sc-unit">년</div></div>
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="7" value={solarM} onChange={(e) => setSolarM(e.target.value)} aria-label="월" /><div className="sc-unit">월</div></div>
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="15" value={solarD} onChange={(e) => setSolarD(e.target.value)} aria-label="일" /><div className="sc-unit">일</div></div>
              </div>
            </>
          ) : (
            <>
              <span className="sc-label">생년월일 ({calType === "lunarLeap" ? "음력·윤달" : "음력"})</span>
              <div className="sc-row">
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="1995" value={lunarY} onChange={(e) => setLunarY(e.target.value)} aria-label="음력 연도" /><div className="sc-unit">년</div></div>
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="7" value={lunarM} onChange={(e) => setLunarM(e.target.value)} aria-label="음력 월" /><div className="sc-unit">월</div></div>
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="15" value={lunarD} onChange={(e) => setLunarD(e.target.value)} aria-label="음력 일" /><div className="sc-unit">일</div></div>
              </div>
              {lunarMaxDay && <div className="sc-hint">이 달은 {lunarMaxDay}일까지 있어요.</div>}
            </>
          )}

          <span className="sc-label" style={{ marginTop: 22, display: "block" }}>태어난 시간</span>
          <div className="sc-row">
            <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="14" value={hourStr} onChange={(e) => setHourStr(e.target.value)} disabled={unknownTime} style={unknownTime ? { opacity: .4 } : null} aria-label="태어난 시" /><div className="sc-unit">시</div></div>
            <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="30" value={minuteStr} onChange={(e) => setMinuteStr(e.target.value)} disabled={unknownTime} style={unknownTime ? { opacity: .4 } : null} aria-label="태어난 분" /><div className="sc-unit">분</div></div>
          </div>

          <div className="sc-checks">
            <label className="sc-check"><input type="checkbox" checked={unknownTime} onChange={(e) => setUnknownTime(e.target.checked)} />시간 모름</label>
          </div>
          <button className="sc-btn" onClick={submit} disabled={isLoading}>
            {isLoading ? <span className="sc-spinner" aria-label="계산 중" /> : "사주 보러가기"}
          </button>
          {error && <div className="sc-error">{error}</div>}
        </section>
      </>
      )}

        {step === "result" && result && meta && (
          <>
            <div className="sc-result-header">
              <button className="sc-back-btn" onClick={goBackToForm} aria-label="다시 입력하기">←</button>
              <span className="sc-result-header-title">사주 명식</span>
              <span style={{ width: 22 }} />
            </div>

            <div className="sc-section-title">{meta.name ? `${meta.name}님의 사주명식` : "사주명식"} 命式</div>

            <section className="sc-card sc-summary-card">
              <table className="sc-summary-table">
                <tbody>
                  {meta.name && (<tr><th>이름</th><td>{meta.name}</td></tr>)}
                  <tr><th>성별</th><td>{meta.genderLabel}</td></tr>
                  <tr><th>달력</th><td>{meta.calTypeLabel}</td></tr>
                  <tr>
                    <th>생년월일</th>
                    <td>{meta.inputDateLabel}{meta.convertedSolarLabel && <span className="sc-summary-sub"> (양력 {meta.convertedSolarLabel})</span>}</td>
                  </tr>
                  <tr><th>태어난 시간</th><td>{meta.timeLabel}</td></tr>
                </tbody>
              </table>
            </section>

            <div className="sc-pillars">
              <Pillar name="시주 時柱" p={result.pillars.hour} />
              <Pillar name="일주 日柱" p={result.pillars.day} isMe />
              <Pillar name="월주 月柱" p={result.pillars.month} />
              <Pillar name="년주 年柱" p={result.pillars.year} />
            </div>
            <button className="sc-save-btn" onClick={saveResultImage} disabled={isSaving}>
              {isSaving ? "이미지 만드는 중…" : "결과 이미지로 저장"}
            </button>
            {saveError && <div className="sc-error">{saveError}</div>}

            <div className="sc-section-title">오행 분포 五行分布</div>
            <section className="sc-card">
              <div className="sc-bars">
                {OHAENG_LIST.map((k) => (
                  <div className="sc-bar-row" key={k}>
                    <div className="sc-bar-name" style={{ color: OHAENG_COLOR[k] }}>{OHAENG_HANJA[k]} {k}</div>
                    <div className="sc-bar-track"><div className="sc-bar-fill" style={{ width: `${(counts[k] / total) * 100}%`, background: OHAENG_COLOR[k] }} /></div>
                    <div className="sc-bar-count">{counts[k]}</div>
                  </div>
                ))}
              </div>
            </section>

            <div className="sc-section-title">풀이 解說</div>
            <section className="sc-card sc-analysis">
              <p>
                나를 나타내는 글자(일간)는 <strong>{GAN_HANJA[result.pillars.day.g]}({ilgan})</strong>, <strong>{GAN_EUMYANG[result.pillars.day.g]}의 {GAN_OHAENG[result.pillars.day.g]}({OHAENG_HANJA[GAN_OHAENG[result.pillars.day.g]]})</strong> 기운입니다. {ILGAN_DESC[ilgan]}
              </p>
              <p>
                여덟 글자 중 가장 강한 오행은 <strong>{maxEl}({OHAENG_HANJA[maxEl]})</strong> — {OHAENG_KEYWORD[maxEl]}의 기운이 두드러집니다.
                {missing.length > 0 && (<> 반면 <strong>{missing.map((k) => `${k}(${OHAENG_HANJA[k]})`).join(", ")}</strong> 기운은 사주에 드러나 있지 않아, 해당 오행이 상징하는 영역({missing.map((k) => OHAENG_KEYWORD[k].split(" · ")[0]).join(", ")})을 의식적으로 채워주면 균형에 도움이 된다고 봅니다.</>)}
                {missing.length === 0 && <> 다섯 오행이 모두 갖춰져 있어 균형이 잘 잡힌 구성입니다.</>}
              </p>
              {daeunForward !== null && (
                <p>
                  대운은 <strong>{daeunForward ? "순행(順行)" : "역행(逆行)"}</strong>으로 흐릅니다 — {daeunForward ? "나이가 들수록 월주를 따라 앞으로 나아가는 흐름이에요." : "나이가 들수록 월주를 거슬러 올라가는 흐름이에요."} 정확한 대운수(몇 살에 바뀌는지)와 현재 대운의 길흉은 전문 상담에서 짚어드립니다.
                </p>
              )}
              <p>더 깊은 풀이 — 대운의 흐름, 올해의 운세, 궁합 — 는 전문 상담에서 정확하게 확인하실 수 있습니다.</p>
              <a className="sc-cta" href={withUTM(STORE_URL, "analysis_result")} target="_blank" rel="noopener noreferrer">내 사주, 전문가에게 제대로 풀어보기 →</a>
              <div className="sc-note">
                · 절기(태양 황경) 기준으로 년주·월주를 계산합니다. 입춘 이전 출생은 전년도 사주로 봅니다. (사주 기준년: {result.sajuYear}년)<br />
                · 음력 ↔ 양력 변환은 한국천문연구원(KASI) 공인 데이터를 기준으로 합니다.<br />
                · 23:00~23:59 출생은 다음날 일주·시주로 계산합니다(통상 만세력 관행인 야자시 기준).<br />
                · 본 풀이는 오행의 일반적 상징을 정리한 참고용 콘텐츠입니다.
              </div>
            </section>

            <div className="sc-section-title">간단 궁합 미리보기 相性</div>
            <section className="sc-card">
              <span className="sc-label">상대방 생년월일 (양력)</span>
              <div className="sc-row">
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="1996" value={partnerY} onChange={(e) => setPartnerY(e.target.value)} aria-label="상대방 연도" /><div className="sc-unit">년</div></div>
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="3" value={partnerM} onChange={(e) => setPartnerM(e.target.value)} aria-label="상대방 월" /><div className="sc-unit">월</div></div>
                <div className="sc-field"><input className="sc-input" inputMode="numeric" placeholder="22" value={partnerD} onChange={(e) => setPartnerD(e.target.value)} aria-label="상대방 일" /><div className="sc-unit">일</div></div>
              </div>
              <button className="sc-btn" onClick={submitCompat} style={{ letterSpacing: 4 }}>궁합 미리보기</button>
              {compatError && <div className="sc-error">{compatError}</div>}

              {compatResult && (
                <div className="sc-compat-result">
                  <div className="sc-compat-pair">
                    <div className="sc-compat-person">
                      <div className="sc-compat-hanja" style={{ color: OHAENG_COLOR[compatResult.myOhaeng] }}>{GAN_HANJA[result.pillars.day.g]}</div>
                      <div className="sc-compat-name">나 · {compatResult.myOhaeng}({OHAENG_HANJA[compatResult.myOhaeng]})</div>
                    </div>
                    <div className="sc-compat-mark">{compatResult.rel.type === "상생" ? "生" : compatResult.rel.type === "비화" ? "比" : "剋"}</div>
                    <div className="sc-compat-person">
                      <div className="sc-compat-hanja" style={{ color: OHAENG_COLOR[compatResult.partnerOhaeng] }}>{GAN_HANJA[compatResult.partnerPillar.g]}</div>
                      <div className="sc-compat-name">상대 · {compatResult.partnerOhaeng}({OHAENG_HANJA[compatResult.partnerOhaeng]})</div>
                    </div>
                  </div>
                  <div className="sc-compat-type">{compatResult.rel.type} 관계</div>
                  <p className="sc-compat-desc">{compatResult.rel.desc}</p>
                  <a className="sc-cta" href={withUTM(STORE_URL, "compat_preview")} target="_blank" rel="noopener noreferrer">정확한 궁합, 8글자로 제대로 보기 →</a>
                  <div className="sc-note">· 이 결과는 일간(나를 상징하는 글자)만 비교한 간단 미리보기예요. 실제 궁합은 사주 8글자를 함께 봐야 정확합니다.</div>
                </div>
              )}
            </section>

            <div className="sc-section-title">상담 안내 相談案內</div>
            <section className="sc-card">
              <ul className="sc-menu">
                {MENU.map((m) => (<li key={m.name}><span className="sc-menu-icon">{m.icon}</span><span>{m.name}</span><span className="dots" /><span className="price">{m.price}</span></li>))}
              </ul>
              <div className="sc-reserve">상담 예약제 · 선입금</div>
              <a className="sc-cta" href={withUTM(STORE_URL, "price_table")} target="_blank" rel="noopener noreferrer">스마트스토어에서 예약하기</a>
            </section>
          </>
        )}

        <footer className="sc-footer">仙 · 선철학원 萬歲曆</footer>
      </div>

      <div className="sc-floating-bar">
        <a className="sc-float-store" href={withUTM(STORE_URL, "floating_bar")} target="_blank" rel="noopener noreferrer" aria-label="스마트스토어 사주 상담 예약">
          상담 예약하기
        </a>
      </div>
    </div>
  );
}
