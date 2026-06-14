const pptxgen = require("pptxgenjs");

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10" x 5.625"
pres.author = "Study-09";
pres.title = "AI 기술 주가 트렌드 요약";

const COLOR = {
  bg: "0B1A33",
  card: "17264A",
  cardLine: "22324F",
  accent: "22D3EE",
  accentSoft: "60A5FA",
  up: "34D399",
  upStrong: "10B981",
  vol: "F59E0B",
  textPrimary: "FFFFFF",
  textSecondary: "B8C5DA",
  textMuted: "7B8AA8",
};

const FONT_HEAD = "Calibri";
const FONT_BODY = "Calibri";

const slide = pres.addSlide();
slide.background = { color: COLOR.bg };

// Title block
slide.addText("AI 기술 주가 트렌드 — 한눈에 보기", {
  x: 0.4, y: 0.28, w: 9.2, h: 0.55,
  fontFace: FONT_HEAD, fontSize: 28, bold: true,
  color: COLOR.textPrimary, margin: 0, valign: "middle",
});

slide.addText("반도체·하이퍼스케일러를 중심으로 한 AI 수혜주 흐름과 핵심 인사이트", {
  x: 0.4, y: 0.85, w: 9.2, h: 0.32,
  fontFace: FONT_BODY, fontSize: 12,
  color: COLOR.textSecondary, margin: 0, valign: "middle",
});

// Section headers
slide.addText("핵심 트렌드", {
  x: 0.4, y: 1.35, w: 4.0, h: 0.35,
  fontFace: FONT_HEAD, fontSize: 15, bold: true,
  color: COLOR.accent, margin: 0, valign: "middle",
});

slide.addText("대표 종목 한눈에 보기", {
  x: 4.7, y: 1.35, w: 5.0, h: 0.35,
  fontFace: FONT_HEAD, fontSize: 15, bold: true,
  color: COLOR.accent, margin: 0, valign: "middle",
});

// Left: insight cards
const insights = [
  {
    title: "반도체가 주도",
    body: "NVDA·AMD·TSM이 AI 칩·HBM 수요를 견인하며 상승 사이클 지속.",
  },
  {
    title: "빅테크 CapEx 확장",
    body: "MSFT·GOOGL·AMZN·META의 클라우드 인프라 투자 가속, 실적 모멘텀 견인.",
  },
  {
    title: "밸류에이션 변동성",
    body: "고점 부담과 차익 실현 매물로 단기 변동성 확대 — 종목 차별화 심화.",
  },
  {
    title: "공급망 수혜 확산",
    body: "파운드리·HBM·전력·냉각 인프라까지 AI 수혜 종목군 전방위 확장.",
  },
];

const insightX = 0.4;
const insightW = 4.0;
const insightH = 0.72;
const insightStartY = 1.78;
const insightGap = 0.13;

insights.forEach((it, i) => {
  const y = insightStartY + i * (insightH + insightGap);
  slide.addShape(pres.shapes.RECTANGLE, {
    x: insightX, y, w: insightW, h: insightH,
    fill: { color: COLOR.card }, line: { color: COLOR.cardLine, width: 0.5 },
  });
  // accent bar
  slide.addShape(pres.shapes.RECTANGLE, {
    x: insightX, y, w: 0.08, h: insightH,
    fill: { color: COLOR.accent }, line: { type: "none" },
  });
  slide.addText(it.title, {
    x: insightX + 0.22, y: y + 0.06, w: insightW - 0.32, h: 0.3,
    fontFace: FONT_HEAD, fontSize: 12.5, bold: true,
    color: COLOR.textPrimary, margin: 0, valign: "middle",
  });
  slide.addText(it.body, {
    x: insightX + 0.22, y: y + 0.34, w: insightW - 0.32, h: 0.34,
    fontFace: FONT_BODY, fontSize: 10.5,
    color: COLOR.textSecondary, margin: 0, valign: "top",
  });
});

