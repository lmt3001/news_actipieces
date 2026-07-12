// Activepieces Code Block - Tracking BTC and BNB prices from freecryptoapi.com

const API_KEY = "xh0y728brfisqg9r3sy7";

function formatPrice(value: string | number | null): string {
  if (value === null || value === 0) return "—";
  const num = typeof value === "string" ? parseFloat(value) : value;
  return `$${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function formatChange(value: string | number | null): string {
  if (value === null) return "";
  const num = typeof value === "string" ? parseFloat(value) : value;
  const abs = Math.abs(num);
  const text = `${abs.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%`;
  return num > 0 ? `+${text}` : `-${text}`;
}

function buildHtml(symbols: any[]): string {
  const now = new Date();
  const timeString = now.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const dateString = now.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const lines: string[] = [];
  lines.push(`🚀 <b>BTC & BNB TRACKER — ${dateString} ${timeString}</b>`);
  lines.push("━━━━━━━━━━━━━━━━━━━━");

  for (const item of symbols) {
    const symbol = item.symbol;
    const priceStr = formatPrice(item.last);
    const changeNum = parseFloat(item.daily_change_percentage || "0");
    const changeStr = formatChange(changeNum);
    const chgIcon = changeNum > 0 ? "📈" : changeNum < 0 ? "📉" : "➡️";

    let line = `🔸 <b>${symbol}</b>: <code>${priceStr}</code>`;
    if (changeStr) line += ` ${chgIcon} <i>${changeStr}</i>`;
    
    // Technical data is not in basic getData, but we can add exchange info
    if (item.source_exchange) {
      line += `\n  🏦 Exchange: <i>${item.source_exchange}</i>`;
    }

    lines.push(line);
  }

  lines.push("━━━━━━━━━━━━━━━━━━━━");
  lines.push(`<i>Cập nhật: FreeCryptoAPI.com</i>`);

  return lines.join("\n\n");
}

function buildPlain(symbols: any[]): string {
  const now = new Date();
  const timeString = now.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
  const dateString = now.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

  const lines: string[] = [];
  lines.push(`GIA CRYPTO - ${dateString} ${timeString}`);
  lines.push("");

  for (const item of symbols) {
    const symbol = item.symbol;
    const priceStr = formatPrice(item.last);
    const changeStr = formatChange(item.daily_change_percentage);
    
    let line = `${symbol}: ${priceStr}`;
    if (changeStr) line += ` (${changeStr})`;
    lines.push(line);
  }

  return lines.join("\n\n");
}

// === MAIN ===
export const code = async (inputs: Record<string, any>) => {
  try {
    const symbolParam = "BTC+BNB";
    const response = await fetch(`https://api.freecryptoapi.com/v1/getData?symbol=${symbolParam}`, {
      headers: {
        "Authorization": `Bearer ${API_KEY}`
      }
    });

    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}` };
    }

    const apiData = await response.json();
    
    if (apiData.status !== "success" || !apiData.symbols) {
      return { success: false, error: "API returned error or no data", details: apiData };
    }

    const symbols = apiData.symbols;
    const htmlMessage = buildHtml(symbols);
    const plainMessage = buildPlain(symbols);

    const btc = symbols.find((i: any) => i.symbol === "BTC") || {};
    const bnb = symbols.find((i: any) => i.symbol === "BNB") || {};

    return {
      success: true,
      html_message: htmlMessage,
      plain_message: plainMessage,
      btc_price: btc.last ? parseFloat(btc.last) : null,
      btc_change: btc.daily_change_percentage ? parseFloat(btc.daily_change_percentage) : null,
      bnb_price: bnb.last ? parseFloat(bnb.last) : null,
      bnb_change: bnb.daily_change_percentage ? parseFloat(bnb.daily_change_percentage) : null,
      data: apiData,
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
