import {
  LEGACY_IMPORT_PHASE,
  MIGRATION_STATE,
  type ILegacyImportPipeline,
  type IPipelineCounters,
} from "../../types";
import { migrationStateOf, nextStepOf, progressOf } from "../helpers";

const pipeline = (
  over: Omit<Partial<ILegacyImportPipeline>, "counters"> & {
    counters?: Partial<IPipelineCounters>;
  } = {},
): ILegacyImportPipeline =>
  ({
    id: "pipe-1",
    legacyCondoId: "condo-1",
    legacySite: "CILP-230623",
    legacyDescription: "CONDOMINIO ISLA LAGO DOS PATOS",
    phase: LEGACY_IMPORT_PHASE.WaitingOperator,
    ...over,
    counters: {
      items: 1522,
      openBlockers: 0,
      openWarnings: 0,
      issues: 0,
      failures: 0,
      applied: 0,
      notAttempted: 0,
      dismissed: 0,
      ...(over.counters ?? {}),
    },
  }) as ILegacyImportPipeline;

describe("migrationStateOf", () => {
  it("sem pipeline, a importação não começou", () => {
    expect(migrationStateOf(undefined)).toBe(MIGRATION_STATE.NotStarted);
  });

  it("Error antes do confirm é análise falhada; depois dele, aplicação parada", () => {
    expect(
      migrationStateOf(pipeline({ phase: LEGACY_IMPORT_PHASE.Error })),
    ).toBe(MIGRATION_STATE.AnalysisFailed);

    expect(
      migrationStateOf(
        pipeline({
          phase: LEGACY_IMPORT_PHASE.Error,
          confirmedAt: "2026-08-17T12:45:00.000Z",
        }),
      ),
    ).toBe(MIGRATION_STATE.ApplyStopped);
  });

  it("bloqueante aberto trava a curadoria; sem ele, está pronta", () => {
    expect(migrationStateOf(pipeline())).toBe(MIGRATION_STATE.ReadyToConfirm);
    expect(migrationStateOf(pipeline({ counters: { openBlockers: 3 } }))).toBe(
      MIGRATION_STATE.Blocked,
    );
  });

  it("Applied com sobras é desfecho diferente de Applied limpa", () => {
    expect(
      migrationStateOf(
        pipeline({
          phase: LEGACY_IMPORT_PHASE.Applied,
          counters: { applied: 1522 },
        }),
      ),
    ).toBe(MIGRATION_STATE.Applied);

    expect(
      migrationStateOf(
        pipeline({
          phase: LEGACY_IMPORT_PHASE.Applied,
          counters: { applied: 15, failures: 333, notAttempted: 1174 },
        }),
      ),
    ).toBe(MIGRATION_STATE.AppliedPartial);
  });
});

describe("progressOf", () => {
  it("antes do confirm mede pendências resolvidas, e não gravação", () => {
    const progress = progressOf(
      pipeline({ counters: { issues: 10, openBlockers: 2 } }),
    );

    expect(progress?.label).toBe("8 de 10 pendências resolvidas");
    expect(progress?.failedPercent).toBe(0);
  });

  it("depois do confirm mede o que entrou no destino, e separa o que falhou", () => {
    const progress = progressOf(
      pipeline({
        confirmedAt: "2026-08-17T12:45:00.000Z",
        counters: { items: 1522, applied: 15, failures: 333 },
      }),
    );

    expect(progress?.label).toBe("15 de 1522 gravados");
    expect(Math.round(progress?.percent ?? 0)).toBe(1);
    expect(Math.round(progress?.failedPercent ?? 0)).toBe(22);
  });

  it("o que foi dispensado sai do denominador — gravar todo o resto é 100%", () => {
    const progress = progressOf(
      pipeline({
        confirmedAt: "2026-08-19T18:05:00.000Z",
        counters: { items: 199, applied: 171, dismissed: 28 },
      }),
    );

    expect(progress?.label).toBe("171 de 171 gravados");
    expect(progress?.percent).toBe(100);
  });

  it("pipeline inteira dispensada não divide por zero", () => {
    const progress = progressOf(
      pipeline({
        confirmedAt: "2026-08-19T18:05:00.000Z",
        counters: { items: 40, applied: 0, dismissed: 40 },
      }),
    );

    expect(progress?.percent).toBe(0);
    expect(progress?.label).toBe("0 de 0 gravados");
  });
});

describe("nextStepOf", () => {
  it("nomeia o próximo passo de cada estado que espera alguém", () => {
    expect(nextStepOf(MIGRATION_STATE.NotStarted)).toBe("Iniciar importação");
    expect(nextStepOf(MIGRATION_STATE.WaitingDevice)).toBe("Retomar análise");
    expect(nextStepOf(MIGRATION_STATE.ReadyToConfirm)).toBe(
      "Confirmar importação",
    );
    expect(nextStepOf(MIGRATION_STATE.AnalysisFailed)).toBe("Analisar de novo");
    expect(nextStepOf(MIGRATION_STATE.ApplyStopped)).toBe(
      "Corrigir e reaplicar",
    );
  });

  it("conta quantos bloqueantes travam a curadoria", () => {
    expect(
      nextStepOf(
        MIGRATION_STATE.Blocked,
        pipeline({ counters: { openBlockers: 3 } }),
      ),
    ).toBe("Resolver 3");
  });

  it("não inventa passo para o que está rodando ou já terminou", () => {
    expect(nextStepOf(MIGRATION_STATE.Analyzing)).toBeNull();
    expect(nextStepOf(MIGRATION_STATE.Applying)).toBeNull();
    expect(nextStepOf(MIGRATION_STATE.Applied)).toBeNull();
  });
});
