import { getPublicSiteSettings } from "@/lib/public-site-settings";
import { xHandle, xProfile, type XPost } from "@/lib/x-post";

async function readX(path: string, token: string) {
  const response = await fetch(`https://api.x.com/2/${path}`, {
    headers: { Authorization: `Bearer ${token}` },
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(4000),
  });
  return response.ok ? (await response.json()).data : undefined;
}

async function latestPost(): Promise<XPost | undefined> {
  const token = process.env.X_BEARER_TOKEN;
  if (!token) return undefined;
  const user = await readX(`users/by/username/${xHandle}?user.fields=most_recent_post_id,protected`, token);
  const id = user?.most_recent_post_id;
  if (user?.protected || typeof id !== "string" || !/^\d{1,25}$/.test(id)) return undefined;
  const post = await readX(`tweets/${id}?tweet.fields=created_at,public_metrics,note_tweet,author_id`, token);
  if (!post || post.author_id !== user.id || typeof post.text !== "string") return undefined;
  const metrics = post.public_metrics;
  return {
    url: `${xProfile}/status/${id}`,
    text: typeof post.note_tweet?.text === "string" ? post.note_tweet.text : post.text,
    date: post.created_at,
    metrics: metrics && { replies: metrics.reply_count, reposts: metrics.retweet_count, likes: metrics.like_count },
  };
}

export async function GET() {
  const post = await latestPost().catch(() => undefined);
  if (post) return Response.json(post);
  const settings = await getPublicSiteSettings().catch(() => undefined);
  return Response.json(settings?.featuredXPost ?? null);
}
