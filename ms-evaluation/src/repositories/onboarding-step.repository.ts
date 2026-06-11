import { Context } from '../middleware/context';
import { OnboardingStep } from './models/onboarding-step.entity';

export interface OnboardingStepRepository {
    findById(ctx: Context, id: string): Promise<OnboardingStep | null>;
    findByRequestId(ctx: Context, requestId: string): Promise<OnboardingStep[]>;
    save(ctx: Context, step: OnboardingStep): Promise<OnboardingStep>;
    saveAll(ctx: Context, steps: OnboardingStep[]): Promise<OnboardingStep[]>;
}
