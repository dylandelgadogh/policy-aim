import { Context } from '../middleware/context';
import { getLogger } from '../utils/logger';
import { EvaluationResult } from '../repositories/models/evaluation-result.entity';
import { OnboardingStep } from '../repositories/models/onboarding-step.entity';
import { OnboardingRequest } from '../repositories/models/onboarding-request.entity';
import { Client } from '../repositories/models/client.entity';

import { ClientRepository } from '../repositories/client.repository';
import { OnboardingRequestRepository } from '../repositories/onboarding-request.repository';
import { OnboardingStepRepository } from '../repositories/onboarding-step.repository';
import { EvaluationResultRepository } from '../repositories/evaluation-result.repository';
import { AppDataSource } from '../utils/database';

export class MsEvaluationService {
    constructor(
        private readonly ctx: Context,
        private readonly clientRepo: ClientRepository,
        private readonly requestRepo: OnboardingRequestRepository,
        private readonly stepRepo: OnboardingStepRepository,
        private readonly evalResultRepo: EvaluationResultRepository
    ) {
        getLogger(this.ctx).debug('MsEvaluationService inicializado');
    }

    async evaluate(requestId: string, forceApproved?: boolean): Promise<any> {
        getLogger(this.ctx).info(`Iniciando evaluación de solicitud: ${requestId} (forceApproved=${forceApproved})`);

        const request = await this.requestRepo.findById(this.ctx, requestId);
        if (!request) {
            throw new Error('Solicitud de onboarding no encontrada');
        }

        const client = await this.clientRepo.findById(this.ctx, request.clientId);
        if (!client) {
            throw new Error('Cliente no encontrado');
        }

        const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
        const evalStep = steps.find(s => s.stepName === 'EVALUACION');
        const emissionStep = steps.find(s => s.stepName === 'EMISION');



        // Flujo de evaluación normal
        // Generamos un puntaje aleatorio de 50 a 100
        const score = parseFloat((50 + Math.random() * 50).toFixed(2));
        getLogger(this.ctx).info(`Score calculado para cliente: ${score}`);

        const isApproved = score >= 60.0;
        
        const evalResult = new EvaluationResult();
        evalResult.requestId = requestId;
        evalResult.score = score;
        evalResult.evaluatedAt = new Date();

        if (isApproved) {
            evalResult.decision = 'APPROVED';
            evalResult.flags = {};
            await this.evalResultRepo.save(this.ctx, evalResult);

            if (evalStep) {
                evalStep.status = 'OK';
                evalStep.errorCode = null;
                evalStep.errorDetail = null;
                evalStep.completedAt = new Date();
                await this.stepRepo.save(this.ctx, evalStep);
            }

            // Llamar al microservicio de Onboarding para emitir la póliza asíncronamente
            this.triggerPolicyEmission(requestId).catch(err => {
                getLogger(this.ctx).error(`Error al gatillar emisión de póliza: ${err.message}`, err);
            });

            return {
                status: 'APPROVED',
                score,
                decision: 'APPROVED'
            };
        } else {
            // Rechazado
            evalResult.decision = 'REJECTED';
            evalResult.rejectionReason = 'Score de evaluación por debajo del mínimo de riesgo';
            evalResult.errorCode = 'SCORE_TOO_LOW';
            evalResult.flags = { SCORE_TOO_LOW: true };
            await this.evalResultRepo.save(this.ctx, evalResult);

            if (evalStep) {
                evalStep.status = 'FAILED';
                evalStep.errorCode = 'SCORE_TOO_LOW';
                evalStep.errorDetail = 'Score de evaluación por debajo del mínimo de riesgo';
                evalStep.completedAt = new Date();
                await this.stepRepo.save(this.ctx, evalStep);
            }

            if (emissionStep) {
                emissionStep.status = 'SKIPPED';
                await this.stepRepo.save(this.ctx, emissionStep);
            }

            // Actualizar estado de la solicitud a REJECTED
            request.status = 'REJECTED';
            request.updatedAt = new Date();
            await this.requestRepo.save(this.ctx, request);

            return {
                status: 'REJECTED',
                score,
                decision: 'REJECTED',
                reason: 'Score de evaluación por debajo del mínimo de riesgo'
            };
        }
    }

    /**
     * Llama asíncronamente a MS-Onboarding para emitir la póliza
     */
    private async triggerPolicyEmission(requestId: string): Promise<void> {
        getLogger(this.ctx).info(`Disparando HTTP POST para emitir póliza de solicitud ${requestId}`);
        
        const port = process.env.MS_ONBOARDING_PORT || '8080';
        const url = `http://localhost:${port}/api/onboarding/requests/${requestId}/emit`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Transaction-ID': this.ctx.transactionId,
                    'Application-ID': this.ctx.applicationId,
                    'Process-ID': this.ctx.processId,
                    'Artifact-Chain': this.ctx.artifactChain
                }
            });

            if (!response.ok) {
                const text = await response.text();
                getLogger(this.ctx).error(`MS-Onboarding retornó error HTTP ${response.status} en emisión: ${text}`);
            } else {
                getLogger(this.ctx).info(`MS-Onboarding completó la emisión de la póliza para ${requestId} exitosamente`);
            }
        } catch (error: any) {
            getLogger(this.ctx).error(`Fallo de red al llamar a MS-Onboarding para emisión en ${url}: ${error.message}`);
        }
    }

    /**
     * Obtiene evaluaciones pendientes de aprobación/diagnóstico para panel
     */
    async getPendingEvaluations(): Promise<any[]> {
        getLogger(this.ctx).debug('Buscando evaluaciones que quedaron pendientes/retrasadas');
        
        const stepRepository = AppDataSource.getRepository(OnboardingStep);
        const delayedSteps = await stepRepository.find({
            where: {
                stepName: 'EVALUACION',
                status: 'IN_PROGRESS',
                errorCode: 'SCORING_TIMEOUT'
            }
        });

        const results: any[] = [];
        for (const step of delayedSteps) {
            const reqRepo = AppDataSource.getRepository(OnboardingRequest);
            const request = await reqRepo.findOne({ where: { id: step.requestId } });
            
            if (request) {
                const clientRepo = AppDataSource.getRepository(Client);
                const client = await clientRepo.findOne({ where: { id: request.clientId } });
                results.push({
                    requestId: request.id,
                    productCode: request.productCode,
                    requestedCoverage: request.requestedCoverage,
                    client: client ? {
                        fullName: client.fullName,
                        documentType: client.documentType,
                        documentNumber: client.documentNumber,
                        email: client.email
                    } : null,
                    step: {
                        status: step.status,
                        errorCode: step.errorCode,
                        errorDetail: step.errorDetail,
                        startedAt: step.startedAt
                    }
                });
            }
        }

        return results;
    }
}
