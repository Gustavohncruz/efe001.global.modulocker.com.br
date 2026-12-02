import {
  ISSUE_PRESENTATION,
  LEGACY_IMPORT_ISSUE_KIND,
  LEGACY_IMPORT_SECTION,
  LEGACY_IMPORT_SEVERITY,
  type ILegacyImportIssue,
  type ILegacyImportItem,
} from "../../types";
import {
  CONFLICT_BLOCKER_KINDS,
  FILLABLE_BLOCKER_KINDS,
  classifyIssue,
  groupIssues,
  openIssuesOf,
} from "../helpers";

/**
 * Espelha a projeção real do backend (`projectIssue`): id, kind, severity,
 * field, message, resolution, resolvedAt e fillable. **Não existe `context`** —
 * fabricá-lo faria o teste provar um comportamento que o app nunca teria.
 */
const issue = (over: Partial<ILegacyImportIssue> = {}): ILegacyImportIssue => ({
  id: over.id ?? "issue-1",
  kind: over.kind ?? LEGACY_IMPORT_ISSUE_KIND.CondoCnpjMissing,
  severity: over.severity ?? LEGACY_IMPORT_SEVERITY.Blocker,
  field: over.field ?? null,
  message: over.message ?? "CNPJ ausente",
  resolvedAt: over.resolvedAt ?? null,
  fillable: over.fillable,
});

/** Item de seção, que é a unidade que o agrupamento atravessa. */
const item = (id: string, issues: ILegacyImportIssue[]): ILegacyImportItem => ({
  id,
  section: LEGACY_IMPORT_SECTION.Resident,
  legacyRef: id,
  order: 0,
  sourceData: {},
  targetData: {},
  decision: "Pending",
  status: "Planned",
  issues,
});

describe("classifyIssue — fallback para backend sem `fillable`", () => {
  it("sem `fillable` no payload, os tipos da lista local viram preenchíveis", () => {
    // A lista é fallback, não espelho: ela não é comparada em tamanho com os
    // `ownedKinds` do backend, porque quem manda é o `fillable` do payload.
    //
    // Atenção ao que este teste NÃO prova: ele força `severity: Blocker` em
    // cada kind, então passaria mesmo para um kind que o backend só emite como
    // Warning. Quem cobre isso é o teste abaixo.
    FILLABLE_BLOCKER_KINDS.forEach((kind) => {
      expect(
        classifyIssue(
          issue({ kind, severity: LEGACY_IMPORT_SEVERITY.Blocker }),
        ),
      ).toBe(ISSUE_PRESENTATION.FillableBlocker);
    });
  });

  it("a lista não admite kind que o backend emite como Warning", () => {
    // `SettingValueUncastable` é `ownedKind` do validador de settings e mesmo
    // assim é emitido como **Warning**. *Owned* significa que o validador
    // recalcula o kind, não que ele seja Blocker — foi essa confusão que o pôs
    // nesta lista no legado.
    expect(
      FILLABLE_BLOCKER_KINDS.has(
        LEGACY_IMPORT_ISSUE_KIND.SettingValueUncastable,
      ),
    ).toBe(false);

    // E, na severidade real, ele nunca chega a consultar o fallback.
    expect(
      classifyIssue(
        issue({
          kind: LEGACY_IMPORT_ISSUE_KIND.SettingValueUncastable,
          severity: LEGACY_IMPORT_SEVERITY.Warning,
        }),
      ),
    ).toBe(ISSUE_PRESENTATION.Warning);
  });

  it("Blocker de decisão fora da lista é de decisão", () => {
    // Exemplar: `ModulockerLayoutUnderivable` — decisão legítima, não há valor
    // que o operador possa digitar. `ResidentMultipleUnits` não serve mais como
    // exemplar: virou Blocker preenchível, e um exemplar que muda de natureza
    // faz o teste afirmar o contrário do contrato sem ficar vermelho.
    expect(
      classifyIssue(
        issue({
          kind: LEGACY_IMPORT_ISSUE_KIND.ModulockerLayoutUnderivable,
          severity: LEGACY_IMPORT_SEVERITY.Blocker,
        }),
      ),
    ).toBe(ISSUE_PRESENTATION.DecisionBlocker);
  });

  it("Warning nunca vira Blocker, mesmo em tipo preenchível", () => {
    expect(
      classifyIssue(
        issue({
          kind: LEGACY_IMPORT_ISSUE_KIND.CondoCnpjMissing,
          severity: LEGACY_IMPORT_SEVERITY.Warning,
        }),
      ),
    ).toBe(ISSUE_PRESENTATION.Warning);
  });
});

describe("classifyIssue prefere o `fillable` do backend", () => {
  it("usa `fillable: true` mesmo em kind que a lista local não conhece", () => {
    expect(
      classifyIssue(
        issue({
          kind: LEGACY_IMPORT_ISSUE_KIND.SettingConflictAcrossModulockers,
          fillable: true,
        }),
      ),
    ).toBe(ISSUE_PRESENTATION.FillableBlocker);
  });

  it("usa `fillable: false` mesmo em kind que a lista local considera preenchível", () => {
    expect(
      classifyIssue(
        issue({
          kind: LEGACY_IMPORT_ISSUE_KIND.CondoCnpjMissing,
          fillable: false,
        }),
      ),
    ).toBe(ISSUE_PRESENTATION.DecisionBlocker);
  });

  it("cai na lista local quando o payload não traz `fillable`", () => {
    expect(
      classifyIssue(
        issue({ kind: LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneMissing }),
      ),
    ).toBe(ISSUE_PRESENTATION.FillableBlocker);
  });
});

