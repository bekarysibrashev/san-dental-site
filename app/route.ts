import siteHtml from "@/site-template/index.html?raw";
import analyticsClient from "@/site-template/analytics-client.js?raw";

export const dynamic = "force-dynamic";

export async function GET() {
  const productionOverrides = `
    <style>
      #devsw, #devframe { display: none !important; }
    </style>
    <script>${analyticsClient.replaceAll("</script>", "<\\/script>")}</script>
  `;
  const html = siteHtml.replace(/<\/body>(?![\s\S]*<\/body>)/i, `${productionOverrides}</body>`);

  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "content-security-policy":
        "default-src 'self' https: data:; script-src 'self' 'unsafe-inline' https://www.youtube.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' https: data:; frame-src 'self' https://www.youtube.com; connect-src 'self' https:;",
      "referrer-policy": "strict-origin-when-cross-origin",
      "x-content-type-options": "nosniff",
    },
  });
}
