import { Context } from '../middleware/context';
import { Document } from './models/document.entity';

export interface DocumentRepository {
    findByRequestId(ctx: Context, requestId: string): Promise<Document[]>;
    save(ctx: Context, document: Document): Promise<Document>;
}
