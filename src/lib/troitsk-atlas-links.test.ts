import { beforeEach, describe, expect, it, vi } from "vitest";
import { GET as privateAsset, HEAD as privateHead } from "@/app/api/projects/[projectId]/model-viewer/assets/[...asset]/route";
import { GET as publicAsset, HEAD as publicHead } from "@/app/models/[slug]/[...asset]/route";
import { TROITSK_PUBLIC_PREFIX, TROITSK_PUBLIC_SLUG, TROITSK_RETIRED_SHARE_SLUG } from "./troitsk-atlas-links";

const mocks = vi.hoisted(() => ({ access: vi.fn(), project: vi.fn() }));
vi.mock("@/lib/project-route-guards", () => ({ requireProjectAccess: mocks.access }));
vi.mock("@/lib/prisma", () => ({ prisma: { project: { findUnique: mocks.project } } }));

const projectId = "cmteg9g33000for4oc06rko5a";
const privatePrefix = `/api/projects/${projectId}/model-viewer/assets/`;
const request = (path: string, init?: RequestInit) => new Request("https://pgs.local" + path, init);

describe("Troitsk Atlas link rotation", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mocks.access.mockResolvedValue({ user: { id: "viewer" } });
    mocks.project.mockResolvedValue({ id: projectId });
  });

  it("serves the current packaged version and scopes its worker to the new address", async () => {
    const get = (asset: string, method = "GET") => publicAsset(request(TROITSK_PUBLIC_PREFIX + asset, { method }), {
      params: { slug: TROITSK_PUBLIC_SLUG, asset: asset.split("/") }
    });
    const page = await get("index.html", "HEAD");
    expect(page.status).toBe(200);
    expect(page.headers.get("content-security-policy")).toContain("https://pgs.local" + TROITSK_PUBLIC_PREFIX);
    expect(page.headers.get("content-security-policy")).not.toContain("/model-assets/troitsk-");
    const worker = await get("service-worker.js", "HEAD");
    expect(worker.headers.get("service-worker-allowed")).toBe(TROITSK_PUBLIC_PREFIX);
    const release = await get("CURRENT_RELEASE.json");
    expect(release.status).toBe(200);
    expect(await release.json()).toMatchObject({ release: "V12_22_5" });
    expect((await get("ids/pickId_journal.jsonl")).status).toBe(404);
    expect(mocks.access).not.toHaveBeenCalled();
  });

  it("keeps PDF range responses and does not serve assets under the old share or another slug", async () => {
    const pdf = "albums/AS2_last_full.pdf";
    const ranged = await publicAsset(request(TROITSK_PUBLIC_PREFIX + pdf, { headers: { Range: "bytes=0-4" } }), {
      params: { slug: TROITSK_PUBLIC_SLUG, asset: pdf.split("/") }
    });
    expect(ranged.status).toBe(206);
    expect(await ranged.text()).toBe("%PDF-");
    for (const slug of [TROITSK_RETIRED_SHARE_SLUG, "kislovsky"]) {
      const blocked = await publicHead(request(`/models/${slug}/${pdf}`, { method: "HEAD" }), {
        params: { slug, asset: pdf.split("/") }
      });
      expect(blocked.status).toBe(404);
    }
  });

  it.each([401, 403])("checks protected files before metadata and bytes (%s)", async (status) => {
    mocks.access.mockResolvedValue({ response: new Response(null, { status }) });
    const result = await privateHead(request(privatePrefix + "index.html", { method: "HEAD" }), {
      params: { projectId, asset: ["index.html"] }
    });
    expect(result.status).toBe(status);
    expect(result.headers.get("cache-control")).toBe("private, no-store");
    expect(mocks.project).not.toHaveBeenCalled();
  });

  it("serves the prior in-project model only after project access, without public caching or a worker", async () => {
    const page = await privateHead(request(privatePrefix + "index.html", { method: "HEAD" }), {
      params: { projectId, asset: ["index.html"] }
    });
    expect(page.status).toBe(200);
    expect(mocks.access).toHaveBeenCalledWith(projectId, "view");
    expect(page.headers.get("cache-control")).toBe("private, no-store");
    expect(page.headers.get("content-security-policy")).toContain("https://pgs.local" + privatePrefix);
    expect(page.headers.get("access-control-allow-origin")).toBeNull();
    const worker = await privateAsset(request(privatePrefix + "service-worker.js"), {
      params: { projectId, asset: ["service-worker.js"] }
    });
    expect(worker.status).toBe(404);
    mocks.project.mockResolvedValue({ id: "other-id", name: "Other project" });
    const other = await privateHead(request(privatePrefix + "index.html", { method: "HEAD" }), {
      params: { projectId: "other-id", asset: ["index.html"] }
    });
    expect(other.status).toBe(404);
  });
});
