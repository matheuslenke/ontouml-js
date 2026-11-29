import { Graph } from '@libs/ontouml2db/graph/Graph';
import { Tracker } from '@libs/ontouml2db/tracker/Tracker';
export interface IStrategy {
    run(graph: Graph, tracker: Tracker): void;
}
