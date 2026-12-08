import { TROITSK_PUBLIC_PREFIX, TROITSK_PUBLIC_SLUG } from "@/lib/troitsk-atlas-links";

export type Project3dModel = {
  slug: string;
  title: string;
  subtitle: string;
  revision: string;
  updatedAt: string;
  disclaimer: string;
  assetPath: string;
  publicUrl: string;
  assetBaseUrl?: string;
  supportsWorkspaceMenuQuery?: boolean;
};

type ProjectIdentity = {
  id?: string | null;
  name?: string | null;
  code?: string | null;
  object?: string | null;
  address?: string | null;
};

const troitskBuilding24Model: Project3dModel = {
  slug: "troitsk-building-24-atlas-v12-18",
  title: "3D Атлас здания 24",
  subtitle: "Здание, чертежи и каталог: 2 950 типов, 10 795 элементов здания",
  revision: "V12.18",
  updatedAt: "23.10.2026",
  disclaimer: "Координационный атлас. 47 позиций без подтверждённого размещения. Армирование загружается отдельно по запросу. Не исполнительная съёмка и не утверждение рабочей документации.",
  assetPath: "src/assets/project-models/troitsk-r25v12-18",
  publicUrl: `/models/${TROITSK_PUBLIC_SLUG}#node/building`
};

const troitskPublicModel: Project3dModel = {
  ...troitskBuilding24Model,
  slug: "troitsk-building-24-atlas-v12-22-5",
  revision: "V12.22.5",
  updatedAt: "27.11.2026",
  assetPath: "src/assets/project-models/troitsk-r25v12-22-5",
  assetBaseUrl: TROITSK_PUBLIC_PREFIX,
  supportsWorkspaceMenuQuery: true
};

const TROITSK_PROJECT_ID = "cmteg9g33000for4oc06rko5a";

const dou200Model: Project3dModel = {
  slug: "dou200-atlas-r1-27",
  title: "3D Атлас ДОУ 200 мест",
  subtitle: "Здание, чертежи и каталог: 5 954 карточки, 15 726 тел в мире",
  revision: "R1.27",
  updatedAt: "15.10.2026",
  disclaimer: "Координационный атлас-кандидат. Статусы неподтверждённой геометрии, неполных данных и конфликтов сохранены. Не инженерная приёмка и не утверждение рабочей документации.",
  assetPath: "src/assets/project-models/dou200-r1-27",
  assetBaseUrl: "/model-assets/dou200-r1-27/",
  publicUrl: "/models/dou200#node/building"
};

const zagoryankaModel: Project3dModel = {
  slug: "zagoryanka-1500-atlas-r1-0",
  title: "3D Атлас Загорянка",
  subtitle: "Коллектор Ø1500 · К26–К25: 99 записей реестра, 34 тела модели",
  revision: "R1.0",
  updatedAt: "19.11.2026",
  disclaimer: "Развёрнутый продольный профиль. Плановое положение трассы и колодцев не подтверждено. Локальные тела и позиции только в реестре сохранены. Не исполнительная съёмка и не инженерная приёмка.",
  assetPath: "src/assets/project-models/zagoryanka-1500-r1-0",
  assetBaseUrl: "/model-assets/zagoryanka-1500-r1-0/",
  publicUrl: "/models/zagoryanka-1500#node/building"
};

const ZAGORYANKA_PROJECT_ID = "cmwpge82t0002nqot69h6io2y";

export function getProjectAtlasUrl(projectId: string): string | null {
  return projectId === ZAGORYANKA_PROJECT_ID ? zagoryankaModel.publicUrl : null;
}

const goluboeModel: Project3dModel = {
  slug: "goluboe-vodovod-atlas-r1-18-5",
  title: "3D Атлас Голубое",
  subtitle: "Водовод до ВЗУ: 396 записей реестра, 244 элемента сцены, 6 PDF",
  revision: "R1.18.5",
  updatedAt: "27.11.2026",
  disclaimer: "Модель по ПД 19/26-2026. Расхождения со ЗнП № 10 сохранены в замечаниях и заключении; оригинал ЗнП не входит в пакет. Не инженерная приёмка и не исполнительная съёмка.",
  assetPath: "src/assets/project-models/goluboe-vodovod-r1-18-5",
  assetBaseUrl: "/model-assets/goluboe-vodovod-r1-18-5/",
  supportsWorkspaceMenuQuery: true,
  publicUrl: "/models/goluboe-vodovod#node/building"
};

const goluboeFieldPilot: Project3dModel = {
  ...goluboeModel,
  slug: "goluboe-vodovod-field-pilot",
  title: "3D Атлас Голубое · полевой пилот",
  subtitle: "Полевой комплект водовода, ПК0+00 – ПК0+45",
  publicUrl: "/models/goluboe-vodovod-field-pilot"
};

const stolarnyModel: Project3dModel = {
  slug: "stolarny",
  title: "3D Атлас «Столярный»",
  subtitle: "Модель, каталог и 21 альбом чертежей",
  revision: "R0.4.1",
  updatedAt: "25.11.2026",
  disclaimer: "Координационный атлас. Не инженерная приёмка и не исполнительная документация.",
  assetPath: "src/assets/project-models/stolarny-r0-4-1",
  assetBaseUrl: "/model-assets/stolarny-r0-4-1/",
  publicUrl: "/models/stolarny"
};

