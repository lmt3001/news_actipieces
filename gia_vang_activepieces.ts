// Activepieces Code Block - Lay gia vang tu vang.today

const GOLD_TYPE_NAMES: Record<string, string> = {
  "XAUUSD":      "Vang the gioi (XAU/USD)",
  "SJL1L10":     "SJC Luong 1-10",
  "SJ9999":      "SJC 9999",
  "DOHNL":       "DOJI Ha Noi",
  "DOHCML":      "DOJI HCM",
  "DOJINHTV":    "DOJI Trang suc",
  "BTSJC":       "Bao Tin SJC",
  "BT9999NTT":   "Bao Tin 9999",
  "PQHNVM":      "PNJ Ha Noi",
  "PQHN24NTT":   "PNJ 24K",
  "VNGSJC":      "VN Gold SJC",
  "VIETTINMSJC": "Viettin SJC",
};

function formatPrice(value: number | null, currency: string): string {
  if (value === null || value === 0) return "—";
  if (currency === "USD") return `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  return `${value.toLocaleString("vi-VN")}d`;
}

function formatChange(change: number | null, currency: string): string {
  if (change === null || change === 0) return "";
  const abs = Math.abs(change);
  const text = currency === "USD"
    ? `$${abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : abs.toLocaleString("vi-VN");
  return change > 0 ? `+${text}` : `-${text}`;
}

function buildHtml(apiData: any): string {
  const { date, time, prices } = apiData;
  const lines: string[] = [];
  lines.push(`💰 <b>GIA VANG — ${date} ${time}</b>`);
  lines.push("━━━━━━━━━━━━━━━━━━━━");

  for (const [code, item] of Object.entries(prices) as [string, any][]) {
    const name = GOLD_TYPE_NAMES[code] || item.name || code;
    const currency = item.currency || "VND";
    const buyStr = formatPrice(item.buy, currency);
    const sellStr = formatPrice(item.sell, currency);
    const chgBuy = item.change_buy || 0;
    const chgSell = item.change_sell || 0;

    const chgBuyIcon = chgBuy > 0 ? "📈" : chgBuy < 0 ? "📉" : "➡️";
    const chgBuyStr = formatChange(chgBuy, currency);
    const chgSellStr = formatChange(chgSell, currency);

    let line = `🔸 <b>${name}</b>\n`;
    line += `  Mua: <code>${buyStr}</code>`;
    if (chgBuyStr) line += ` ${chgBuyIcon} <i>${chgBuyStr}</i>`;
    line += `\n  Ban: <code>${sellStr}</code>`;
    if (chgSellStr) line += ` <i>${chgSellStr}</i>`;
    lines.push(line);
  }

  lines.push("━━━━━━━━━━━━━━━━━━━━");
  lines.push(`<i>Cap nhat moi 5 phut — vang.today</i>`);

  return lines.join("\n\n");
}

function buildPlain(apiData: any): string {
  const { date, time, prices } = apiData;
  const lines: string[] = [];
  lines.push(`GIA VANG - ${date} ${time}`);
  lines.push("");

  for (const [code, item] of Object.entries(prices) as [string, any][]) {
    const name = GOLD_TYPE_NAMES[code] || item.name || code;
    const currency = item.currency || "VND";
    const buyStr = formatPrice(item.buy, currency);
    const sellStr = formatPrice(item.sell, currency);
    const chgBuy = formatChange(item.change_buy || 0, currency);
    const chgSell = formatChange(item.change_sell || 0, currency);

    let line = `${name}\n`;
    line += `  Mua: ${buyStr}`;
    if (chgBuy) line += ` ${chgBuy}`;
    line += `\n  Ban: ${sellStr}`;
    if (chgSell) line += ` ${chgSell}`;
    lines.push(line);
  }

  return lines.join("\n\n");
}

// === MAIN ===
export const code = async (inputs: Record<string, any>) => {
  const response = await fetch("https://www.vang.today/api/prices");
  if (!response.ok) {
    return { success: false, error: `HTTP ${response.status}` };
  }

  const apiData = await response.json();
  if (!apiData.success) {
    return { success: false, error: "API tra ve loi" };
  }

  const htmlMessage = buildHtml(apiData);
  const plainMessage = buildPlain(apiData);

  const sjc = apiData.prices?.SJL1L10 || {};
  const xau = apiData.prices?.XAUUSD || {};

  return {
    success: true,
    date: apiData.date,
    time: apiData.time,
    count: apiData.count,
    html_message: htmlMessage,
    plain_message: plainMessage,
    sjc_buy: sjc.buy ?? null,
    sjc_sell: sjc.sell ?? null,
    xau_buy: xau.buy ?? null,
    prices: apiData.prices,
  };
};
