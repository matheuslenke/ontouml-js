import { DbmsInterface } from '@libs/ontouml2db/supported_database/DbmsInterface';
import { Graph } from '@libs/ontouml2db/graph/Graph';
import { NodeProperty } from '@libs/ontouml2db/graph/NodeProperty';
import { Generic } from '@libs/ontouml2db/supported_database/Generic';
import { Ontouml2DbOptions } from '@libs/ontouml2db/Ontouml2DbOptions';
export declare class H2 extends Generic implements DbmsInterface {
    constructor();
    getSchema(graph: Graph): string;
    createTableDescription(): string;
    getPKDescription(property: NodeProperty): string;
    getConnectionToProtege(options: Ontouml2DbOptions): string;
}
