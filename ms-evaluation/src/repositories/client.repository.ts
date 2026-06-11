import { Context } from '../middleware/context';
import { Client } from './models/client.entity';

export interface ClientRepository {
    findById(ctx: Context, id: string): Promise<Client | null>;
    findByDocumentNumber(ctx: Context, documentType: string, documentNumber: string): Promise<Client | null>;
    save(ctx: Context, client: Client): Promise<Client>;
}
