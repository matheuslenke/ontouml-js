import { Project } from '@libs/ontouml';
import { Ontouml2Alloy } from '@libs/ontouml2alloy';

/**
 * Alloy renamed its built-in disjointness predicate from `disjoint` to `disj` in version 6,
 * released in November 2021. A model emitting the old name fails to load there with "the name
 * disjoint cannot be found", while `disj` is accepted by both 5 and 6 — so using it costs
 * nothing and keeps the generated models readable by either.
 *
 * The transformation emits disjointness from four places, and a model that misses one still
 * fails to load, so each is covered here.
 */

function transform(project: Project): { mainModule: string } {
  return new Ontouml2Alloy(project).run().result;
}

describe('Alloy 6 compatibility', () => {
  it('never emits the name Alloy 6 dropped', () => {
    const model = new Project().createModel();

    model.createKind('Person');
    model.createRelator('Enrollment');
    const vehicle = model.createKind('Vehicle');
    const car = model.createSubkind('Car');
    const truck = model.createSubkind('Truck');
    model.createGeneralizationSet(
      [model.createGeneralization(vehicle, car), model.createGeneralization(vehicle, truck)],
      true,
      false,
      'VehicleTypes'
    );

    const { mainModule } = transform(model.project);

    expect(mainModule).not.toContain('disjoint[');
  });

  // Classes of different ontological natures — a person and a relator.
  it('uses the new name when separating different natures', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createRelator('Enrollment');

    const { mainModule } = transform(model.project);

    expect(mainModule).toMatch(/disj\[Person,/);
    expect(mainModule).not.toContain('disjoint[');
  });

  // Datatypes are declared disjoint from one another in their own fact block, which needs
  // at least two of them at the top of the hierarchy to have anything to separate.
  it('uses the new name for datatypes', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createDatatype('Date');
    model.createDatatype('Money');

    const { mainModule } = transform(model.project);

    expect(mainModule).toContain('fact additionalDatatypeFacts');
    expect(mainModule).toMatch(/disj\[Date,Money\]|disj\[Money,Date\]/);
    expect(mainModule).not.toContain('disjoint[');
  });

  // One datatype has nothing to be separated from, so the block states only what Datatype is.
  it('says nothing about disjointness for a single datatype', () => {
    const model = new Project().createModel();
    model.createKind('Person');
    model.createDatatype('Date');

    const { mainModule } = transform(model.project);

    expect(mainModule).toContain('fact additionalDatatypeFacts');
    expect(mainModule).not.toMatch(/disj\[Date\]/);
  });

  // A generalization set marked disjoint says its children do not overlap.
  it('uses the new name for a disjoint generalization set', () => {
    const model = new Project().createModel();
    const vehicle = model.createKind('Vehicle');
    const car = model.createSubkind('Car');
    const truck = model.createSubkind('Truck');
    model.createGeneralizationSet(
      [model.createGeneralization(vehicle, car), model.createGeneralization(vehicle, truck)],
      true,
      false,
      'VehicleTypes'
    );

    const { mainModule } = transform(model.project);

    expect(mainModule).toMatch(/disj\[Car,Truck\]|disj\[Truck,Car\]/);
    expect(mainModule).not.toContain('disjoint[');
  });

  // A generalization set that is not disjoint says nothing: an instance may belong to both
  // children, which is the point of marking it overlapping.
  it('says nothing for an overlapping generalization set', () => {
    const model = new Project().createModel();
    const person = model.createKind('Person');
    const student = model.createRole('Student');
    const employee = model.createRole('Employee');
    model.createGeneralizationSet(
      [model.createGeneralization(person, student), model.createGeneralization(person, employee)],
      false,
      false,
      'PersonRoles'
    );

    const { mainModule } = transform(model.project);

    expect(mainModule).not.toMatch(/disj\[Student,Employee\]/);
  });
});