const factoryModel: Project3dModel = {
  slug: "proizvodstvenny-korpus",
  title: "3D Атлас «Производственный корпус»",
  subtitle: "Модель, каталог и 69 альбомов чертежей",
  revision: "R1.4.1",
  updatedAt: "29.11.2026",
  disclaimer: "Координационный атлас. Не инженерная приёмка и не исполнительная документация.",
  assetPath: "src/assets/project-models/proizvodstvenny-korpus-r1-4-1",
  assetBaseUrl: "/model-assets/proizvodstvenny-korpus-r1-4-1/",
  publicUrl: "/models/proizvodstvenny-korpus"
};

const barashiModel: Project3dModel = {
  slug: "barashi",
  title: "3D Атлас церкви Воскресения в Барашах",
  subtitle: "Исторический облик, проектные решения и убранство храма",
  revision: "R1.3.42",
  updatedAt: "02.12.2026",
  disclaimer: "Изучение памятника по обмерам, сканам и архивам. Варианты реставрации требуют отдельного согласования.",
  assetPath: "src/assets/project-models/barashi-r1-3-42",
  assetBaseUrl: "/model-assets/barashi-r1-3-42/",
  publicUrl: "/models/barashi"
};

const barashiPanikadiloModel: Project3dModel = {
  slug: "barashi-panikadilo",
  title: "3D Атлас паникадила У-32",
  subtitle: "Церковь Воскресения в Барашах · Верхний храм",
  revision: "БАР-04-99.3",
  updatedAt: "03.12.2026",
  disclaimer: "Рабочая редакция для инженерной проверки, обмера и образцов.",
  assetPath: "src/assets/project-models/barashi-panikadilo-99-3-touch1",
  assetBaseUrl: "/model-assets/barashi-panikadilo-99-3-touch1/",
  publicUrl: "/models/barashi-panikadilo"
};

const barashiPanikadiloHistory: Project3dModel = {
  slug: "barashi-panikadilo-history",
  title: "Исторический облик паникадила У-32",
  subtitle: "Церковь Воскресения в Барашах · реконструкция по снимкам 1929 года",
  revision: "Исторический облик R3.2 · 05.12.2026",
  updatedAt: "05.12.2026",
  disclaimer: "Реконструкция по фотографиям и описи, не обмерная или монтажная модель.",
  assetPath: "src/assets/project-models/barashi-panikadilo-history-r3-2",
  assetBaseUrl: "/model-assets/barashi-panikadilo-history-r3-2/",
  publicUrl: "/models/barashi-panikadilo-history"
};

const kislovskyModel: Project3dModel = {
  slug: "kislovsky",
  title: "3D Атлас — Кисловский",
  subtitle: "Малый Кисловский переулок, д. 9, стр. 1",
  revision: "46",
  updatedAt: "06.12.2026",
  disclaimer: "Координационный атлас. Не утверждение рабочей документации и не исполнительная съёмка.",
  assetPath: "src/assets/project-models/kislovsky-v46",
  assetBaseUrl: "/model-assets/kislovsky-v46/",
  supportsWorkspaceMenuQuery: true,
  publicUrl: "/models/kislovsky"
};

// Explicit publication allowlist. Never resolve arbitrary project IDs on a public route.
export function getPublicProject3dModel(slug: string): Project3dModel | null {
  if (slug === TROITSK_PUBLIC_SLUG) return troitskPublicModel;
  if (slug === "dou200") return dou200Model;
  if (slug === "zagoryanka-1500") return zagoryankaModel;
  if (slug === "goluboe-vodovod") return goluboeModel;
  if (slug === goluboeFieldPilot.slug) return goluboeFieldPilot;
  if (slug === stolarnyModel.slug) return stolarnyModel;
  if (slug === factoryModel.slug) return factoryModel;
  if (slug === kislovskyModel.slug) return kislovskyModel;
  if (slug === barashiModel.slug) return barashiModel;
  if (slug === barashiPanikadiloModel.slug) return barashiPanikadiloModel;
  if (slug === barashiPanikadiloHistory.slug) return barashiPanikadiloHistory;
  return null;
}

function normalizeProjectIdentity(project: ProjectIdentity) {
  return [project.name, project.code, project.object, project.address]
    .filter(Boolean)
    .join(" ")
    .toLocaleLowerCase("ru-RU")
    .replace(/ё/g, "е");
}

export function getProject3dModel(project: ProjectIdentity): Project3dModel | null {
  const identity = normalizeProjectIdentity(project);
  const matchesTroitsk = project.id === TROITSK_PROJECT_ID ||
    (identity.includes("троицк") && (identity.includes("здание 24") || identity.includes("кровл")));
  if (!matchesTroitsk) return null;
  return project.id ? {
    ...troitskBuilding24Model,
    assetBaseUrl: project3dModelViewerUrl(project.id) + "/assets/"
  } : troitskBuilding24Model;
}

export function project3dModelViewerUrl(projectId: string, revision?: string) {
  const url = `/api/projects/${encodeURIComponent(projectId)}/model-viewer`;
  return revision ? `${url}?v=${encodeURIComponent(revision)}` : url;
}

export function getProject3dPresentation(project: ProjectIdentity) {
  const model = getProject3dModel(project);
  if (model && project.id) return {
    model,
    url: `${project3dModelViewerUrl(project.id, model.revision)}&embed=monolith-v1#node/building`,
    isPreview: false
  };
  // The existing local showcase is explicitly separate from the demo object's data.
  if (process.env.NODE_ENV === "development" && project.id === "project-demo") return {
    model: troitskBuilding24Model,
    url: "/design-contest/model?embed=monolith-v1#module=master&view=overview",
    isPreview: true
  };
  return null;
}
