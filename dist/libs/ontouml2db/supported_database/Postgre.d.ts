import { DbmsInterface } from '@libs/ontouml2db/supported_database/DbmsInterface';
import { Generic } from '@libs/ontouml2db/supported_database/Generic';
import { NodeProperty } from '@libs/ontouml2db/graph/NodeProperty';
import { Ontouml2DbOptions } from '@libs/ontouml2db/Ontouml2DbOptions';
export declare class Postgre extends Generic implements DbmsInterface {
    constructor();
    createTableDescription(): string;
    getPKDescription(property: NodeProperty): string;
    getColumnType(property: NodeProperty): string;
    getConnectionToProtege(options: Ontouml2DbOptions): string;
}
