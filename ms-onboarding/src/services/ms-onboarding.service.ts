import { Context } from '../middleware/context';
import { getLogger } from '../utils/logger';
import { Client } from '../repositories/models/client.entity';
import { OnboardingRequest } from '../repositories/models/onboarding-request.entity';
import { OnboardingStep } from '../repositories/models/onboarding-step.entity';
import { Document } from '../repositories/models/document.entity';
import { Policy } from '../repositories/models/policy.entity';
import { ClientRepository } from '../repositories/client.repository';
import { OnboardingRequestRepository } from '../repositories/onboarding-request.repository';
import { OnboardingStepRepository } from '../repositories/onboarding-step.repository';
import { DocumentRepository } from '../repositories/document.repository';
import { PolicyRepository } from '../repositories/policy.repository';
import { AppDataSource } from '../utils/database';
import { EvaluationResult } from '../repositories/models/evaluation-result.entity';

export class MsOnboardingService {
    constructor(
        private readonly ctx: Context,
        private readonly clientRepo: ClientRepository,
        private readonly requestRepo: OnboardingRequestRepository,
        private readonly stepRepo: OnboardingStepRepository,
        private readonly documentRepo: DocumentRepository,
        private readonly policyRepo: PolicyRepository
    ) {
        getLogger(this.ctx).debug('MsOnboardingService inicializado');
    }

    /**
     * Paso 1: Inicializa la solicitud de Onboarding en estado DRAFT
     */
    async createRequest(
        documentType: string,
        documentNumber: string,
        productCode: string,
        requestedCoverage: number
    ): Promise<{ request: OnboardingRequest; steps: OnboardingStep[]; client: Client }> {
        getLogger(this.ctx).info(`Iniciando solicitud de onboarding para ${documentType}-${documentNumber}`);

        // 1. Buscar o crear cliente en borrador
        let client = await this.clientRepo.findByDocumentNumber(this.ctx, documentType, documentNumber);
        if (!client) {
            getLogger(this.ctx).debug(`Cliente no existe, creando registro temporal`);
            client = new Client();
            client.documentType = documentType;
            client.documentNumber = documentNumber;
            client.fullName = 'Borrador Temporal';
            client.birthDate = new Date('1990-01-01');
            client.email = 'borrador@temporal.com';
            client.phone = '000000000';
            client = await this.clientRepo.save(this.ctx, client);
        }

        // 2. Crear Onboarding Request
        const request = new OnboardingRequest();
        request.clientId = client.id;
        request.productCode = productCode;
        request.requestedCoverage = requestedCoverage;
        request.status = 'DRAFT';
        const savedRequest = await this.requestRepo.save(this.ctx, request);

        // 3. Crear los 4 pasos iniciales
        const steps: OnboardingStep[] = [];
        const stepNames = ['DATOS_PERSONALES', 'DOCUMENTOS', 'EVALUACION', 'EMISION'];
        for (let i = 0; i < stepNames.length; i++) {
            const step = new OnboardingStep();
            step.requestId = savedRequest.id;
            step.stepName = stepNames[i];
            step.stepOrder = i + 1;
            
            if (i === 0) {
                step.status = 'IN_PROGRESS';
                step.startedAt = new Date();
            } else {
                step.status = 'PENDING';
            }
            steps.push(step);
        }
        const savedSteps = await this.stepRepo.saveAll(this.ctx, steps);

        return { request: savedRequest, steps: savedSteps, client };
    }

    /**
     * Paso 1 (Completo): Guarda datos del cliente y avanza a paso de DOCUMENTOS
     */
    async submitPersonalData(
        requestId: string,
        fullName: string,
        birthDate: Date,
        email: string,
        phone: string
    ): Promise<{ request: OnboardingRequest; steps: OnboardingStep[]; client: Client }> {
        getLogger(this.ctx).info(`Guardando datos personales de solicitud: ${requestId}`);

        const request = await this.requestRepo.findById(this.ctx, requestId);
        if (!request) {
            throw new Error('Solicitud de onboarding no encontrada');
        }

        let client = await this.clientRepo.findById(this.ctx, request.clientId);
        if (!client) {
            throw new Error('Cliente asociado no encontrado');
        }

        // Actualizar datos del cliente
        client.fullName = fullName;
        client.birthDate = birthDate;
        client.email = email;
        client.phone = phone;
        client = await this.clientRepo.save(this.ctx, client);

        // Actualizar pasos
        const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
        
        const personalDataStep = steps.find(s => s.stepName === 'DATOS_PERSONALES');
        if (personalDataStep) {
            personalDataStep.status = 'OK';
            personalDataStep.completedAt = new Date();
            await this.stepRepo.save(this.ctx, personalDataStep);
        }

        const documentsStep = steps.find(s => s.stepName === 'DOCUMENTOS');
        if (documentsStep) {
            documentsStep.status = 'IN_PROGRESS';
            documentsStep.startedAt = new Date();
            await this.stepRepo.save(this.ctx, documentsStep);
        }

        // Avanzar estado de la solicitud
        request.status = 'IN_PROGRESS';
        request.updatedAt = new Date();
        const savedRequest = await this.requestRepo.save(this.ctx, request);

        const updatedSteps = await this.stepRepo.findByRequestId(this.ctx, requestId);

        return { request: savedRequest, steps: updatedSteps, client };
    }

