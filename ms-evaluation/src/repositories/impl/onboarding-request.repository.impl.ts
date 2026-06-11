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

    async save(ctx: Context, request: OnboardingRequest): Promise<OnboardingRequest> {
        getLogger(ctx).debug(`OnboardingRequestRepositoryImpl.save: id=${request.id}, status=${request.status}`);
        return this.repository.save(request);
    }
}