// Right: ticker cards (2 columns x 4 rows; 7 tickers + 1 disclaimer card)
const tickers = [
  { sym: "NVDA", note: "AI GPU 독주, 변동성 확대", trend: "up" },
  { sym: "MSFT", note: "Azure AI 견조, 안정 상승", trend: "up" },
  { sym: "GOOGL", note: "Gemini·클라우드 동반 강세", trend: "up" },
  { sym: "META", note: "AI 광고 효율 + 인프라 확장", trend: "up" },
  { sym: "AMZN", note: "AWS AI 워크로드 확대", trend: "up" },
  { sym: "AMD", note: "MI 시리즈 대안 수요, 변동성↑", trend: "vol" },
  { sym: "TSM", note: "첨단 파운드리 수요 폭증", trend: "up" },
];

const gridX = 4.7;
const gridY = 1.78;
const cardW = 2.4;
const cardH = 0.72;
const colGap = 0.2;
const rowGap = 0.13;

tickers.forEach((t, i) => {
  const col = i % 2;
  const row = Math.floor(i / 2);
  const x = gridX + col * (cardW + colGap);
  const y = gridY + row * (cardH + rowGap);
  const accentColor = t.trend === "up" ? COLOR.up : COLOR.vol;
  const arrow = t.trend === "up" ? "▲" : "◆";

  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: cardW, h: cardH,
    fill: { color: COLOR.card }, line: { color: COLOR.cardLine, width: 0.5 },
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 0.08, h: cardH,
    fill: { color: accentColor }, line: { type: "none" },
  });
  // Ticker symbol + arrow
  slide.addText([
    { text: t.sym, options: { bold: true, color: COLOR.textPrimary, fontSize: 13 } },
    { text: "  " + arrow, options: { color: accentColor, fontSize: 11, bold: true } },
  ], {
    x: x + 0.22, y: y + 0.05, w: cardW - 0.32, h: 0.3,
    fontFace: FONT_HEAD, margin: 0, valign: "middle",
  });
  slide.addText(t.note, {
    x: x + 0.22, y: y + 0.34, w: cardW - 0.32, h: 0.34,
    fontFace: FONT_BODY, fontSize: 10,
    color: COLOR.textSecondary, margin: 0, valign: "top",
  });
});

// 8th slot: legend / disclaimer card
{
  const col = 1;
  const row = 3;
  const x = gridX + col * (cardW + colGap);
  const y = gridY + row * (cardH + rowGap);
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: cardW, h: cardH,
    fill: { color: COLOR.card }, line: { color: COLOR.cardLine, width: 0.5 },
  });
  slide.addShape(pres.shapes.RECTANGLE, {
    x, y, w: 0.08, h: cardH,
    fill: { color: COLOR.accentSoft }, line: { type: "none" },
  });
  slide.addText("범례", {
    x: x + 0.22, y: y + 0.05, w: cardW - 0.32, h: 0.28,
    fontFace: FONT_HEAD, fontSize: 11.5, bold: true,
    color: COLOR.textPrimary, margin: 0, valign: "middle",
  });
  slide.addText([
    { text: "▲ ", options: { color: COLOR.up, bold: true } },
    { text: "상승 추세  ", options: { color: COLOR.textSecondary } },
    { text: "◆ ", options: { color: COLOR.vol, bold: true } },
    { text: "변동성 우위", options: { color: COLOR.textSecondary } },
  ], {
    x: x + 0.22, y: y + 0.34, w: cardW - 0.32, h: 0.34,
    fontFace: FONT_BODY, fontSize: 10, margin: 0, valign: "top",
  });
}

// Footer
slide.addText(
  "작성일 2026-06-12 · 일반 지식 기반 정성 요약 · 투자 권유 아님",
  {
    x: 0.4, y: 5.15, w: 9.2, h: 0.25,
    fontFace: FONT_BODY, fontSize: 9,
    color: COLOR.textMuted, margin: 0, valign: "middle", align: "left",
  }
);

pres.writeFile({ fileName: "ai-stock-trends.pptx" }).then((fileName) => {
  console.log("Wrote:", fileName);
});
