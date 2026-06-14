const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625 inches
pres.title = "탄허의 주역선해 요약";
pres.author = "Study-09";

// Palette: Korean ink + hanji + traditional gold
const INK = "1A1F3A";        // deep ink navy
const HANJI = "F5EFE0";      // hanji cream background
const GOLD = "C9A961";       // traditional gold accent
const DARK_TEXT = "2A2A2A";  // body text on cream
const MUTED = "6B6357";      // muted brown for captions
const CARD = "FFFFFF";       // card surface

const HEADER_FONT = "Cambria";
const KOR_HEADER = "맑은 고딕";
const KOR_BODY = "맑은 고딕";

const slide = pres.addSlide();
slide.background = { color: HANJI };

// ──────────────────────────────────────────────────────────────
// Top header band (ink navy)
// ──────────────────────────────────────────────────────────────
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 0, w: 10, h: 1.25,
  fill: { color: INK }, line: { color: INK, width: 0 },
});

// Gold accent stripe (thin, full width) just below the header band
slide.addShape(pres.shapes.RECTANGLE, {
  x: 0, y: 1.25, w: 10, h: 0.06,
  fill: { color: GOLD }, line: { color: GOLD, width: 0 },
});

// Title (Korean)
slide.addText("탄허(呑虛)의 『주역선해(周易禪解)』", {
  x: 0.5, y: 0.18, w: 9, h: 0.6,
  fontFace: KOR_HEADER, fontSize: 28, bold: true,
  color: "FFFFFF", margin: 0, valign: "middle", align: "left",
});

// Subtitle / tagline
slide.addText("선(禪)으로 풀어낸 주역 — 유·불·선 회통의 한국적 해석", {
  x: 0.5, y: 0.72, w: 9, h: 0.42,
  fontFace: KOR_HEADER, fontSize: 13,
  color: "E8D9A6", margin: 0, valign: "middle", align: "left",
});

// Small "1-page summary" tag in the top-right
slide.addShape(pres.shapes.ROUNDED_RECTANGLE, {
  x: 8.2, y: 0.32, w: 1.5, h: 0.42,
  fill: { color: GOLD }, line: { color: GOLD, width: 0 },
  rectRadius: 0.06,
});
slide.addText("1-PAGE SUMMARY", {
  x: 8.2, y: 0.32, w: 1.5, h: 0.42,
  fontFace: HEADER_FONT, fontSize: 9, bold: true, charSpacing: 2,
  color: INK, margin: 0, align: "center", valign: "middle",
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
    title: "저자 — 탄허 택성(呑虛 宅成)",
    bullets: [
      "1913 ~ 1983. 한국 근현대 대표 학승",
      "월정사 방장, 화엄경·신화엄경합론 역경",
      "유·불·선 3교에 두루 통한 한문 석학",
    ],
  },
  {
    num: "02",
    title: "저서 배경",
    bullets: [
      "明末 우익지욱(蕅益智旭, 1599~1655)의 『주역선해』 한글 역해",
      "원전 한문에 음·훈을 달고 선적 풀이 부연",
      "1982년 화엄학연구소를 통해 간행",
    ],
  },
  {
    num: "03",
    title: "핵심 사상",
    bullets: [
      "64괘 384효를 선(禪)의 안목으로 재해석",
      "음양의 변화 = 일심(一心)의 작용·인연 생멸",
      "유교의 의리, 도가의 무위, 불교의 공(空)을 회통",
    ],
  },
  {
    num: "04",
    title: "의의 — 왜 읽는가",
    bullets: [
      "주역을 점서(占書)가 아닌 수행서(修行書)로 자리매김",
      "동아시아 사상 통섭의 한국적 모범",
      "탄허 사상(미래 예언·교육관) 이해의 핵심 텍스트",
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
    line: { color: "E8DFCB", width: 0.75 },
    shadow: { type: "outer", color: "000000", blur: 6, offset: 1, angle: 90, opacity: 0.08 },
  });

  // Left gold accent bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 0.07, h: CARD_H,
    fill: { color: GOLD }, line: { color: GOLD, width: 0 },
  });

  // Section number (large, muted)
  slide.addText(card.num, {
    x: x + 0.22, y: y + 0.12, w: 0.55, h: 0.42,
    fontFace: HEADER_FONT, fontSize: 22, bold: true,
    color: GOLD, margin: 0, valign: "top", align: "left",
  });

  // Card title
  slide.addText(card.title, {
    x: x + 0.78, y: y + 0.14, w: CARD_W - 0.95, h: 0.4,
    fontFace: KOR_HEADER, fontSize: 14, bold: true,
    color: INK, margin: 0, valign: "middle", align: "left",
  });

  // Hairline divider under title
  slide.addShape(pres.shapes.LINE, {
    x: x + 0.22, y: y + 0.6, w: CARD_W - 0.4, h: 0,
    line: { color: "E8DFCB", width: 0.75 },
  });

  // Bullets
  const bulletRuns = card.bullets.map((t, i) => ({
    text: t,
    options: {
      bullet: { code: "25A0" }, // small filled square — feels traditional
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
  line: { color: GOLD, width: 0.75 },
});

slide.addText("呑虛 宅成 (1913–1983) · 『周易禪解』 한글 역해 · 화엄학연구소, 1982", {
  x: 0.45, y: 5.34, w: 6.5, h: 0.28,
  fontFace: KOR_BODY, fontSize: 9,
  color: MUTED, margin: 0, valign: "middle", align: "left",
});

slide.addText("Study-09 · Summary Sheet", {
  x: 6.95, y: 5.34, w: 2.6, h: 0.28,
  fontFace: HEADER_FONT, fontSize: 9, italic: true,
  color: MUTED, margin: 0, valign: "middle", align: "right",
});

pres.writeFile({ fileName: "탄허-주역선해-요약.pptx" })
  .then(name => console.log("Wrote:", name));
