import { Request, ResponseToolkit } from '@hapi/hapi';
import * as Boom from '@hapi/boom';
import { MsEvaluationService } from '../services/ms-evaluation.service';
import { getLogger } from '../utils/logger';
import { Context, ContextRequestApplicationState } from '../middleware/context';

import { ClientRepositoryImpl } from '../repositories/impl/client.repository.impl';
import { OnboardingRequestRepositoryImpl } from '../repositories/impl/onboarding-request.repository.impl';
import { OnboardingStepRepositoryImpl } from '../repositories/impl/onboarding-step.repository.impl';
import { EvaluationResultRepositoryImpl } from '../repositories/impl/evaluation-result.repository.impl';

export class MsEvaluationController {
    constructor() {}

    private getContext(request: Request): Context {
        return (request.app as ContextRequestApplicationState).context;
    }

    private getService(ctx: Context): MsEvaluationService {
        const clientRepo = new ClientRepositoryImpl(ctx);
        const requestRepo = new OnboardingRequestRepositoryImpl(ctx);
        const stepRepo = new OnboardingStepRepositoryImpl(ctx);
        const evalResultRepo = new EvaluationResultRepositoryImpl(ctx);

        return new MsEvaluationService(ctx, clientRepo, requestRepo, stepRepo, evalResultRepo);
    }

    async evaluate(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).info('MsEvaluationController.evaluate - Recibida petición');
        try {
            const payload = request.payload as { requestId: string; forceApproved?: boolean };
            if (!payload || !payload.requestId) {
                return Boom.badRequest('requestId es requerido');
            }

            const service = this.getService(ctx);
            const result = await service.evaluate(payload.requestId, payload.forceApproved);

            return h.response(result).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en evaluate: ${error.message}`, error);
            return Boom.internal(error.message || 'Error interno al evaluar');
        }
    }

    async getPending(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).debug('MsEvaluationController.getPending');
        try {
            const service = this.getService(ctx);
            const list = await service.getPendingEvaluations();

            return h.response(list).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en getPending: ${error.message}`, error);
            return Boom.internal('Error al obtener evaluaciones pendientes');
        }
    }
}
