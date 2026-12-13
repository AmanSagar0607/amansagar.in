import { getRegistryItem, registryFilename, registrySources } from "@/lib/component-registry";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return registrySources.map((source) => ({ item: registryFilename(source) }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ item: string }> }) {
  const { item } = await params;
  const registryItem = await getRegistryItem(item);
  return registryItem ? Response.json(registryItem) : new Response(null, { status: 404 });
}