    /**
     * Paso 2: Sube documentos y avanza a paso de EVALUACION
     */
    async submitDocuments(
        requestId: string,
        files: { documentType: string; fileReference: string }[]
    ): Promise<{ request: OnboardingRequest; steps: OnboardingStep[]; documents: Document[] }> {
        getLogger(this.ctx).info(`Procesando documentos para solicitud: ${requestId}`);

        const request = await this.requestRepo.findById(this.ctx, requestId);
        if (!request) {
            throw new Error('Solicitud de onboarding no encontrada');
        }

        const client = await this.clientRepo.findById(this.ctx, request.clientId);
        if (!client) {
            throw new Error('Cliente asociado no encontrado');
        }

        // Guardar documentos
        const savedDocs: Document[] = [];
        for (const file of files) {
            const doc = new Document();
            doc.requestId = requestId;
            doc.documentType = file.documentType;
            doc.fileReference = file.fileReference;
            doc.status = 'UPLOADED';
            const saved = await this.documentRepo.save(this.ctx, doc);
            savedDocs.push(saved);
        }

        const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
        const docsStep = steps.find(s => s.stepName === 'DOCUMENTOS');
        const evalStep = steps.find(s => s.stepName === 'EVALUACION');

        // Simular Validación de Documentos
        // Escenario: Si el DNI termina en "00", simulamos que el documento es rechazado
        if (client.documentNumber.endsWith('00')) {
            getLogger(this.ctx).warn(`Simulando RECHAZO de documentos para DNI terminado en 00`);
            
            // Marcar documentos como rechazados
            for (const doc of savedDocs) {
                if (doc.documentType === 'DNI') {
                    doc.status = 'REJECTED';
                    doc.rejectionReason = 'DNI ilegible debido a borrosidad extrema';
                    await this.documentRepo.save(this.ctx, doc);
                }
            }

            if (docsStep) {
                docsStep.status = 'FAILED';
                docsStep.errorCode = 'DOCUMENT_REJECTED';
                docsStep.errorDetail = 'DNI presenta borrosidad extrema y firma ilegible';
                docsStep.completedAt = new Date();
                await this.stepRepo.save(this.ctx, docsStep);
            }

            request.updatedAt = new Date();
            const savedRequest = await this.requestRepo.save(this.ctx, request);
            const updatedSteps = await this.stepRepo.findByRequestId(this.ctx, requestId);

            return { request: savedRequest, steps: updatedSteps, documents: savedDocs };
        }

        // Flujo normal: documentos validados exitosamente
        for (const doc of savedDocs) {
            doc.status = 'VALIDATED';
            await this.documentRepo.save(this.ctx, doc);
        }

        if (docsStep) {
            docsStep.status = 'OK';
            docsStep.completedAt = new Date();
            await this.stepRepo.save(this.ctx, docsStep);
        }

        if (evalStep) {
            evalStep.status = 'IN_PROGRESS';
            evalStep.startedAt = new Date();
            await this.stepRepo.save(this.ctx, evalStep);
        }

        request.updatedAt = new Date();
        const savedRequest = await this.requestRepo.save(this.ctx, request);

        // Disparar evaluación asíncrona en MS-Evaluación
        this.triggerAsyncEvaluation(requestId).catch(err => {
            getLogger(this.ctx).error(`Error al gatillar evaluación asíncrona: ${err.message}`, err);
        });

        const updatedSteps = await this.stepRepo.findByRequestId(this.ctx, requestId);

        return { request: savedRequest, steps: updatedSteps, documents: savedDocs };
    }

