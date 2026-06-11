import { Request, ResponseToolkit } from '@hapi/hapi';
import * as Boom from '@hapi/boom';
import { MsOnboardingService } from '../services/ms-onboarding.service';
import { getLogger } from '../utils/logger';
import { Context, ContextRequestApplicationState } from '../middleware/context';

import { ClientRepositoryImpl } from '../repositories/impl/client.repository.impl';
import { OnboardingRequestRepositoryImpl } from '../repositories/impl/onboarding-request.repository.impl';
import { OnboardingStepRepositoryImpl } from '../repositories/impl/onboarding-step.repository.impl';
import { DocumentRepositoryImpl } from '../repositories/impl/document.repository.impl';
import { PolicyRepositoryImpl } from '../repositories/impl/policy.repository.impl';

export class MsOnboardingController {
    constructor() {}

    private getContext(request: Request): Context {
        return (request.app as ContextRequestApplicationState).context;
    }

    private getService(ctx: Context): MsOnboardingService {
        const clientRepo = new ClientRepositoryImpl(ctx);
        const requestRepo = new OnboardingRequestRepositoryImpl(ctx);
        const stepRepo = new OnboardingStepRepositoryImpl(ctx);
        const documentRepo = new DocumentRepositoryImpl(ctx);
        const policyRepo = new PolicyRepositoryImpl(ctx);

        return new MsOnboardingService(ctx, clientRepo, requestRepo, stepRepo, documentRepo, policyRepo);
    }

    async createRequest(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).info('MsOnboardingController.createRequest - Recibida petición');
        try {
            const payload = request.payload as {
                documentType: string;
                documentNumber: string;
                productCode: string;
                requestedCoverage: number;
            };

            if (!payload || !payload.documentType || !payload.documentNumber || !payload.productCode || !payload.requestedCoverage) {
                return Boom.badRequest('Campos requeridos faltantes');
            }

            const service = this.getService(ctx);
            const result = await service.createRequest(
                payload.documentType,
                payload.documentNumber,
                payload.productCode,
                payload.requestedCoverage
            );

            return h.response(result).code(201);
        } catch (error: any) {
            getLogger(ctx).error(`Error en createRequest: ${error.message}`, error);
            return Boom.internal('Error interno al crear solicitud');
        }
    }

    async submitPersonalData(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).info(`MsOnboardingController.submitPersonalData - Solicitud ${request.params.id}`);
        try {
            const id = request.params.id;
            const payload = request.payload as {
                fullName: string;
                birthDate: string;
                email: string;
                phone: string;
            };

            if (!payload || !payload.fullName || !payload.birthDate || !payload.email || !payload.phone) {
                return Boom.badRequest('Campos requeridos faltantes');
            }

            const service = this.getService(ctx);
            const result = await service.submitPersonalData(
                id,
                payload.fullName,
                new Date(payload.birthDate),
                payload.email,
                payload.phone
            );

            return h.response(result).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en submitPersonalData: ${error.message}`, error);
            return Boom.internal(error.message || 'Error interno al guardar datos personales');
        }
    }

    async submitDocuments(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).info(`MsOnboardingController.submitDocuments - Solicitud ${request.params.id}`);
        try {
            const id = request.params.id;
            const payload = request.payload as {
                files: { documentType: string; fileReference: string }[];
            };

            if (!payload || !payload.files || !Array.isArray(payload.files) || payload.files.length === 0) {
                return Boom.badRequest('Lista de documentos requerida');
            }

            const service = this.getService(ctx);
            const result = await service.submitDocuments(id, payload.files);

            return h.response(result).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en submitDocuments: ${error.message}`, error);
            return Boom.internal(error.message || 'Error interno al procesar documentos');
        }
    }

    async emitPolicy(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).info(`MsOnboardingController.emitPolicy - Solicitud ${request.params.id}`);
        try {
            const id = request.params.id;
            const service = this.getService(ctx);
            const policy = await service.emitPolicy(id);

            return h.response(policy).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en emitPolicy: ${error.message}`, error);
            return Boom.badRequest(error.message || 'Error al emitir la póliza');
        }
    }

    async getStatus(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).debug(`MsOnboardingController.getStatus - Solicitud ${request.params.id}`);
        try {
            const id = request.params.id;
            const service = this.getService(ctx);
            const status = await service.getRequestStatus(id);

            if (!status) {
                return Boom.notFound('Solicitud no encontrada');
            }

            return h.response(status).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en getStatus: ${error.message}`, error);
            return Boom.internal('Error al obtener estado');
        }
    }

    async getAllRequests(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).debug('MsOnboardingController.getAllRequests');
        try {
            const service = this.getService(ctx);
            const list = await service.getAllRequests();
            return h.response(list).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en getAllRequests: ${error.message}`, error);
            return Boom.internal('Error al obtener listado general');
        }
    }

    async cancelRequest(request: Request, h: ResponseToolkit) {
        const ctx = this.getContext(request);
        getLogger(ctx).info(`MsOnboardingController.cancelRequest - Solicitud ${request.params.id}`);
        try {
            const id = request.params.id;
            const service = this.getService(ctx);
            const result = await service.cancelRequest(id);
            return h.response(result).code(200);
        } catch (error: any) {
            getLogger(ctx).error(`Error en cancelRequest: ${error.message}`, error);
            return Boom.internal(error.message || 'Error al cancelar solicitud');
        }
    }
}