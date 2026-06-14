const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 inches
pres.title = "퀴블러-로스 사후생 요약";
pres.author = "Study-09";

// Palette: twilight transition — deep purple-night fading to dawn gold
const TWILIGHT = "2D1B4E";    // deep twilight (header)
const PEARL = "F6F1EA";       // pearl background
const DAWN = "D4A85A";        // dawn gold accent
const DARK_TEXT = "2A2438";   // body text on cream
const MUTED = "6E6379";       // muted lavender-gray
const CARD = "FFFFFF";        // card surface
const TWILIGHT_SOFT = "C8BDD8"; // soft lavender for sub-text on dark

const HEADER_FONT = "Cambria";
const KOR_HEADER = "맑은 고딕";
const KOR_BODY = "맑은 고딕";

const slide = pres.addSlide();
slide.background = { color: PEARL };

// ──────────────────────────────────────────────────────────────
// Top header band (twilight)
// ──────────────────────────────────────────────────────────────
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.25,
  fill: { color: TWILIGHT }, line: { color: TWILIGHT, width: 0 },
});

// Dawn-gold accent stripe just below the header
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 1.25, w: 10, h: 0.06,
  fill: { color: DAWN }, line: { color: DAWN, width: 0 },
});

// Title (Korean + Chinese)
slide.addText("엘리자베스 퀴블러-로스의 『사후생(死後生)』", {
  x: 0.5, y: 0.18, w: 9, h: 0.6,
  fontFace: KOR_HEADER, fontSize: 26, bold: true,
  color: "FFFFFF", margin: 0, valign: "middle", align: "left",
});

// Subtitle / tagline
slide.addText("죽음은 끝이 아니라 나비처럼 다른 차원으로의 변환(transition)", {
  x: 0.5, y: 0.72, w: 9, h: 0.42,
  fontFace: KOR_HEADER, fontSize: 13,
  color: TWILIGHT_SOFT, margin: 0, valign: "middle", align: "left",
});

// Top-right pill tag
slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 8.2, y: 0.32, w: 1.5, h: 0.42,
  fill: { color: DAWN }, line: { color: DAWN, width: 0 },
  rectRadius: 0.06,
});
slide.addText("1-PAGE SUMMARY", {
  x: 8.2, y: 0.32, w: 1.5, h: 0.42,
  fontFace: HEADER_FONT, fontSize: 9, bold: true, charSpacing: 2,
  color: TWILIGHT, margin: 0, align: "center", valign: "middle",
});

// ──────────────────────────────────────────────────────────────
// 2x2 content card grid
// ──────────────────────────────────────────────────────────────
const CARD_TOP = 1.55;
const CARD_LEFT = 0.45;
const CARD_W = 4.5;
const CARD_H = 1.78;
const COL_GAP = 0.1;
const ROW_GAP = 0.12;

const cards = [
  {
    num: "01",
    title: "저자 — Elisabeth Kübler-Ross",
    bullets: [
      "1926~2004. 스위스 출신 미국 정신과 의사",
      "죽음학·호스피스 운동의 개척자",
      "임종 5단계(부정·분노·타협·우울·수용) 모델 제시",
    ],
  },
  {
    num: "02",
    title: "저서 배경",
    bullets: [
      "원제 『On Life after Death』, 1991년 출간",
      "임종 환자·NDE 사례 2만여 명 면담 정리",
      "『죽음과 죽어감』(1969) 5단계 이론의 후속편",
    ],
  },
  {
    num: "03",
    title: "죽음 이후 — 네 단계",
    bullets: [
      "1단계 · 육체 이탈 (나비가 고치를 벗듯)",
      "2~3단계 · 사랑한 이·빛의 안내자와 재회",
      "4단계 · 빛의 근원 귀환, 일생 파노라마 회고",
    ],
  },
  {
    num: "04",
    title: "핵심 메시지 · 의의",
    bullets: [
      "죽음 = 종말이 아닌 다른 차원으로의 변환",
      "삶의 궁극 과제 — 무조건적 사랑",
      "호스피스·임종 돌봄·사별 교육의 토대",
    ],
  },
];

function drawCard(card, col, row) {
  const x = CARD_LEFT + col * (CARD_W + COL_GAP);
  const y = CARD_TOP + row * (CARD_H + ROW_GAP);

  // Card surface
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: CARD_W, h: CARD_H,
    fill: { color: CARD },
    line: { color: "E5DDE8", width: 0.75 },
    shadow: { type: "outer", color: "000000", blur: 6, offset: 1, angle: 90, opacity: 0.08 },
  });

  // Left dawn-gold accent bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 0.07, h: CARD_H,
    fill: { color: DAWN }, line: { color: DAWN, width: 0 },
  });

  // Section number (large, gold)
  slide.addText(card.num, {
    x: x + 0.22, y: y + 0.12, w: 0.55, h: 0.42,
    fontFace: HEADER_FONT, fontSize: 22, bold: true,
    color: DAWN, margin: 0, valign: "top", align: "left",
  });

  // Card title
  slide.addText(card.title, {
    x: x + 0.78, y: y + 0.14, w: CARD_W - 0.95, h: 0.4,
    fontFace: KOR_HEADER, fontSize: 14, bold: true,
    color: TWILIGHT, margin: 0, valign: "middle", align: "left",
  });

  // Hairline divider under title
  slide.addShape(pres.shapes.LINE, {
    x: x + 0.22, y: y + 0.6, w: CARD_W - 0.4, h: 0,
    line: { color: "E5DDE8", width: 0.75 },
  });

  // Bullets
  const bulletRuns = card.bullets.map((t, i) => ({
    text: t,
    options: {
      bullet: { code: "25A0" }, // small filled square
      breakLine: i < card.bullets.length - 1,
      paraSpaceAfter: 4,
    },
  }));

  slide.addText(bulletRuns, {
    x: x + 0.22, y: y + 0.68, w: CARD_W - 0.4, h: CARD_H - 0.78,
    fontFace: KOR_BODY, fontSize: 11.5,
    color: DARK_TEXT, valign: "top", align: "left",
    paraSpaceAfter: 4,
  });
}

drawCard(cards[0], 0, 0);
drawCard(cards[1], 1, 0);
drawCard(cards[2], 0, 1);
drawCard(cards[3], 1, 1);

// ──────────────────────────────────────────────────────────────
// Footer
// ──────────────────────────────────────────────────────────────
slide.addShape(pres.shapes.LINE, {
  x: 0.45, y: 5.3, w: 9.1, h: 0,
  line: { color: DAWN, width: 0.75 },
});

slide.addText("Elisabeth Kübler-Ross (1926–2004) · 『On Life after Death』, 1991", {
  x: 0.45, y: 5.34, w: 6.5, h: 0.28,
  fontFace: KOR_BODY, fontSize: 9,
  color: MUTED, margin: 0, valign: "middle", align: "left",
});

slide.addText("Study-09 · Summary Sheet", {
  x: 6.95, y: 5.34, w: 2.6, h: 0.28,
  fontFace: HEADER_FONT, fontSize: 9, italic: true,
  color: MUTED, margin: 0, valign: "middle", align: "right",
});

pres.writeFile({ fileName: "퀴블러로스-사후생-요약.pptx" })
  .then(name => console.log("Wrote:", name));
