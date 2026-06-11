import { OnboardingStepRepository } from '../onboarding-step.repository';
import { OnboardingStep } from '../models/onboarding-step.entity';
import { AppDataSource } from '../../utils/database';
import { Context } from '../../middleware/context';
import { getLogger } from '../../utils/logger';
import { Repository } from 'typeorm';

export class OnboardingStepRepositoryImpl implements OnboardingStepRepository {
    private readonly repository: Repository<OnboardingStep>;

    constructor(private readonly ctx: Context) {
        this.repository = AppDataSource.getRepository(OnboardingStep);
    }

    async findById(ctx: Context, id: string): Promise<OnboardingStep | null> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.findById: id=${id}`);
        return this.repository.findOne({ where: { id } });
    }

    async findByRequestId(ctx: Context, requestId: string): Promise<OnboardingStep[]> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.findByRequestId: requestId=${requestId}`);
        return this.repository.find({ where: { requestId }, order: { stepOrder: 'ASC' } });
    }

    async save(ctx: Context, step: OnboardingStep): Promise<OnboardingStep> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.save: step=${step.stepName}, status=${step.status}`);
        return this.repository.save(step);
    }

    async saveAll(ctx: Context, steps: OnboardingStep[]): Promise<OnboardingStep[]> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.saveAll: count=${steps.length}`);
        return this.repository.save(steps);
    }
}
