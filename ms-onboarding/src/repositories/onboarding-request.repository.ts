import { Context } from '../middleware/context';
import { OnboardingRequest } from './models/onboarding-request.entity';

export interface OnboardingRequestRepository {
    findById(ctx: Context, id: string): Promise<OnboardingRequest | null>;
    findByClientId(ctx: Context, clientId: string): Promise<OnboardingRequest[]>;
    findAll(ctx: Context): Promise<OnboardingRequest[]>;
    save(ctx: Context, request: OnboardingRequest): Promise<OnboardingRequest>;
}
