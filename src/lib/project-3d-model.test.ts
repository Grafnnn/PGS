import { afterEach, describe, expect, it, vi } from "vitest";
import { getProject3dModel, getPublicProject3dModel, getProject3dPresentation, project3dModelViewerUrl } from "@/lib/project-3d-model";
import { TROITSK_PUBLIC_PREFIX, TROITSK_PUBLIC_SLUG, TROITSK_RETIRED_SHARE_SLUG } from "./troitsk-atlas-links";

afterEach(() => vi.unstubAllEnvs());

describe("project 3D model registry", () => {
  it("keeps the public Troitsk release separate from the in-project viewer", () => {
    expect(getProject3dModel({ id: "cmteg9g33000for4oc06rko5a" })).toMatchObject({ revision: "V12.18", slug: "troitsk-building-24-atlas-v12-18", assetBaseUrl: "/api/projects/cmteg9g33000for4oc06rko5a/model-viewer/assets/" });
    expect(getPublicProject3dModel(TROITSK_PUBLIC_SLUG)).toMatchObject({ revision: "V12.22.5", assetBaseUrl: TROITSK_PUBLIC_PREFIX });
    expect(getPublicProject3dModel(TROITSK_PUBLIC_SLUG)?.publicUrl).toBe(`/models/${TROITSK_PUBLIC_SLUG}#node/building`);
    expect(getPublicProject3dModel(TROITSK_RETIRED_SHARE_SLUG)).toBeNull();
    expect(getPublicProject3dModel("cmteg9g33000for4oc06rko5a")).toBeNull();
  });

  it("recognizes a recreated Troitsk building project but not unrelated projects", () => {
    expect(getProject3dModel({ id: "new-id", name: "Троицк", object: "Ремонт кровли здания 24" })).not.toBeNull();
    expect(getProject3dModel({ id: "other", name: "Склад", object: "Капитальный ремонт" })).toBeNull();
  });

  it("encodes project identifiers in the protected viewer URL", () => {
    expect(project3dModelViewerUrl("project / 24")).toBe("/api/projects/project%20%2F%2024/model-viewer");
  });

  it("invalidates a previously cached model when its revision changes", () => {
    expect(project3dModelViewerUrl("project-24", "R06")).toBe("/api/projects/project-24/model-viewer?v=R06");
    expect(project3dModelViewerUrl("project-24", "R06 / test")).toContain("?v=R06%20%2F%20test");
  });
});

describe("project 3D presentation", () => {
  it("keeps actual project models on the authenticated API even in development", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(getProject3dPresentation({ id: "cmteg9g33000for4oc06rko5a" })).toMatchObject({
      url: "/api/projects/cmteg9g33000for4oc06rko5a/model-viewer?v=V12.18&embed=monolith-v1#node/building",
      isPreview: false
    });
  });

  it("labels the local demo showcase separately without assigning it to the demo project", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(getProject3dModel({ id: "project-demo" })).toBeNull();
    expect(getProject3dPresentation({ id: "project-demo" })).toMatchObject({
      url: "/design-contest/model?embed=monolith-v1#module=master&view=overview",
      isPreview: true,
      model: { slug: "troitsk-building-24-atlas-v12-18" }
    });
    expect(getProject3dPresentation({ id: "unrelated-project" })).toBeNull();
  });

  it("does not expose a showcase fallback outside development", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(getProject3dPresentation({ id: "project-demo" })).toBeNull();
    expect(getProject3dPresentation({ id: "unrelated-project" })).toBeNull();
    vi.stubEnv("NODE_ENV", "test");
    expect(getProject3dPresentation({ id: "project-demo" })).toBeNull();
  });
});
