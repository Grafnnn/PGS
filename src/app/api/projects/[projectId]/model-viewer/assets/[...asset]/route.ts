import { prisma } from "@/lib/prisma";
import { getProject3dModel } from "@/lib/project-3d-model";
import { projectAtlasR25Response } from "@/lib/project-atlas-r25-response";
import { requireProjectAccess } from "@/lib/project-route-guards";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request, { params }: { params: { projectId: string; asset: string[] } }) {
  const access = await requireProjectAccess(params.projectId, "view");
  if ("response" in access && access.response) {
    access.response.headers.set("Cache-Control", "private, no-store");
    return access.response;
  }
  const project = await prisma.project.findUnique({
    where: { id: params.projectId },
    select: { id: true, name: true, code: true, object: true, address: true }
  });
  const model = project && getProject3dModel(project);
  // An offline worker must not serve the protected project after a session ends.
  if (!model?.assetBaseUrl || params.asset.join("/") === "service-worker.js") {
    return new Response(null, { status: 404, headers: { "Cache-Control": "private, no-store" } });
  }
  return projectAtlasR25Response(request, params.asset, "v12-18", { urlPrefix: model.assetBaseUrl, private: true });
}

export const HEAD = GET;
