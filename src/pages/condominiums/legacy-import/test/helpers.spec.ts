import { toBackendStatus } from "@/services/condominiums/to-legacy-import-params";
import { LEGACY_CONDO_FILTER, type ILegacyCondo } from "../../types";
import {
  BACKEND_STATUS_FILTERS,
  LEGACY_CONDO_FILTER_LABEL,
  filterLegacyCondos,
  isLegacyCondoActive,
} from "../helpers";

const condo = (over: Partial<ILegacyCondo> = {}): ILegacyCondo => ({
  id: over.id ?? "uuid-1",
  site: over.site ?? "SITE01",
  description: over.description ?? "Condomínio Teste",
  cnpj: over.cnpj ?? "12345678000199",
  razaoSocial: over.razaoSocial ?? "Teste LTDA",
  mcmCount: over.mcmCount ?? 2,
  userCount: over.userCount ?? 10,
  activeMcmCount: over.activeMcmCount ?? 1,
  businessModel: over.businessModel ?? 1,
  lastTransactionAt: over.lastTransactionAt ?? "2026-08-01T10:00:00Z",
  imported: over.imported ?? false,
});

describe("toBackendStatus", () => {
  it("manda `active` e `inactive`, que são os únicos que o backend entende", () => {
    expect(toBackendStatus(LEGACY_CONDO_FILTER.Active)).toEqual({
      status: "active",
    });
    expect(toBackendStatus(LEGACY_CONDO_FILTER.Inactive)).toEqual({
      status: "inactive",
    });
  });

  it("não manda `imported` — o backend devolveria a lista inteira parecendo filtrada", () => {
    expect(toBackendStatus(LEGACY_CONDO_FILTER.Imported)).toEqual({});
  });

  it("não manda `all` — é a ausência do parâmetro", () => {
    expect(toBackendStatus(LEGACY_CONDO_FILTER.All)).toEqual({});
    expect(toBackendStatus(undefined)).toEqual({});
  });

  it("o conjunto aceito pelo backend tem exatamente dois valores", () => {
    expect(BACKEND_STATUS_FILTERS.size).toBe(2);
  });
});

describe("filterLegacyCondos", () => {
  it("`imported` é filtro do cliente, aplicado sobre a página carregada", () => {
    const page = [
      condo({ id: "1", imported: true }),
      condo({ id: "2", imported: false }),
      condo({ id: "3", imported: true }),
    ];

    expect(filterLegacyCondos(page, LEGACY_CONDO_FILTER.Imported)).toHaveLength(
      2,
    );
  });

  it("os demais filtros já vieram resolvidos do backend — a página passa inteira", () => {
    const page = [
      condo({ id: "1", imported: true }),
      condo({ id: "2", imported: false }),
    ];

    expect(filterLegacyCondos(page, LEGACY_CONDO_FILTER.Active)).toHaveLength(
      2,
    );
    expect(filterLegacyCondos(page, LEGACY_CONDO_FILTER.All)).toHaveLength(2);
  });

  it("página ainda não carregada não quebra", () => {
    expect(filterLegacyCondos(undefined, LEGACY_CONDO_FILTER.Imported)).toEqual(
      [],
    );
  });
});

describe("isLegacyCondoActive", () => {
  it("repete o critério do backend: pelo menos um MCM ativo", () => {
    expect(isLegacyCondoActive(condo({ activeMcmCount: 1 }))).toBe(true);
    expect(isLegacyCondoActive(condo({ activeMcmCount: 0 }))).toBe(false);
  });
});

describe("LEGACY_CONDO_FILTER_LABEL", () => {
  it("rotula os quatro filtros da tela", () => {
    expect(Object.keys(LEGACY_CONDO_FILTER_LABEL)).toHaveLength(4);
    expect(LEGACY_CONDO_FILTER_LABEL[LEGACY_CONDO_FILTER.Imported]).toBe(
      "Importados",
    );
  });
});
