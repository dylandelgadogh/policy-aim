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

    async findByRequestId(ctx: Context, requestId: string): Promise<OnboardingStep[]> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.findByRequestId: requestId=${requestId}`);
        return this.repository.find({ where: { requestId }, order: { stepOrder: 'ASC' } });
    }

    async findByRequestIdAndStepName(ctx: Context, requestId: string, stepName: string): Promise<OnboardingStep | null> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.findByRequestIdAndStepName: requestId=${requestId}, stepName=${stepName}`);
        return this.repository.findOne({ where: { requestId, stepName } });
    }

    async save(ctx: Context, step: OnboardingStep): Promise<OnboardingStep> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.save: requestId=${step.requestId}, stepName=${step.stepName}`);
        return this.repository.save(step);
    }

    async saveAll(ctx: Context, steps: OnboardingStep[]): Promise<OnboardingStep[]> {
        getLogger(ctx).debug(`OnboardingStepRepositoryImpl.saveAll: count=${steps.length}`);
        return this.repository.save(steps);
    }
}