    /**
     * Llama asíncronamente a MS-Evaluación
     */
    private async triggerAsyncEvaluation(requestId: string): Promise<void> {
        getLogger(this.ctx).info(`Disparando HTTP POST asíncrono para MS-Evaluación de solicitud ${requestId}`);
        
        const port = process.env.MS_EVALUATION_PORT || '8081';
        const url = `http://localhost:${port}/api/evaluation/evaluate`;

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Transaction-ID': this.ctx.transactionId,
                    'Application-ID': this.ctx.applicationId,
                    'Process-ID': this.ctx.processId,
                    'Artifact-Chain': this.ctx.artifactChain
                },
                body: JSON.stringify({ requestId })
            });

            if (!response.ok) {
                const text = await response.text();
                getLogger(this.ctx).error(`MS-Evaluación retornó error HTTP ${response.status}: ${text}`);
                throw new Error(`Servidor de evaluación retornó código HTTP ${response.status}`);
            } else {
                getLogger(this.ctx).info(`MS-Evaluación inició procesamiento para ${requestId} exitosamente`);
            }
        } catch (error: any) {
            getLogger(this.ctx).error(`Fallo de red al llamar a MS-Evaluación en ${url}: ${error.message}`);
            
            // MECANISMO DE CONTINGENCIA:
            // Si el sistema de scoring no se encuentra disponible (apagado o error de red), el flujo debe seguir pero registrar el error en BD
            await this.handleScoringDownFallback(requestId, error.message);
        }
    }

    /**
     * Contingencia si el sistema de scoring no se encuentra disponible.
     * Registra el error en BD (en onboarding_steps y evaluation_results) y continúa el flujo emitiendo la póliza.
     */
    private async handleScoringDownFallback(requestId: string, errorMessage: string): Promise<void> {
        getLogger(this.ctx).warn(`Iniciando contingencia por sistema de scoring no disponible para solicitud ${requestId}. Error: ${errorMessage}`);
        
        try {
            // 1. Obtener los pasos y registrar el error en el paso de EVALUACION
            const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
            const evalStep = steps.find(s => s.stepName === 'EVALUACION');
            
            if (evalStep) {
                evalStep.status = 'OK'; // Permitimos que el paso continúe
                evalStep.errorCode = 'SCORING_SYSTEM_DOWN';
                evalStep.errorDetail = `El sistema de scoring no se encuentra disponible. Detalle: ${errorMessage}`;
                evalStep.completedAt = new Date();
                await this.stepRepo.save(this.ctx, evalStep);
                getLogger(this.ctx).debug(`Paso de EVALUACION marcado como OK (con error registrado) en la base de datos`);
            }
            
            // 2. Registrar el resultado de la evaluación como APPROVED (con errorCode) para auditoría y permitir emisión
            const evalResultRepo = AppDataSource.getRepository(EvaluationResult);
            
            let evalResult = await evalResultRepo.findOne({ where: { requestId } });
            if (!evalResult) {
                evalResult = new EvaluationResult();
                evalResult.requestId = requestId;
            }
            
            evalResult.score = 100.0;
            evalResult.decision = 'APPROVED';
            evalResult.rejectionReason = null;
            evalResult.errorCode = 'SCORING_SYSTEM_DOWN';
            evalResult.flags = { SCORING_SYSTEM_DOWN: true };
            evalResult.evaluatedAt = new Date();
            
            await evalResultRepo.save(evalResult);
            getLogger(this.ctx).debug(`Resultado de evaluación guardado en la base de datos con decisión APPROVED y errorCode SCORING_SYSTEM_DOWN`);
            
            // 3. Continuar de forma asíncrona emitiendo la póliza directamente
            this.emitPolicy(requestId).catch(err => {
                getLogger(this.ctx).error(`Error al emitir póliza automáticamente por fallback para solicitud ${requestId}: ${err.message}`, err);
            });
        } catch (fallbackError: any) {
            getLogger(this.ctx).error(`Fallo crítico al ejecutar el fallback de contingencia de scoring: ${fallbackError.message}`, fallbackError);
        }
    }

    /**
     * Paso 4: Emisión de la póliza de seguros de vida
     */
    async emitPolicy(requestId: string): Promise<Policy> {
        getLogger(this.ctx).info(`Iniciando emisión de póliza para solicitud: ${requestId}`);

        const request = await this.requestRepo.findById(this.ctx, requestId);
        if (!request) {
            throw new Error('Solicitud de onboarding no encontrada');
        }

        const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
        const evalStep = steps.find(s => s.stepName === 'EVALUACION');
        const emissionStep = steps.find(s => s.stepName === 'EMISION');

        // Validar que el paso de evaluación esté en OK antes de emitir
        if (!evalStep || evalStep.status !== 'OK') {
            throw new Error('No se puede emitir la póliza. El paso de EVALUACION no se encuentra en estado OK.');
        }

        // Buscar el resultado de evaluación para validar decisión
        const evalResultRepo = AppDataSource.getRepository(EvaluationResult);
        const evalResult = await evalResultRepo.findOne({ where: { requestId } });
        if (!evalResult || evalResult.decision !== 'APPROVED') {
            throw new Error('No se puede emitir la póliza. La evaluación no está aprobada.');
        }

        // Crear la Póliza de Seguro
        const policy = new Policy();
        policy.requestId = requestId;
        policy.clientId = request.clientId;
        policy.policyNumber = `POL-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        policy.productCode = request.productCode;
        policy.coverageAmount = request.requestedCoverage;
        
        // Calcular prima estimada (ej. 0.3% de la suma asegurada anual)
        policy.premiumAmount = parseFloat((request.requestedCoverage * 0.003).toFixed(2));
        policy.startDate = new Date();
        
        // Vigencia de un año
        const endDate = new Date();
        endDate.setFullYear(endDate.getFullYear() + 1);
        policy.endDate = endDate;
        policy.status = 'ACTIVE';

        const savedPolicy = await this.policyRepo.save(this.ctx, policy);

        // Completar pasos en la BD
        if (emissionStep) {
            emissionStep.status = 'OK';
            emissionStep.completedAt = new Date();
            await this.stepRepo.save(this.ctx, emissionStep);
        }

        // Marcar la solicitud como COMPLETED
        request.status = 'COMPLETED';
        request.updatedAt = new Date();
        await this.requestRepo.save(this.ctx, request);

        getLogger(this.ctx).info(`Póliza emitida exitosamente: ${savedPolicy.policyNumber}`);
        return savedPolicy;
    }

    /**
     * Consulta consolidada del estado del onboarding
     */
    async getRequestStatus(requestId: string): Promise<any> {
        getLogger(this.ctx).debug(`Obteniendo estado consolidado para: ${requestId}`);

        const request = await this.requestRepo.findById(this.ctx, requestId);
        if (!request) {
            return null;
        }

        const client = await this.clientRepo.findById(this.ctx, request.clientId);
        const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
        const documents = await this.documentRepo.findByRequestId(this.ctx, requestId);
        
        const evalResultRepo = AppDataSource.getRepository(EvaluationResult);
        const evaluationResult = await evalResultRepo.findOne({ where: { requestId } });
        
        const policy = await this.policyRepo.findByRequestId(this.ctx, requestId);

        return {
            request,
            client,
            steps,
            documents,
            evaluationResult,
            policy
        };
    }

    /**
     * Obtiene todas las solicitudes del sistema para el Dashboard
     */
    async getAllRequests(): Promise<any[]> {
        getLogger(this.ctx).debug('Obteniendo todas las solicitudes con detalles del cliente');
        
        const requests = await this.requestRepo.findAll(this.ctx);
        const results: any[] = [];

        for (const req of requests) {
            const client = req.client;
            const steps = req.steps || [];
            const policy = req.policy;

            results.push({
                id: req.id,
                productCode: req.productCode,
                requestedCoverage: req.requestedCoverage,
                status: req.status,
                createdAt: req.createdAt,
                updatedAt: req.updatedAt,
                client: client ? {
                    fullName: client.fullName,
                    documentType: client.documentType,
                    documentNumber: client.documentNumber,
                    email: client.email
                } : null,
                steps: steps.map(s => ({
                    stepName: s.stepName,
                    status: s.status,
                    errorCode: s.errorCode,
                    errorDetail: s.errorDetail
                })),
                policyNumber: policy ? policy.policyNumber : null
            });
        }

        return results;
    }

    /**
     * Cancela manualmente una solicitud
     */
    async cancelRequest(requestId: string): Promise<OnboardingRequest> {
        getLogger(this.ctx).info(`Cancelando manualmente solicitud: ${requestId}`);
        
        const request = await this.requestRepo.findById(this.ctx, requestId);
        if (!request) {
            throw new Error('Solicitud no encontrada');
        }

        request.status = 'CANCELLED';
        request.updatedAt = new Date();
        const saved = await this.requestRepo.save(this.ctx, request);

        // Cancelar pasos pendientes o en progreso
        const steps = await this.stepRepo.findByRequestId(this.ctx, requestId);
        for (const step of steps) {
            if (step.status === 'PENDING' || step.status === 'IN_PROGRESS') {
                step.status = 'SKIPPED';
                await this.stepRepo.save(this.ctx, step);
            }
        }

        return saved;
    }
}