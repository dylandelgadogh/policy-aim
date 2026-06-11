import { ClientRepository } from '../client.repository';
import { Client } from '../models/client.entity';
import { AppDataSource } from '../../utils/database';
import { Context } from '../../middleware/context';
import { getLogger } from '../../utils/logger';
import { Repository } from 'typeorm';

export class ClientRepositoryImpl implements ClientRepository {
    private readonly repository: Repository<Client>;

    constructor(private readonly ctx: Context) {
        this.repository = AppDataSource.getRepository(Client);
    }

    async findById(ctx: Context, id: string): Promise<Client | null> {
        getLogger(ctx).debug(`ClientRepositoryImpl.findById: id=${id}`);
        return this.repository.findOne({ where: { id } });
    }

    async findByDocumentNumber(ctx: Context, documentType: string, documentNumber: string): Promise<Client | null> {
        getLogger(ctx).debug(`ClientRepositoryImpl.findByDocumentNumber: type=${documentType}, number=${documentNumber}`);
        return this.repository.findOne({ where: { documentType, documentNumber } });
    }

    async save(ctx: Context, client: Client): Promise<Client> {
        getLogger(ctx).debug(`ClientRepositoryImpl.save: client=${client.fullName}`);
        return this.repository.save(client);
    }
}
