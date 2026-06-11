import { PolicyRepository } from '../policy.repository';
import { Policy } from '../models/policy.entity';
import { AppDataSource } from '../../utils/database';
import { Context } from '../../middleware/context';
import { getLogger } from '../../utils/logger';
import { Repository } from 'typeorm';

export class PolicyRepositoryImpl implements PolicyRepository {
    private readonly repository: Repository<Policy>;

    constructor(private readonly ctx: Context) {
        this.repository = AppDataSource.getRepository(Policy);
    }

    async findByRequestId(ctx: Context, requestId: string): Promise<Policy | null> {
        getLogger(ctx).debug(`PolicyRepositoryImpl.findByRequestId: requestId=${requestId}`);
        return this.repository.findOne({ where: { requestId } });
    }

    async findByClientId(ctx: Context, clientId: string): Promise<Policy[]> {
        getLogger(ctx).debug(`PolicyRepositoryImpl.findByClientId: clientId=${clientId}`);
        return this.repository.find({ where: { clientId }, order: { issuedAt: 'DESC' } });
    }

    async save(ctx: Context, policy: Policy): Promise<Policy> {
        getLogger(ctx).debug(`PolicyRepositoryImpl.save: policyNumber=${policy.policyNumber}`);
        return this.repository.save(policy);
    }
}
