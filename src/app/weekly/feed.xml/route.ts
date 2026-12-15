import { getAtlas } from "@/lib/atlas/data";
import { monday, shift, label } from "@/lib/atlas/period";
import { SITE_URL } from "@/lib/seo/config";
export const dynamic = "force-dynamic";
const escape = (s: string) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
export async function GET() {
  const { week, today } = await getAtlas();
  const items = Array.from({ length: 13 }, (_, i) =>
    week(shift(monday(today), -7 * i)),
  ).flatMap((w) => {
    const lines = [
      ...w.events.map((e) => "Announcement: " + e.title),
      ...w.reports.map((e) => "Press: " + e.title),
      ...w.additions.map((c) => "New to the index: " + c.name),
    ];
    if (!lines.length) return [];
    const url = SITE_URL + "/weekly?week=" + w.start;
    return [
      "<item><guid>" +
        url +
        "</guid><link>" +
        url +
        "</link><title>AI Atlas NYC · Week of " +
        label(w.start, true) +
        "</title><description>" +
        escape(lines.join(" • ")) +
        "</description></item>",
    ];
  });
  return new Response(
    '<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>AI Atlas NYC · Weekly brief</title><link>' +
      SITE_URL +
      "/weekly</link><description>Announcements, press and directory additions in New York AI.</description>" +
      items.join("") +
      "</channel></rss>",
    {
      headers: {
        "Content-Type": "application/rss+xml; charset=utf-8",
        "Cache-Control": "public, max-age=900",
      },
    },
  );
}
