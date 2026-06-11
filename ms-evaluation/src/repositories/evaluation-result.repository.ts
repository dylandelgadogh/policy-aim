import { Context } from '../middleware/context';
import { EvaluationResult } from './models/evaluation-result.entity';

export interface EvaluationResultRepository {
    findById(ctx: Context, id: string): Promise<EvaluationResult | null>;
    findByRequestId(ctx: Context, requestId: string): Promise<EvaluationResult | null>;
    save(ctx: Context, result: EvaluationResult): Promise<EvaluationResult>;
}
