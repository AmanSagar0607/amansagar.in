import "server-only";
import { createHash, randomUUID } from "node:crypto";
import { Redis } from "@upstash/redis";

export type StoryReply = { id: string; storyId: string; name: string; text: string; at: string; shown: boolean };

const likesKey = (id: string) => `portfolio:story:${id}:likes`;
const repliesKey = "portfolio:story:replies";
/** Oldest replies make room for new ones. */
const keep = 500;

let client: Redis | undefined;
function store() {
  const { UPSTASH_REDIS_REST_URL: url, UPSTASH_REDIS_REST_TOKEN: token } = process.env;
  if (!url || !token) throw new Error("Story activity is not configured.");
  return (client ??= new Redis({ url, token }));
}

export async function readLikes(storyId: string, visitor?: string) {
  const redis = store();
  const [likes, liked] = await Promise.all([redis.scard(likesKey(storyId)), visitor ? redis.sismember(likesKey(storyId), visitor) : 0]);
  return { likes, liked: liked === 1 };
}

export async function setLike(storyId: string, visitor: string, on: boolean) {
  const redis = store();
  if (on) await redis.sadd(likesKey(storyId), visitor);
  else await redis.srem(likesKey(storyId), visitor);
  return readLikes(storyId, visitor);
}

/** A small allowance for each address and hour. The address is only kept as a hash, and expires. */
export async function allow(action: "like" | "reply", address: string) {
  const redis = store();
  const key = `portfolio:story:limit:${action}:${createHash("sha256").update(address).digest("hex").slice(0, 24)}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 3600);
  return count <= (action === "like" ? 120 : 8);
}

export async function addReply(reply: Pick<StoryReply, "storyId" | "name" | "text">) {
  const redis = store();
  const entry: StoryReply = { ...reply, id: randomUUID(), at: new Date().toISOString(), shown: false };
  await redis.hset(repliesKey, { [entry.id]: entry });
  if ((await redis.hlen(repliesKey)) > keep) {
    const oldest = (await listReplies()).slice(keep).map(({ id }) => id);
    if (oldest.length) await redis.hdel(repliesKey, ...oldest);
  }
}

/** Newest first. */
export async function listReplies(): Promise<StoryReply[]> {
  const all = await store().hgetall<Record<string, StoryReply>>(repliesKey);
  return Object.values(all ?? {}).sort((a, b) => b.at.localeCompare(a.at));
}

/** Only what the owner has chosen to show. */
export async function publicReplies(storyId: string) {
  return (await listReplies()).filter((reply) => reply.shown && reply.storyId === storyId).slice(0, 50)
    .map(({ id, name, text, at }) => ({ id, name, text, at }));
}

export async function showReply(id: string, shown: boolean) {
  const redis = store();
  const entry = await redis.hget<StoryReply>(repliesKey, id);
  if (entry) await redis.hset(repliesKey, { [id]: { ...entry, shown } });
}
export async function deleteReply(id: string) { await store().hdel(repliesKey, id); }
