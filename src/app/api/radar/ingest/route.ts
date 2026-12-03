import { fetchLive } from "@/lib/radar/ingest";
import { getStore } from "@/lib/radar/store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// Called on a schedule (see vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET" automatically.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  const store = getStore();
  if (!store) return Response.json({ error: "No store configured. Set SUPABASE_URL and SUPABASE_SERVICE_KEY." }, { status: 503 });
  const live = await fetchLive();
  await store.save(live.items);
  return Response.json({ saved: live.items.length, sources: live.sources });
}
