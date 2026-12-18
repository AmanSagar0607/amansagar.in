export const xProfile = "https://x.com/amansagar0607";
export const xHandle = "amansagar0607";
export const defaultXPostUrl = "https://x.com/AmanSagar0607/status/2133645856712863953";

export type XPost = {
  url: string;
  text: string;
  date?: string;
  metrics?: { replies: number; reposts: number; likes: number };
};

export function validateFeaturedXPost(value: unknown) {
  if (value === undefined) return undefined;
  const post = value as Pick<XPost, "url" | "text">;
  if (!post || typeof post.url !== "string" || typeof post.text !== "string" ||
    post.url.length > 300 || post.text.length > 1500) throw new Error("Enter valid X post details.");
  const url = post.url.trim().split("?")[0].replace(/^https:\/\/(?:www\.)?twitter\.com\//i, "https://x.com/");
  if (!url && !post.text.trim()) return undefined;
  if (!/^https:\/\/x\.com\/amansagar0607\/status\/\d{1,25}$/i.test(url))
    throw new Error("Enter a post link from @amansagar0607 to display.");
  return { url, text: post.text.trim() };
}
