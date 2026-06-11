import { Context } from '../middleware/context';
import { Policy } from './models/policy.entity';

export interface PolicyRepository {
    findByRequestId(ctx: Context, requestId: string): Promise<Policy | null>;
    findByClientId(ctx: Context, clientId: string): Promise<Policy[]>;
    save(ctx: Context, policy: Policy): Promise<Policy>;
}
