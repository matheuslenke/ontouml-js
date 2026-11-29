import { Project } from '@libs/ontouml';
import { Ontouml2Alloy } from '@libs/ontouml2alloy';

/**
 * The world structure lets a world branch: a past world leads to the present and, in
 * parallel, to a counterfactual — what could have happened instead. Nothing said the two had
 * to differ, so a generated instance could show a counterfactual identical to the actual
 * world in every respect, answering "what if things had gone otherwise?" with "exactly the
 * same".
 *
 * This constrains branches only. Whether a world must also differ from the one that follows
 * it — whether time may pass without qualitative change — is a question about UFO, left open.
 */

function transform(project: Project): string {
  return new Ontouml2Alloy(project).run().result.mainModule;
}

function distinctBranchingFact(main: string): string {
  const match = main.match(/fact distinctBranchingWorlds \{[\s\S]*?\n\}/);
  return match ? match[0] : '';
}

describe('distinct branching worlds', () => {
  it('states that worlds reached from the same world differ', () => {
    const model = new Project().createModel();
    model.createKind('Person');

    expect(transform(model.project)).toContain('fact distinctBranchingWorlds');
  });

  // Alloy has no operator for "all fields equal", so the comparison has to name them. A field
  // left out is a respect in which two worlds could still be identical.
  it('compares every class the model declares', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createKind('Organization');
    model.createRelator('Enrollment');

    const fact = distinctBranchingFact(transform(model.project));

    ['Person', 'Organization', 'Enrollment'].forEach(name => {
      expect(fact).toContain('w1.' + name + ' != w2.' + name);
    });
  });

  it('compares the relations too, not only what exists', () => {
    const model = new Project().createModel();
    const person = model.createKind('Person');
    const enrollment = model.createRelator('Enrollment');
    model.createMediationRelation(enrollment, person, 'involvesStudent');

    const fact = distinctBranchingFact(transform(model.project));

    expect(fact).toContain('w1.involvesStudent != w2.involvesStudent');
  });

  // Two worlds holding the same endurants are still different if those endurants are
  // classified differently — a person who is a child in one and an adult in the other.
  it('compares which endurants exist', () => {
    const model = new Project().createModel();
    model.createKind('Person');

    expect(distinctBranchingFact(transform(model.project)))
      .toContain('w1.exists != w2.exists');
  });

  it('quantifies over distinct pairs reached from the same world', () => {
    const model = new Project().createModel();
    model.createKind('Person');

    const fact = distinctBranchingFact(transform(model.project));

    expect(fact).toContain('all w: World | all disj w1, w2: w.next');
  });

  // Differing in any one respect is enough; requiring every field to differ would rule out
  // two worlds that are alike except for the one thing that changed.
  it('asks for a difference in some respect, not in all of them', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createKind('Organization');

    const fact = distinctBranchingFact(transform(model.project));

    expect(fact).toContain(' or ');
    expect(fact).not.toContain(' and ');
  });

  // Phases and roles are World fields like any other, and are exactly where two worlds tend
  // to differ: the same person, a child in one and an adult in the next.
  it('compares phases and roles, where change usually shows', () => {
    const model = new Project().createModel();
    const person = model.createKind('Person');
    const child = model.createPhase('Child');
    const student = model.createRole('Student');
    model.createGeneralization(person, child);
    model.createGeneralization(person, student);

    const fact = distinctBranchingFact(transform(model.project));

    expect(fact).toContain('w1.Child != w2.Child');
    expect(fact).toContain('w1.Student != w2.Student');
  });

  it('still compares what exists in a model that declares no class', () => {
    const model = new Project().createModel();
    model.createDatatype('Date');

    const fact = distinctBranchingFact(transform(model.project));

    expect(fact).toContain('w1.exists != w2.exists');
  });
});
