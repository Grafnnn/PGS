import { projectAtlasR25Response } from "@/lib/project-atlas-r25-response";
import { TROITSK_PUBLIC_PREFIX, TROITSK_PUBLIC_SLUG } from "@/lib/troitsk-atlas-links";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { slug: string; asset: string[] } }) {
  if (params.slug !== TROITSK_PUBLIC_SLUG) return new Response(null, { status: 404 });
  return projectAtlasR25Response(request, params.asset, "v12-22-5", { urlPrefix: TROITSK_PUBLIC_PREFIX });
}

export const HEAD = GET;
