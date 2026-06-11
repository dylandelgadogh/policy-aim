import { OnboardingRequestRepository } from '../onboarding-request.repository';
import { OnboardingRequest } from '../models/onboarding-request.entity';
import { AppDataSource } from '../../utils/database';
import { Context } from '../../middleware/context';
import { getLogger } from '../../utils/logger';
import { Repository } from 'typeorm';

export class OnboardingRequestRepositoryImpl implements OnboardingRequestRepository {
    private readonly repository: Repository<OnboardingRequest>;

    constructor(private readonly ctx: Context) {
        this.repository = AppDataSource.getRepository(OnboardingRequest);
    }

    async findById(ctx: Context, id: string): Promise<OnboardingRequest | null> {
        getLogger(ctx).debug(`OnboardingRequestRepositoryImpl.findById: id=${id}`);
        return this.repository.findOne({ where: { id } });
    }

    async findByClientId(ctx: Context, clientId: string): Promise<OnboardingRequest[]> {
        getLogger(ctx).debug(`OnboardingRequestRepositoryImpl.findByClientId: clientId=${clientId}`);
        return this.repository.find({ where: { clientId }, order: { createdAt: 'DESC' } });
    }

    async findAll(ctx: Context): Promise<OnboardingRequest[]> {
        getLogger(ctx).debug('OnboardingRequestRepositoryImpl.findAll');
        return this.repository.find({
            relations: {
                client: true,
                steps: true,
                policy: true
            },
            order: { createdAt: 'DESC' }
        });
    }

    async save(ctx: Context, request: OnboardingRequest): Promise<OnboardingRequest> {
        getLogger(ctx).debug(`OnboardingRequestRepositoryImpl.save: id=${request.id || 'new'}`);
        return this.repository.save(request);
    }
}
