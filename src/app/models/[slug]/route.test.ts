import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ readFile: vi.fn(), access: vi.fn(), find: vi.fn() }));
vi.mock("node:fs/promises", () => ({ readFile: mocks.readFile }));
vi.mock("@/lib/project-route-guards", () => ({ requireProjectAccess: mocks.access }));
vi.mock("@/lib/prisma", () => ({ prisma: { project: { findUnique: mocks.find } } }));
import { GET } from "./route";
import { GET as privateGET } from "@/app/api/projects/[projectId]/model-viewer/route";
import * as projectModels from "@/lib/project-3d-model";
import { TROITSK_PUBLIC_PREFIX, TROITSK_PUBLIC_SLUG, TROITSK_RETIRED_SHARE_SLUG } from "@/lib/troitsk-atlas-links";

const nextGoluboe = "/model-assets/goluboe-vodovod-r1-18-5/";
const nextTroitsk = TROITSK_PUBLIC_PREFIX;
const goluboeIndex = nextGoluboe + "index.html";

async function workspaceRedirect(slug: string, params: string, fixturePrefix?: string, enabled = true) {
  const model = projectModels.getPublicProject3dModel(slug);
  const spy = model && fixturePrefix
    ? vi.spyOn(projectModels, "getPublicProject3dModel").mockReturnValue({
      ...model, assetBaseUrl: fixturePrefix, supportsWorkspaceMenuQuery: enabled
    })
    : undefined;
  try {
    return await GET(new Request(`https://pgs.local/models/${slug}?${params}`), { params: { slug } });
  } finally {
    spy?.mockRestore();
  }
}

