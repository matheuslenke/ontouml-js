import { NodeProperty } from '@libs/ontouml2db/graph/NodeProperty';
import { Node } from '@libs/ontouml2db/graph/Node';
import { Graph } from '@libs/ontouml2db/graph//Graph';
import { Tracker } from '@libs/ontouml2db/tracker/Tracker';
export declare class SolvesMultivaluedProperty {
    static solves(graph: Graph, tracker: Tracker): void;
    static transformPropertyIntoNode(property: NodeProperty, node: Node, graph: Graph, tracker: Tracker): void;
    static doTracking(tracedNode: Node, joinedNode: Node, property: NodeProperty, graph: Graph, tracker: Tracker): void;
}
