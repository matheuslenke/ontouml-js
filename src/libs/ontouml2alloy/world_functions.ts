import { Ontouml2Alloy } from './';

/**
 * Field every world carries: the endurants present in it. Declared by the template rather
 * than derived from the model, so it is not among the transformer's field declarations.
 */
const EXISTS_FIELD = 'exists';

/**
 * States that two worlds reached from the same world differ in some respect.
 *
 * <p>The world structure lets a world branch: a past world leads to the present and, in
 * parallel, to a counterfactual — what could have happened instead. Nothing said the two had
 * to differ, so a generated instance could show a counterfactual world identical to the
 * actual one in every respect, which answers "what if things had gone otherwise?" with
 * "exactly the same", and tells a modeller nothing.
 *
 * <p>Two worlds are the same qualitatively when the same endurants exist in both, each
 * instantiates the same classes, and the same relations hold. Alloy has no operator for "all
 * fields equal", so the comparison names the fields: `exists` from the template, plus one per
 * class and relation the model declares.
 *
 * <p>This constrains **branches**, not successive moments: it does not say that a world must
 * differ from the one that follows it. Whether time may pass without qualitative change is a
 * question about UFO rather than about this transformation.
 */
export function transformDistinctBranchingWorlds(transformer: Ontouml2Alloy) {
  const fields = [EXISTS_FIELD, ...transformer.worldFieldDeclarations.map(fieldNameOf)]
    .filter(name => name.length > 0);

  if (!fields.length) {
    return;
  }

  const differsIn = fields.map(field => 'w1.' + field + ' != w2.' + field).join(' or ');

  transformer.addFact(
    'fact distinctBranchingWorlds {\n' +
    '        all w: World | all disj w1, w2: w.next |\n' +
    '                ' + differsIn + '\n' +
    '}'
  );
}

/** Declarations read `name: type`, and only the name is needed to compare two worlds. */
function fieldNameOf(declaration: string): string {
  return declaration.split(':')[0].trim();
}
