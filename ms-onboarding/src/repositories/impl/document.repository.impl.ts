import { DocumentRepository } from '../document.repository';
import { Document } from '../models/document.entity';
import { AppDataSource } from '../../utils/database';
import { Context } from '../../middleware/context';
import { getLogger } from '../../utils/logger';
import { Repository } from 'typeorm';

export class DocumentRepositoryImpl implements DocumentRepository {
    private readonly repository: Repository<Document>;

    constructor(private readonly ctx: Context) {
        this.repository = AppDataSource.getRepository(Document);
    }

    async findByRequestId(ctx: Context, requestId: string): Promise<Document[]> {
        getLogger(ctx).debug(`DocumentRepositoryImpl.findByRequestId: requestId=${requestId}`);
        return this.repository.find({ where: { requestId }, order: { uploadedAt: 'ASC' } });
    }

    async save(ctx: Context, document: Document): Promise<Document> {
        getLogger(ctx).debug(`DocumentRepositoryImpl.save: requestId=${document.requestId}, type=${document.documentType}`);
        return this.repository.save(document);
    }
}
