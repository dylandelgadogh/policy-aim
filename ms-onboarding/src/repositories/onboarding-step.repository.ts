import { Context } from '../middleware/context';
import { OnboardingStep } from './models/onboarding-step.entity';

export interface OnboardingStepRepository {
    findByRequestId(ctx: Context, requestId: string): Promise<OnboardingStep[]>;
    findByRequestIdAndStepName(ctx: Context, requestId: string, stepName: string): Promise<OnboardingStep | null>;
    save(ctx: Context, step: OnboardingStep): Promise<OnboardingStep>;
    saveAll(ctx: Context, steps: OnboardingStep[]): Promise<OnboardingStep[]>;
}
