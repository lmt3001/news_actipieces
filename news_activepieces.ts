export const code = async (inputs: Record<string, any>) => {
  const apikey = "pub_fc1e6c33b4a84bfdaf6df92d0714ecbf";
  const url = `https://newsdata.io/api/1/news?country=vi&domain=vnexpress&apikey=${apikey}`;

  const response = await fetch(url);
  if (!response.ok) {
    return { success: false, error: `HTTP ${response.status}` };
  }

  const data = await response.json();
  if (data.status !== "success") {
    return { success: false, error: "API error" };
  }

  const results = data.results || [];

  const escapeHtml = (unsafe: string): string => {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  };

  const normalize = (text: any): string => {
    if (typeof text !== "string") return "";
    return text.normalize("NFC");
  };

  const buildHtml = (articles: any[]): string => {
    const lines: string[] = [];
    lines.push("📰 <b>LATEST NEWS</b>");
    lines.push("━━━━━━━━━━━━━━━━━━━━");

    articles.forEach((article) => {
      const title = escapeHtml(normalize(article.title));
      const source = escapeHtml(normalize(article.source_id));
      const date = escapeHtml(normalize(article.pubDate));

      lines.push(`🔹 <a href="${article.link}"><b>${title}</b></a>`);
      lines.push(`<i>Source: ${source} | ${date}</i>`);
      lines.push("");
    });

    lines.push("━━━━━━━━━━━━━━━━━━━━");
    lines.push("<i>Updated from newsdata.io</i>");

    return lines.join("\n");
  };

  const buildPlain = (articles: any[]): string => {
    const lines: string[] = [];
    lines.push("LATEST NEWS");
    lines.push("");

    articles.forEach((article) => {
      const title = normalize(article.title);
      const source = normalize(article.source_id);
      const date = normalize(article.pubDate);

      lines.push(`- ${title} (${article.link})`);
      lines.push(`  Source: ${source} | ${date}`);
      lines.push("");
    });

    return lines.join("\n");
  };

  return {
    success: true,
    count: data.totalResults,
    html_message: buildHtml(results),
    plain_message: buildPlain(results),
    articles: results,
  };
};