describe("Public Barashi restoration release", () => {
  it("publishes the historical reconstruction under a separate anonymous alias", async () => {
    const slug = "barashi-panikadilo-history";
    const response = await GET(new Request("https://pgs.local/models/" + slug), { params: { slug } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/model-assets/barashi-panikadilo-history-r3-2/index.html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("set-cookie")).toBe(false);
  });

  it("publishes the panikadilo independently of the temple", async () => {
    const slug = "barashi-panikadilo";
    const response = await GET(new Request("https://pgs.local/models/" + slug), { params: { slug } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/model-assets/barashi-panikadilo-99-3-touch1/index.html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("set-cookie")).toBe(false);
  });

  it("redirects to the pinned edition without a session", async () => {
    const response = await GET(new Request("https://pgs.local/models/barashi"), { params: { slug: "barashi" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/model-assets/barashi-r1-3-42/index.html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("set-cookie")).toBe(false);
  });
});

describe("Atlas workspace menu deep links", () => {
  it("routes the anonymous Kislovsky URL to release 46 and preserves the workspace", async () => {
    const response = await workspaceRedirect("kislovsky", "aws=registry&awsTab=specification&next=elsewhere");
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/model-assets/kislovsky-v46/index.html?aws=registry&awsTab=specification");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("set-cookie")).toBe(false);
  });

  it.each([
    ["goluboe-vodovod", "/model-assets/goluboe-vodovod-r1-17-2/"],
    ["goluboe-vodovod-field-pilot", "/model-assets/goluboe-vodovod-r1-17-2/"],
    [TROITSK_PUBLIC_SLUG, "/model-assets/troitsk-r25v12-21/"]
  ])("drops new parameters on the pre-workspace release of %s", async (slug, prefix) => {
    const response = await workspaceRedirect(slug, "aws=registry&awsTab=elements", prefix, false);
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(prefix + "index.html");
  });

  it.each([
    ["goluboe-vodovod", nextGoluboe],
    ["goluboe-vodovod-field-pilot", nextGoluboe],
    [TROITSK_PUBLIC_SLUG, nextTroitsk]
  ])("forwards only approved menu panels and tabs on an opted-in %s", async (slug, prefix) => {
    for (const workspace of ["plans", "drawings", "registry"]) {
      const response = await workspaceRedirect(slug, `aws=${workspace}&next=https://elsewhere.test`);
      expect(response.status).toBe(307);
      expect(response.headers.get("location")).toBe(`${prefix}index.html?aws=${workspace}`);
    }
    for (const tab of ["elements", "specification", "remarks"]) {
      const response = await workspaceRedirect(slug, `aws=registry&awsTab=${tab}`);
      expect(response.headers.get("location")).toBe(`${prefix}index.html?aws=registry&awsTab=${tab}`);
    }
  });

  it.each([
    ["awsTab=elements", ""],
    ["aws=unknown&awsTab=remarks", ""],
    ["aws=https%3A%2F%2Felsewhere.test&awsTab=remarks", ""],
    ["aws=Registry&awsTab=remarks", ""],
    ["aws=plans&awsTab=remarks", "?aws=plans"],
    ["aws=drawings&awsTab=elements", "?aws=drawings"],
    ["aws=registry&awsTab=unknown", "?aws=registry"],
    ["aws=registry&awsTab=..%2Fspecification", "?aws=registry"]
  ])("rejects unsupported or misplaced menu values: %s", async (query, search) => {
    const response = await workspaceRedirect(TROITSK_PUBLIC_SLUG, query);
    expect(response.headers.get("location")).toBe(`${nextTroitsk}index.html${search}`);
  });

  it("retains the field pilot query and leaves the fragment for the browser", async () => {
    const response = await workspaceRedirect("goluboe-vodovod-field-pilot",
      "field=1&pk=21.5&pdPlan=1&pdLocate=kv1&pdCard=1&aws=registry&awsTab=specification#node/building");
    expect(response.headers.get("location")).toBe(
      `${nextGoluboe}index.html?pdPlan=1&pdLocate=kv1&pdCard=1&field=1&pk=21.5&aws=registry&awsTab=specification`
    );
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("retains the public Troitsk embed when opening a workspace panel", async () => {
    const response = await workspaceRedirect(TROITSK_PUBLIC_SLUG,
      "embed=monolith-v1&aws=drawings#node/building");
    expect(response.headers.get("location")).toBe(`${nextTroitsk}index.html?embed=monolith-v1&aws=drawings`);
  });

  it("does not forward any workspace parameters through another public alias", async () => {
    const prefix = "/model-assets/dou200-r1-27/";
    const response = await workspaceRedirect("dou200", "aws=registry&awsTab=elements", prefix);
    expect(response.headers.get("location")).toBe(prefix + "index.html");
  });
});

describe("Atlas V11 publication", () => {
  beforeEach(() => vi.clearAllMocks());
  it("opens only the new public alias without sessions or project lookups", async () => {
    const response = await GET(new Request("https://pgs.local/models/" + TROITSK_PUBLIC_SLUG), { params: { slug: TROITSK_PUBLIC_SLUG } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(nextTroitsk + "index.html");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.readFile).not.toHaveBeenCalled();
  });
  it.each(["GET", "HEAD"])("retires the old public share instead of disclosing the new address (%s)", async (method) => {
    const response = await GET(new Request("https://pgs.local/models/" + TROITSK_RETIRED_SHARE_SLUG + "?embed=monolith-v1", { method }),
      { params: { slug: TROITSK_RETIRED_SHARE_SLUG } });
    expect(response.status).toBe(410);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(response.headers.has("location")).toBe(false);
    expect(mocks.access).not.toHaveBeenCalled();
  });
  it("retains public Troitsk embed without changing the protected release", async () => {
    const response = await GET(new Request(`https://pgs.local/models/${TROITSK_PUBLIC_SLUG}?embed=monolith-v1#node/building`), { params: { slug: TROITSK_PUBLIC_SLUG } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(nextTroitsk + "index.html?embed=monolith-v1");
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
  });
  it("publishes DOU200 under its own anonymous alias without changing Troitsk", async () => {
    const response = await GET(new Request("https://pgs.local/models/dou200"), { params: { slug: "dou200" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/model-assets/dou200-r1-27/index.html");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.readFile).not.toHaveBeenCalled();
  });
  it("publishes Zagoryanka separately without project access or database reads", async () => {
    const response = await GET(new Request("https://pgs.local/models/zagoryanka-1500"), { params: { slug: "zagoryanka-1500" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/model-assets/zagoryanka-1500-r1-0/index.html");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.readFile).not.toHaveBeenCalled();
  });
  it("publishes Goluboe without project access or database reads", async () => {
    const response = await GET(new Request("https://pgs.local/models/goluboe-vodovod"), { params: { slug: "goluboe-vodovod" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(goluboeIndex);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
    expect(mocks.readFile).not.toHaveBeenCalled();
  });
  it.each(["kv1", "up1", "vzu"])("retains the allowlisted Goluboe view %s on the permanent alias", async (view) => {
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?pdExc=${view}&pdCard=1&next=https://elsewhere.test`), { params: { slug: "goluboe-vodovod" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${goluboeIndex}?pdExc=${view}&pdCard=1`);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
  });
  it.each(["kv1", "up1", "vzu"])("retains the safe general-scene locate flag %s", async (view) => {
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?pdLocate=${view}&next=https://elsewhere.test`), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(`${goluboeIndex}?pdLocate=${view}`);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
  });
  it.each(["goluboe-vodovod", "goluboe-vodovod-field-pilot"])("opens the KV-1 reinforcement view from %s", async (slug) => {
    const response = await GET(new Request(`https://pgs.local/models/${slug}?pdLocate=kv1&pdCard=1&next=https://elsewhere.test`), { params: { slug } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${goluboeIndex}?pdLocate=kv1&pdCard=1`);
  });
  it.each([
    ["pdCard=1", ""], ["pdLocate=kv1&pdCard=0", "?pdLocate=kv1"],
    ["pdLocate=up1&pdCard=1", "?pdLocate=up1"], ["pdLocate=vzu&pdCard=1", "?pdLocate=vzu"]
  ])("strips a card flag outside the KV-1 reinforcement view: %s", async (query, expected) => {
    const slug = "goluboe-vodovod";
    const response = await GET(new Request(`https://pgs.local/models/${slug}?${query}`), { params: { slug } });
    expect(response.headers.get("location")).toBe(goluboeIndex + expected);
  });
  it("keeps well-part selection scoped to the immutable assets", async () => {
    const slug = "goluboe-vodovod";
    const response = await GET(new Request(`https://pgs.local/models/${slug}?pdLocate=kv1&pdCard=1&pdWellPart=NET-GOL-WELL-SLEEVES`), { params: { slug } });
    expect(response.headers.get("location")).toBe(goluboeIndex + "?pdLocate=kv1&pdCard=1");
  });
  it.each(["other", "https://elsewhere.test", "../.env"])("rejects an unknown general-scene locate value %s", async (value) => {
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?pdLocate=${encodeURIComponent(value)}&pdCard=1`), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(goluboeIndex);
  });
  it.each([TROITSK_PUBLIC_SLUG, "dou200", "zagoryanka-1500"])("does not retain Goluboe locate flags on %s", async (slug) => {
    const response = await GET(new Request(`https://pgs.local/models/${slug}?pdLocate=up1&pdSoil=1&pdExc=kv1&pdProfile=1&pdFrom=0&pdTo=45`), { params: { slug } });
    expect(response.headers.get("location")).not.toContain("?");
  });
  it("retains only the safe Goluboe plan flag and rejects an unknown excavation", async () => {
    const response = await GET(new Request("https://pgs.local/models/goluboe-vodovod?pdExc=other&pdCard=1&pdPlan=1&next=https://elsewhere.test"), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(goluboeIndex + "?pdPlan=1");
  });
  it("retains the soil overlay only for the general-scene UP-1 focus", async () => {
    const response = await GET(new Request("https://pgs.local/models/goluboe-vodovod?pdLocate=up1&pdSoil=1&next=https://elsewhere.test"), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(goluboeIndex + "?pdLocate=up1&pdSoil=1");
  });
  it.each(["pdSoil=1", "pdLocate=kv1&pdSoil=1", "pdLocate=vzu&pdSoil=1", "pdExc=up1&pdSoil=1", "pdLocate=other&pdSoil=1", "pdLocate=up1&pdSoil=0", "pdLocate=up1&pdSoil=https://elsewhere.test"])("rejects unsupported soil context: %s", async (query) => {
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?${query}`), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).not.toContain("pdSoil");
  });
  it.each(["other-project", "cmteg9g33000for4oc06rko5a", "..", "%2e%2e", "troitsk-building-24/../../.env"])("rejects unpublished identifiers: %s", async (slug) => {
    expect((await GET(new Request("https://pgs.local/models/invalid"), { params: { slug } })).status).toBe(404);
  });
  it.each([
    ["0", "400", "0", "400"], ["0", "45", "0", "45"],
    ["20,5", "45", "20.5", "45"], ["10.125", "35.250", "10.125", "35.25"],
    ["0", "0,001", "0", "0.001"], [" 020,500 ", "045", "20.5", "45"]
  ])("retains a bounded profile deep link %s-%s with normalized distances", async (from, to, expectedFrom, expectedTo) => {
    const query = new URLSearchParams({ pdProfile: "1", pdFrom: from, pdTo: to, next: "https://elsewhere.test" });
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?${query}`), { params: { slug: "goluboe-vodovod" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${goluboeIndex}?pdProfile=1&pdFrom=${expectedFrom}&pdTo=${expectedTo}`);
    expect(mocks.access).not.toHaveBeenCalled();
    expect(mocks.find).not.toHaveBeenCalled();
  });
  it.each([
    ["45", "20"], ["20", "20"], ["400", "401"], ["-1", "45"],
    ["0", "400.001"], ["0", "NaN"], ["1e1", "45"], ["0", "Infinity"],
    ["0", "https://elsewhere.test"], ["0", ""], ["", "45"], ["0.0001", "45"], [".5", "45"]
  ])("drops both malformed profile boundaries %s-%s, retaining only enabled mode", async (from, to) => {
    const query = new URLSearchParams({ pdProfile: "1", pdFrom: from, pdTo: to });
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?${query}`), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(goluboeIndex + "?pdProfile=1");
  });
  it.each(["", "0", "other"])("does not retain distances without the exact profile flag %s", async (flag) => {
    const response = await GET(new Request(`https://pgs.local/models/goluboe-vodovod?pdProfile=${flag}&pdFrom=0&pdTo=45`), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(goluboeIndex);
  });
  it("preserves previously allowlisted soil and locate flags alongside profile mode", async () => {
    const response = await GET(new Request("https://pgs.local/models/goluboe-vodovod?pdLocate=up1&pdSoil=1&pdProfile=1&pdFrom=0&pdTo=45"), { params: { slug: "goluboe-vodovod" } });
    expect(response.headers.get("location")).toBe(goluboeIndex + "?pdLocate=up1&pdSoil=1&pdProfile=1&pdFrom=0&pdTo=45");
  });
  it("keeps the supported query without replacing the browser fragment", async () => {
    const response = await GET(new Request("https://pgs.local/models/goluboe-vodovod?pdPlan=1#node/building"), { params: { slug: "goluboe-vodovod" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(goluboeIndex + "?pdPlan=1");
    expect(response.headers.get("cache-control")).toBe("no-store");
  });
  it.each([401, 403])("keeps private project viewer protected: %s", async (status) => {
    mocks.access.mockResolvedValue({ response: new Response("Denied", { status }) });
    const response = await privateGET(new Request("https://pgs.local/api/model?embed=monolith-v1&aws=registry&awsTab=elements"), { params: { projectId: "cmteg9g33000for4oc06rko5a" } });
    expect(response.status).toBe(status);
    expect(response.headers.has("location")).toBe(false);
    expect(mocks.find).not.toHaveBeenCalled();
  });
  it("opens the same release after project authorization and preserves embed mode", async () => {
    mocks.access.mockResolvedValue({ user: { id: "user-1" } });
    mocks.find.mockResolvedValue({ id: "cmteg9g33000for4oc06rko5a" });
    const response = await privateGET(new Request("https://pgs.local/api/model?embed=monolith-v1&aws=registry&awsTab=elements"), { params: { projectId: "cmteg9g33000for4oc06rko5a" } });
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("/api/projects/cmteg9g33000for4oc06rko5a/model-viewer/assets/index.html?embed=monolith-v1");
    expect(mocks.access).toHaveBeenCalledWith("cmteg9g33000for4oc06rko5a", "view");
  });
});
