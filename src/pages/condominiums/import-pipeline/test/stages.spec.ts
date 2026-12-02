import { LEGACY_IMPORT_SECTION, type ISectionSummary } from "../../types";
import {
  STAGE_STATE,
  STAGES,
  stageStatesOf,
  stageSummariesOf,
  type IStageSummary,
} from "../stages";

const summary = (
  section: ISectionSummary["section"],
  over: Partial<ISectionSummary> = {},
): ISectionSummary => ({
  section,
  items: 0,
  openBlockers: 0,
  openWarnings: 0,
  failures: 0,
  applied: 0,
  notAttempted: 0,
  dismissed: 0,
  ...over,
});

describe("etapas da importação", () => {
  it("cobre as doze seções do backend, sem repetir nenhuma", () => {
    const covered = STAGES.flatMap((stage) => stage.sections);

    expect(new Set(covered).size).toBe(covered.length);
    expect([...covered].sort()).toEqual(
      [...Object.values(LEGACY_IMPORT_SECTION)].sort(),
    );
  });

  it("soma as seções da etapa numa linha só", () => {
    const stages = stageSummariesOf([
      summary(LEGACY_IMPORT_SECTION.UnitKind, { items: 3, applied: 3 }),
      summary(LEGACY_IMPORT_SECTION.Unit, {
        items: 200,
        applied: 180,
        failures: 20,
        openBlockers: 4,
      }),
    ]);

    expect(stages).toHaveLength(1);
    expect(stages[0].def.key).toBe("structure");
    expect(stages[0].items).toBe(203);
    expect(stages[0].applied).toBe(183);
    expect(stages[0].failures).toBe(20);
    expect(stages[0].openBlockers).toBe(4);
  });

  it("etapa sem seção na pipeline não entra na lista", () => {
    const stages = stageSummariesOf([
      summary(LEGACY_IMPORT_SECTION.Condo, { items: 1, applied: 1 }),
    ]);

    expect(stages.map((stage) => stage.def.key)).toEqual(["condo"]);
  });

  it("sem resumo nenhum, nenhuma etapa", () => {
    expect(stageSummariesOf()).toEqual([]);
    expect(stageSummariesOf([])).toEqual([]);
  });

  it("mantém a ordem do layout, e não a da resposta", () => {
    const stages = stageSummariesOf([
      summary(LEGACY_IMPORT_SECTION.Delivery, { items: 1 }),
      summary(LEGACY_IMPORT_SECTION.Condo, { items: 1 }),
      summary(LEGACY_IMPORT_SECTION.Resident, { items: 5 }),
    ]);

    expect(stages.map((stage) => stage.def.key)).toEqual([
      "condo",
      "residents",
      "deliveries",
    ]);
  });

  it("contador ausente conta como zero — backend anterior à agregação", () => {
    const stages = stageSummariesOf([
      {
        section: LEGACY_IMPORT_SECTION.Condo,
        items: 1,
        openBlockers: 0,
        openWarnings: 0,
      },
    ]);

    expect(stages[0]).toMatchObject({
      applied: 0,
      failures: 0,
      notAttempted: 0,
      dismissed: 0,
    });
  });
});

describe("estado de cada etapa", () => {
  const stage = (over: Partial<IStageSummary> = {}): IStageSummary => ({
    def: STAGES[0],
    items: 0,
    applied: 0,
    failures: 0,
    notAttempted: 0,
    dismissed: 0,
    openBlockers: 0,
    openWarnings: 0,
    ...over,
  });

  it("só a primeira etapa com problema fica em `paused`", () => {
    const stages = [
      stage({ def: STAGES[0], items: 1, applied: 1 }),
      stage({ def: STAGES[1], items: 5, openBlockers: 2 }),
      stage({ def: STAGES[2], items: 9, openBlockers: 3 }),
    ];

    expect(stageStatesOf(stages, (entry) => entry.openBlockers)).toEqual([
      STAGE_STATE.Done,
      STAGE_STATE.Paused,
      STAGE_STATE.Queued,
    ]);
  });

  it("etapa inteiramente dispensada não é lida como pendente", () => {
    const stages = [stage({ items: 4, dismissed: 4, openBlockers: 4 })];

    expect(stageStatesOf(stages, (entry) => entry.openBlockers)).toEqual([
      STAGE_STATE.Dismissed,
    ]);
  });

  it('o dispensado sai do denominador de "concluída"', () => {
    const stages = [stage({ items: 10, dismissed: 3, applied: 7 })];

    expect(stageStatesOf(stages, () => 0)).toEqual([STAGE_STATE.Done]);
  });

  it("a seção que está gravando agora fica em `running`", () => {
    const stages = [stage({ def: STAGES[5], items: 100, applied: 40 })];

    expect(
      stageStatesOf(stages, () => 0, LEGACY_IMPORT_SECTION.Resident),
    ).toEqual([STAGE_STATE.Running]);
  });
});
