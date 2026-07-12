// Activepieces Code Block - Lấy giá tiêu từ giatieu.com

function formatPrice(value: string | number): string {
  return value.toString() + "đ";
}

function formatChange(changeStr: string): string {
  const change = parseInt(changeStr.replace(/,/g, ""), 10);
  if (!change) return "";
  const text = Math.abs(change).toLocaleString("vi-VN");
  return change > 0 ? `+${text}` : `-${text}`;
}

export const code = async (inputs: Record<string, any>) => {
  try {
    const response = await fetch("https://giatieu.com/gia-tieu-hom-nay/");
    if (!response.ok) {
      return { success: false, error: `HTTP ${response.status}` };
    }

    const html = await response.text();

    const now = new Date();
    const timeString = now.toLocaleTimeString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
    const dateString = now.toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });

    const prices: Record<string, any> = {};

    // Regex tìm các dòng dữ liệu với cấu trúc tương tự (Gia Nghĩa, Đắk Lắk...)
    const regex = /<tr>\s*<td>(.*?)<\/td>\s*<td class="td-v-gia">(.*?)<\/td>\s*<td[^>]*>(.*?)<\/td>\s*<\/tr>/g;
    let match;
    while ((match = regex.exec(html)) !== null) {
      let province = match[1].trim();
      let priceStr = match[2].trim();
      let changeStr = match[3].trim().replace(/<\/?[^>]+(>|$)/g, ""); // Strip HTML tags if any

      // Strip HTML tags from province if any
      province = province.replace(/<\/?[^>]+(>|$)/g, "").trim();

      if (province && priceStr) {
        prices[province] = {
          price: priceStr,
          change: changeStr || "0",
        };
      }
    }

    if (Object.keys(prices).length === 0) {
      return { success: false, error: "Không tìm thấy dữ liệu giá tiêu" };
    }

    // Xây dựng message HTML
    const htmlLines: string[] = [];
    htmlLines.push(`🌶️ <b>GIÁ TIÊU — ${dateString} ${timeString}</b>`);
    htmlLines.push("━━━━━━━━━━━━━━━━━━━━");

    for (const [province, item] of Object.entries(prices)) {
      const priceStr = item.price;
      const changeStr = item.change;
      const changeNum = parseInt(changeStr.replace(/,/g, "") || "0", 10);

      let chgIcon = "➡️";
      if (changeNum > 0) chgIcon = "📈";
      else if (changeNum < 0) chgIcon = "📉";

      const changeFormatted = formatChange(changeStr);

      let line = `🔸 <b>${province}</b>: <code>${priceStr}đ</code>`;
      if (changeFormatted) line += ` ${chgIcon} <i>${changeFormatted}</i>`;

      htmlLines.push(line);
    }

    htmlLines.push("━━━━━━━━━━━━━━━━━━━━");
    htmlLines.push(`<i>Cập nhật — giatieu.com</i>`);

    const htmlMessage = htmlLines.join("\n");

    // Xây dựng message Text thường
    const plainLines: string[] = [];
    plainLines.push(`GIÁ TIÊU - ${dateString} ${timeString}`);
    plainLines.push("");

    for (const [province, item] of Object.entries(prices)) {
      const priceStr = item.price;
      const changeFormatted = formatChange(item.change);

      let line = `${province}: ${priceStr}đ`;
      if (changeFormatted) line += ` (${changeFormatted})`;
      plainLines.push(line);
    }

    return {
      success: true,
      date: dateString,
      time: timeString,
      html_message: htmlMessage,
      plain_message: plainLines.join("\n"),
      prices: prices,
    };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
};
