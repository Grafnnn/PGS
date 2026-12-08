import { getPublicProject3dModel } from "@/lib/project-3d-model";
import { projectModelResponse } from "@/lib/project-model-response";
import { TROITSK_PUBLIC_SLUG, TROITSK_RETIRED_SHARE_SLUG } from "@/lib/troitsk-atlas-links";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function station(value: string | null): number {
  const text = value?.trim() ?? "";
  return /^\d+(?:[.,]\d{1,3})?$/.test(text) ? Number(text.replace(",", ".")) : NaN;
}

function appendFieldPilotParams(input: URLSearchParams, target: URLSearchParams) {
  if (input.get("field") === "1") {
    target.set("field", "1");
    if (input.get("xing") === "xing-v-st-200") target.set("xing", "xing-v-st-200");
    else {
      const pk = station(input.get("pk"));
      if (pk >= 0 && pk <= 45) target.set("pk", String(pk));
    }
  }
  const pk = station(input.get("pdFieldPk"));
  if (pk >= 0 && pk <= 45) {
    target.set("pdFieldPk", String(pk));
    if (input.get("pdFieldMeasure") === "invert" && input.get("pdFieldEdition") === "R1.2-field-1") {
      target.set("pdFieldMeasure", "invert");
      target.set("pdFieldEdition", "R1.2-field-1");
    }
  }
}

function appendWorkspaceMenuParams(input: URLSearchParams, target: URLSearchParams) {
  const workspace = input.get("aws");
  if (workspace !== "plans" && workspace !== "drawings" && workspace !== "registry") return;
  target.set("aws", workspace);
  if (workspace !== "registry") return;
  const tab = input.get("awsTab");
  if (tab === "elements" || tab === "specification" || tab === "remarks") target.set("awsTab", tab);
}

export async function GET(request: Request, { params }: { params: { slug: string } }) {
  if (params.slug === TROITSK_RETIRED_SHARE_SLUG) {
    return new Response(request.method === "HEAD" ? null : "This Atlas link has been retired.", {
      status: 410, headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" }
    });
  }
  const model = getPublicProject3dModel(params.slug);
  if (!model) return new Response("3D model not found", { status: 404 });
  const response = await projectModelResponse(request, model, "public");
  if (response.status !== 307) return response;
  const fieldPilot = params.slug === "goluboe-vodovod-field-pilot";
  const goluboe = params.slug === "goluboe-vodovod" || fieldPilot;
  const workspaceMenu = model.supportsWorkspaceMenuQuery &&
    (goluboe || params.slug === TROITSK_PUBLIC_SLUG || params.slug === "kislovsky");
  if (!goluboe && !workspaceMenu) return response;

  const input = new URL(request.url);
  const target = new URL(response.headers.get("location")!, input.origin);
  if (goluboe) {
    const excavation = input.searchParams.get("pdExc");
    if (excavation && ["kv1", "up1", "vzu"].includes(excavation)) {
      target.searchParams.set("pdExc", excavation);
      if (input.searchParams.get("pdCard") === "1") target.searchParams.set("pdCard", "1");
    }
    if (input.searchParams.get("pdPlan") === "1") target.searchParams.set("pdPlan", "1");
    const locate = input.searchParams.get("pdLocate");
    if (locate && ["kv1", "up1", "vzu"].includes(locate)) {
      target.searchParams.set("pdLocate", locate);
      if (locate === "kv1" && input.searchParams.get("pdCard") === "1") target.searchParams.set("pdCard", "1");
    }
    if (locate === "up1" && input.searchParams.get("pdSoil") === "1") target.searchParams.set("pdSoil", "1");
    if (input.searchParams.get("pdProfile") === "1") {
      target.searchParams.set("pdProfile", "1");
      const [from, to] = ["pdFrom", "pdTo"].map(name => station(input.searchParams.get(name)));
      if (Number.isFinite(from) && Number.isFinite(to) && from >= 0 && from < to && to <= 400) {
        target.searchParams.set("pdFrom", String(from));
        target.searchParams.set("pdTo", String(to));
      }
    }
    if (fieldPilot) appendFieldPilotParams(input.searchParams, target.searchParams);
  }
  if (workspaceMenu) appendWorkspaceMenuParams(input.searchParams, target.searchParams);
  // A Location without a fragment lets the browser keep the original one.
  response.headers.set("location", target.pathname + target.search);
  return response;
}
