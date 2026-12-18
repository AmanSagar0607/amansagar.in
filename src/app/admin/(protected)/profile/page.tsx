import { adminPageContext } from "@/lib/admin/admin-page-context";
import Link from "next/link";

export default async function ProfilePage() {
  const { identity } = await adminPageContext();
  return (
    <section className="max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold">Profile</h1>
      <p className="text-muted-foreground text-sm">
        Signed in as {identity.email || "Administrator"}.
      </p>
      <div className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-sm">
        <h2 className="font-semibold">Portfolio profile</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Edit your public name, photo, bio, location, and availability in Settings.</p>
        <Link href="/admin/settings" className="mt-4 inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium hover:bg-white/10 focus-visible:outline-2">Open profile settings →</Link>
      </div>
    </section>
  );
}
