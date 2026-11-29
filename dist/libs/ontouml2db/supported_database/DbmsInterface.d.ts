import { Graph } from '@libs/ontouml2db/graph/Graph';
import { Ontouml2DbOptions } from '@libs/ontouml2db/Ontouml2DbOptions';
export interface DbmsInterface {
    getSchema(graph: Graph): string;
    getConnectionToProtege(options: Ontouml2DbOptions): string;
}
