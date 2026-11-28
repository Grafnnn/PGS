(() => {
  "use strict";

  const empty = () => ({
    groupId: null,
    hostId: null,
    loading: false,
    bounds: null,
    meshId: null,
    triangles: 0,
    concreteHostIds: []
  });
  let current = empty();
  let generation = 0;
  let indexPromise;
  const atlas = () => window.__ATLAS;
  const selected = () => atlas()?.selection();
  const state = () => ({
    ...current,
    bounds: current.bounds?.map(point => [...point]) ?? null,
    concreteHostIds: [...current.concreteHostIds]
  });
  const emit = () => document.dispatchEvent(new CustomEvent("atlas:rebarworld", { detail: state() }));

  function appendScript(path, script = document.createElement("script")) {
    return new Promise((resolve, reject) => {
      const finish = (error) => {
        clearTimeout(timer);
        script.remove();
        if (error) reject(error);
        else resolve();
      };
      const failure = () => finish(new Error("Недоступен файл армирования"));
      const timer = setTimeout(failure, 15000);
      script.onload = () => finish();
      script.onerror = failure;
      script.src = path;
      document.head.append(script);
    });
  }

  function index() {
    if (!indexPromise) {
      const previous = window.AUX_DATA;
      indexPromise = appendScript("data/rebar_r2_index.js").then(() => {
        const data = window.AUX_DATA;
        if (previous === undefined) delete window.AUX_DATA;
        else window.AUX_DATA = previous;
        if (!Array.isArray(data?.records)) throw new Error("Недоступен реестр армирования");
        const held = new Set(data.held || []);
        return new Map(data.records.filter(record => !held.has(record.id)).map(record => [record.id, record]));
      }).catch(error => {
        indexPromise = null;
        throw error;
      });
    }
    return indexPromise;
  }

  const pendingBlocks = new Map();
  const receivers = new Map();
  let previousR22;
  const dispatcher = {
    accept(id, bytes) {
      const receive = receivers.get(document.currentScript);
      if (receive) receive(id, bytes);
      else previousR22?.accept?.(id, bytes);
    }
  };

  function loadBlock(record) {
    if (!/^R2-[A-Za-z0-9_.-]+$/.test(record.block)) throw new Error("Недопустимый адрес файла армирования");
    if (pendingBlocks.has(record.block)) return pendingBlocks.get(record.block);
    if (!receivers.size) {
      previousR22 = window.R22;
      window.R22 = dispatcher;
    }
    const script = document.createElement("script");
    let packed;
    receivers.set(script, (id, bytes) => {
      if (id === record.block) packed = bytes;
    });
    const promise = appendScript("data/rebar_r2_blocks/" + record.block + ".js", script).finally(() => {
      receivers.delete(script);
      if (!receivers.size && window.R22 === dispatcher) {
        if (previousR22 === undefined) delete window.R22;
        else window.R22 = previousR22;
        previousR22 = undefined;
      }
    }).then(() => {
      if (typeof packed !== "string") throw new Error("Файл армирования не содержит геометрии");
      return AtlasChunks.decode(packed);
    }).finally(() => pendingBlocks.delete(record.block));
    pendingBlocks.set(record.block, promise);
    return promise;
  }

  function worldMesh(raw, record, hostBounds) {
    const origin = record.originalRecord.source_origin_m;
    if (!Array.isArray(origin) || origin.length !== 3 || !origin.every(Number.isFinite)) {
      throw new Error("Нет привязки армирования");
    }
    const { nv, nf, info } = raw;
    if (raw.id !== record.block || nv !== record.vertices || nf !== record.triangles ||
        !Number.isInteger(nv) || nv < 1 || !Number.isInteger(nf) || nf < 1 ||
        !Array.isArray(info) || info.length !== 1 || info[0].join(",") !== [record.global_index, 0, nv, 0, nf].join(",")) {
      throw new Error("Файл армирования не соответствует реестру");
    }
    const bytes = Uint8Array.from(atob(raw.binary), character => character.charCodeAt(0));
    if (bytes.length !== (nv + nf) * 12) throw new Error("Неверный размер файла армирования");
    const local = new Float32Array(bytes.buffer, 0, nv * 3);
    const indices = new Uint32Array(bytes.buffer, nv * 12, nf * 3);
    const positions = new Float64Array(local.length);
    const bounds = [[Infinity, Infinity, Infinity], [-Infinity, -Infinity, -Infinity]];
    for (let index = 0; index < local.length; index++) {
      const axis = index % 3;
      const value = local[index] + origin[axis];
      if (!Number.isFinite(value)) throw new Error("Некорректная координата армирования");
      positions[index] = value;
      bounds[0][axis] = Math.min(bounds[0][axis], value);
      bounds[1][axis] = Math.max(bounds[1][axis], value);
    }
    if (indices.some(value => value >= nv)) throw new Error("Некорректная грань армирования");
    const axes = [0, 1, 2];
    if (bounds.some((point, side) => point.some((value, axis) => Math.abs(value - origin[axis] - record.bounds[side][axis]) > 0.001))) {
      throw new Error("Габарит армирования не соответствует реестру");
    }
    if (axes.some(axis => bounds[1][axis] < Math.min(...hostBounds.map(box => box[0][axis])) ||
        bounds[0][axis] > Math.max(...hostBounds.map(box => box[1][axis])))) {
      throw new Error("Армирование вне габарита выбранного узла");
    }
    return { positions, indices, bounds, name: record.name };
  }

  function hide() {
    generation++;
    const wasShown = current.groupId !== null;
    current = empty();
    atlas()?.rebarPreview?.hide();
    if (wasShown) emit();
  }

  async function show(groupId, hostId) {
    if (selected() !== hostId || !atlas()?.rebarPreview?.hostVisible(hostId)) return { shown: false, reason: "Элемент вне текущего вида" };
    hide();
    const token = generation;
    const scope = atlas().scope();
    const valid = () => generation === token && selected() === hostId && atlas().scope() === scope && atlas().rebarPreview.hostVisible(hostId);
    current = { ...empty(), groupId, hostId, loading: true };
    emit();
    try {
      const record = (await index()).get(groupId);
      if (!valid()) return { shown: false, cancelled: true };
      const hosts = [...new Set(record?.originalRecord?.hosts)];
      if (!hosts.includes(hostId)) throw new Error("Нет армирования с привязкой к выбранному элементу");
      const hostBounds = hosts.map(id => atlas().get(id)?.bounds);
      if (hostBounds.some(box => !box)) throw new Error("Неполный состав опорных элементов");
      const raw = await loadBlock(record);
      if (!valid()) return { shown: false, cancelled: true };
      const mesh = worldMesh(raw, record, hostBounds);
      const result = atlas().rebarPreview.show(mesh, hosts, hostId);
      if (!result) throw new Error("Не удалось показать армирование в текущем виде");
      const frame = await result.ready;
      if (!valid()) return { shown: false, cancelled: true };
      if (frame.error) throw new Error(frame.error);
      if (frame.cancelled) throw new Error("Вид изменился во время загрузки армирования");
      current = {
        groupId, hostId, loading: false, bounds: mesh.bounds, meshId: result.id,
        triangles: raw.nf, concreteHostIds: hosts
      };
      emit();
      return { shown: true };
    } catch (error) {
      if (generation !== token) return { shown: false, cancelled: true };
      hide();
      return { shown: false, reason: error.message };
    }
  }

  document.addEventListener("atlas:scope", hide);
  document.addEventListener("atlas:deselect", hide);
  document.addEventListener("atlas:selectionchange", () => {
    if (current.hostId && selected() !== current.hostId) hide();
  });
  document.addEventListener("atlas:visibility", () => {
    if (current.hostId && !atlas().rebarPreview.hostVisible(current.hostId)) hide();
  });
  window.FactoryRebarWorld = { show, hide, state };
})();