describe("Blocker de colisão com UNIQUE do destino", () => {
  it('CondoNameConflict com payload antigo não vira "decisão comum"', () => {
    // Sem esta distinção a tela ofereceria "Resolver", a pendência sumiria e o
    // `UNIQUE(name)` estouraria no meio do apply.
    expect(
      classifyIssue(
        issue({ kind: LEGACY_IMPORT_ISSUE_KIND.CondoNameConflict }),
      ),
    ).toBe(ISSUE_PRESENTATION.ConflictBlocker);
  });

  it("ModulockerSerialConflict tem a mesma forma — serial é UNIQUE global", () => {
    expect(
      classifyIssue(
        issue({ kind: LEGACY_IMPORT_ISSUE_KIND.ModulockerSerialConflict }),
      ),
    ).toBe(ISSUE_PRESENTATION.ConflictBlocker);
  });

  it("`fillable: true` do backend vence o conflito — é o backend consertado", () => {
    expect(
      classifyIssue(
        issue({
          kind: LEGACY_IMPORT_ISSUE_KIND.CondoNameConflict,
          fillable: true,
        }),
      ),
    ).toBe(ISSUE_PRESENTATION.FillableBlocker);
  });

  it("a lista de colisão só é consultada depois do `fillable`", () => {
    expect(
      CONFLICT_BLOCKER_KINDS.has(
        LEGACY_IMPORT_ISSUE_KIND.ResidentMultipleUnits,
      ),
    ).toBe(false);
  });
});

describe("groupIssues — agrupamento por causa raiz", () => {
  it("agrupa ResidentPhoneShared ATRAVÉS dos itens, não dentro de cada um", () => {
    // Cada morador é um item próprio — é assim que o backend monta a seção.
    // Agrupar por item renderizaria um badge por morador.
    const groups = groupIssues([
      item("morador-1", [
        issue({
          id: "1",
          kind: LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneShared,
          message: "Telefone 11999990000 compartilhado",
        }),
      ]),
      item("morador-2", [
        issue({
          id: "2",
          kind: LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneShared,
          message: "Telefone 11999990000 compartilhado",
        }),
      ]),
      item("morador-3", [
        issue({
          id: "3",
          kind: LEGACY_IMPORT_ISSUE_KIND.ResidentPhoneShared,
          message: "Telefone 11888880000 compartilhado",
        }),
      ]),
    ]);

    // 3 moradores, 2 telefones ⇒ 2 grupos, e o primeiro alcança 2 itens.
    expect(groups).toHaveLength(2);
    expect(groups[0].issues).toHaveLength(2);
    expect(groups[0].itemIds).toEqual(["morador-1", "morador-2"]);
    expect(groups[1].issues).toHaveLength(1);
  });

  it("mensagens diferentes do mesmo kind não colapsam num grupo só", () => {
    // Sem a mensagem na chave, dois seriais em conflito viravam um badge com a
    // mensagem do primeiro, e o "Resolver" fechava os dois.
    const groups = groupIssues([
      item("ml-1", [
        issue({
          id: "1",
          kind: LEGACY_IMPORT_ISSUE_KIND.ModulockerSerialConflict,
          message: "Serial ML0001 já existe",
        }),
      ]),
      item("ml-2", [
        issue({
          id: "2",
          kind: LEGACY_IMPORT_ISSUE_KIND.ModulockerSerialConflict,
          message: "Serial ML0002 já existe",
        }),
      ]),
    ]);

    expect(groups).toHaveLength(2);
  });

  it("descarta pendência já resolvida — não é acionável", () => {
    const groups = groupIssues([
      item("i1", [
        issue({ id: "1", resolvedAt: "2026-08-05T10:00:00Z" }),
        issue({ id: "2" }),
      ]),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].issues[0].id).toBe("2");
  });

  it("CondoOwnerMissing continua sendo uma causa, não quatro pendências", () => {
    const groups = groupIssues([
      item("condo-1", [
        issue({ id: "1", kind: LEGACY_IMPORT_ISSUE_KIND.CondoOwnerMissing }),
      ]),
    ]);

    expect(groups).toHaveLength(1);
    expect(groups[0].presentation).toBe(ISSUE_PRESENTATION.FillableBlocker);
  });
});

describe("openIssuesOf", () => {
  it("devolve só as pendências abertas do item", () => {
    const open = openIssuesOf(
      item("i1", [
        issue({ id: "1", resolvedAt: "2026-08-05T10:00:00Z" }),
        issue({ id: "2" }),
      ]),
    );

    expect(open.map((entry) => entry.id)).toEqual(["2"]);
  });
});

describe("catálogo de kinds cobre o que os analyzers emitem", () => {
  it("conhece os Delivery* que o DeliveryAnalyzer realmente emite", () => {
    // O front não consome o ec010 — a cópia é à mão, e a omissão passa
    // despercebida porque nada quebra até alguém indexar por `kind`.
    expect(LEGACY_IMPORT_ISSUE_KIND.DeliveryUserUnresolved).toBe(
      "DeliveryUserUnresolved",
    );
    expect(LEGACY_IMPORT_ISSUE_KIND.DeliveryBoxUnresolved).toBe(
      "DeliveryBoxUnresolved",
    );
  });

  it("cobre os Blockers de decisão que o backend não sabe recalcular", () => {
    expect(LEGACY_IMPORT_ISSUE_KIND.ModulockerSerialConflict).toBeDefined();
    expect(LEGACY_IMPORT_ISSUE_KIND.ModulockerLayoutUnderivable).toBeDefined();
    expect(LEGACY_IMPORT_ISSUE_KIND.ResidentMultipleUnits).toBeDefined();
  });
});
