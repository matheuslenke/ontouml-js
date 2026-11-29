import { Project } from '@libs/ontouml';
import { Ontouml2Alloy } from '@libs/ontouml2alloy';

/**
 * UFO allows an endurant at most one kind — axiom a22 of Guizzardi et al., *UFO: Unified
 * Foundational Ontology* (Applied Ontology, 2021), and theorem t10 that kinds are necessarily
 * disjoint.
 *
 * Before this constraint existed, a generated model admitted an instance in which one object
 * was both a Person and an Organization. The disjointness that was emitted separated classes
 * of different ontological natures only — a person from a relator — never two kinds sharing a
 * nature.
 */

function transform(project: Project): string {
  return new Ontouml2Alloy(project).run().result.mainModule;
}

describe('kind disjointness', () => {
  it('declares two kinds of the same nature disjoint', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createKind('Organization');

    expect(transform(model.project)).toContain('disj[Person,Organization]');
  });

  // `disj` is variadic and means pairwise disjoint, so the axiom is one statement whatever
  // the model declares.
  it('states the whole axiom once, however many kinds there are', () => {
    const model = new Project().createModel();
    ['Person', 'Organization', 'Vehicle'].forEach(name => model.createKind(name));

    const main = transform(model.project);

    expect(main).toContain('disj[Person,Organization,Vehicle]');
    expect(main.match(/disj\[Person/g)).toHaveLength(1);
  });

  // The six ultimate sortals are the kinds: kind, collective, quantity, relator, mode and
  // quality. Each provides a principle of identity, so no endurant may instantiate two.
  it('covers every stereotype that provides identity, not only «kind»', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createCollective('Crowd');
    model.createQuantity('Water');
    model.createRelator('Enrollment');
    model.createIntrinsicMode('Skill');
    model.createQuality('Weight');

    const main = transform(model.project);

    ['Person', 'Crowd', 'Water', 'Enrollment', 'Skill', 'Weight'].forEach(kind => {
      expect(main).toContain(kind);
    });
    expect(main).toContain('disj[Person,Crowd,Water,Enrollment,Skill,Weight]');
  });

  // A kind is normally at the top of a hierarchy, but it may specialise a category. A
  // structural test for "top level" would leave such a kind out of the constraint entirely —
  // which is what the nature-based disjointness already in the transformation does.
  it('includes a kind that specialises a category', () => {
    const model = new Project().createModel();
    const physicalObject = model.createCategory('PhysicalObject');
    const person = model.createKind('Person');
    model.createKind('Organization');
    model.createGeneralization(physicalObject, person);

    expect(transform(model.project)).toContain('disj[Person,Organization]');
  });

  // Phases and roles are not kinds: the same person is a child and later an adult, and both
  // specialise the one kind that gives them identity.
  it('leaves phases and roles out, since an endurant may instantiate several', () => {
    const model = new Project().createModel();
    const person = model.createKind('Person');
    const child = model.createPhase('Child');
    const student = model.createRole('Student');
    model.createKind('Organization');
    model.createGeneralization(person, child);
    model.createGeneralization(person, student);

    const main = transform(model.project);

    expect(main).toContain('disj[Person,Organization]');
    expect(main).not.toContain('Child,');
    expect(main).not.toContain('Student,');
  });

  // A subkind is rigid but specialises a kind rather than being one, so it carries no
  // identity principle of its own.
  it('leaves subkinds out', () => {
    const model = new Project().createModel();
    const person = model.createKind('Person');
    const man = model.createSubkind('Man');
    model.createKind('Organization');
    model.createGeneralization(person, man);

    expect(transform(model.project)).toContain('disj[Person,Organization]');
    expect(transform(model.project)).not.toContain('Man,');
  });

  it('says nothing when the model declares a single kind', () => {
    const model = new Project().createModel();
    model.createKind('Person');

    expect(transform(model.project)).not.toContain('disj[Person]');
  });

  it('says nothing when the model declares no kind at all', () => {
    const model = new Project().createModel();
    model.createCategory('PhysicalObject');

    expect(transform(model.project)).not.toContain('disj[');
  });

  // The transformation strips whitespace when building Alloy identifiers, so the constraint
  // has to name the class the way the rest of the generated model does.
  it('names kinds as the generated model does, without spaces', () => {
    const model = new Project().createModel();
    model.createKind('Natural Person');
    model.createKind('Legal Person');

    expect(transform(model.project)).toContain('disj[NaturalPerson,LegalPerson]');
  });
});
