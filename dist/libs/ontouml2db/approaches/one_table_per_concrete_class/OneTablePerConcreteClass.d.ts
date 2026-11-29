import { IStrategy } from '@libs/ontouml2db/approaches/IStrategy';
import { Graph } from '@libs/ontouml2db/graph/Graph';
import { Tracker } from '@libs/ontouml2db/tracker/Tracker';
export declare class OneTablePerConcreteClass implements IStrategy {
    run(graph: Graph, tracker: Tracker): void;
}
