import { EvaluationResultRepository } from '../evaluation-result.repository';
import { EvaluationResult } from '../models/evaluation-result.entity';
import { AppDataSource } from '../../utils/database';
import { Context } from '../../middleware/context';
import { getLogger } from '../../utils/logger';
import { Repository } from 'typeorm';

export class EvaluationResultRepositoryImpl implements EvaluationResultRepository {
    private readonly repository: Repository<EvaluationResult>;

    constructor(private readonly ctx: Context) {
        this.repository = AppDataSource.getRepository(EvaluationResult);
    }

    async findById(ctx: Context, id: string): Promise<EvaluationResult | null> {
        getLogger(ctx).debug(`EvaluationResultRepositoryImpl.findById: id=${id}`);
        return this.repository.findOne({ where: { id } });
    }

    async findByRequestId(ctx: Context, requestId: string): Promise<EvaluationResult | null> {
        getLogger(ctx).debug(`EvaluationResultRepositoryImpl.findByRequestId: requestId=${requestId}`);
        return this.repository.findOne({ where: { requestId } });
    }

    async save(ctx: Context, result: EvaluationResult): Promise<EvaluationResult> {
        getLogger(ctx).debug(`EvaluationResultRepositoryImpl.save: decision=${result.decision}`);
        return this.repository.save(result);
    }
}
