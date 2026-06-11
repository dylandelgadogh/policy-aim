import { Context } from '../middleware/context';
import { OnboardingRequest } from './models/onboarding-request.entity';

export interface OnboardingRequestRepository {
    findById(ctx: Context, id: string): Promise<OnboardingRequest | null>;
    save(ctx: Context, request: OnboardingRequest): Promise<OnboardingRequest>;
}
