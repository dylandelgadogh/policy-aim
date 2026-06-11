import { Server, RequestApplicationState, ResponseObject, Request, ResponseToolkit } from "@hapi/hapi";
import {v4 as uuidv4, v4} from 'uuid';
import { getLogger } from '../utils/logger';

export interface ContextRequestApplicationState extends RequestApplicationState {
    context: Context
}

export class Context {
    applicationId: string;
    transactionId: string;
    processId: string;
    artifactChain: string;
}

const transactionIDHeader = "Transaction-ID"
const applicationIDHeader = "Application-ID"
const processIDHeader = "Process-ID"
const artifactChainHeader = "Artifact-Chain"

/**
 * Rutas que deben ser excluidas del logging automático
 */
const EXCLUDED_PATHS = ['/liveness', '/readiness'];

/**
 * Verifica si una ruta debe ser excluida del logging
 */
const shouldExcludePath = (path: string): boolean => {
  return EXCLUDED_PATHS.some(excludedPath => path.startsWith(excludedPath));
};

export const contextServerMiddleware = (server: Server) => {
    server.ext({
        type: 'onRequest',
        method: (request: Request, h: ResponseToolkit) => {
            // Obtener los headers
            const headers = request.headers;

            const applicationId = String(headers[applicationIDHeader] || "");
            const transactionId = String(headers[transactionIDHeader] || uuidv4());
            const processId = String(headers[processIDHeader] || uuidv4());
            
            // Obtener artifactChain del header y concatenar con el system actual
            const existingArtifactChain = String(headers[artifactChainHeader] || "");
            const currentSystem = 'ms-onboarding';
            const artifactChain = existingArtifactChain 
                ? `${existingArtifactChain} | ${currentSystem}`
                : currentSystem;

            // Crear un objeto de contexto y establecer los headers
            const context = {
                applicationId,
                transactionId,
                processId,
                artifactChain
            };

            // Establecer el objeto de contexto en el objeto de solicitud
            (request.app as ContextRequestApplicationState).context = context;

            // Logging automático del request
            const path = request.url.pathname;
            if (!shouldExcludePath(path)) {
                // Guardar el tiempo de inicio para calcular la duración
                (request.app as any).requestStartTime = Date.now();

                const logger = getLogger(context);
                
                // Preparar información del request
                const requestInfo: Record<string, any> = {
                    method: request.method.toUpperCase(),
                    path: path,
                    query: request.query,
                    headers: {
                        'user-agent': request.headers['user-agent'],
                        'content-type': request.headers['content-type'],
                        'accept': request.headers['accept']
                    }
                };

                // Agregar payload si existe (solo para métodos que pueden tener body)
                if (['POST', 'PUT', 'PATCH'].includes(request.method.toUpperCase()) && request.payload) {
                    requestInfo.payload = request.payload;
                }

                logger.info('Incoming request', requestInfo);
            }

            // Continuar con el ciclo de vida de la solicitud
            return h.continue;
        }
    });
};

export const responseHeadersMiddleware = (server: Server) => {
    server.ext('onPreResponse', (request: Request, h: ResponseToolkit) => {
        const ctx = (request.app as ContextRequestApplicationState).context
        const response = request.response as ResponseObject;
        if (response && response.header) {
            response.header(transactionIDHeader, ctx.transactionId);
            response.header(applicationIDHeader, ctx.applicationId);
            response.header(processIDHeader, ctx.processId);
            response.header(artifactChainHeader, ctx.artifactChain);
        } else {
            console.log("No response header")
        }

        // Logging automático del response
        const path = request.url.pathname;
        if (!shouldExcludePath(path)) {
            const logger = getLogger(ctx);
            const requestStartTime = (request.app as any).requestStartTime;
            const duration = requestStartTime ? Date.now() - requestStartTime : 0;

            const responseObj = request.response;
            const statusCode = responseObj && 'statusCode' in responseObj ? responseObj.statusCode : 
                              responseObj && 'output' in responseObj && (responseObj as any).output ? (responseObj as any).output.statusCode : 
                              500;

            // Preparar información del response
            const responseInfo: Record<string, any> = {
                method: request.method.toUpperCase(),
                path: path,
                statusCode: statusCode,
                duration: `${duration}ms`
            };

            // Agregar información de error si existe
            if (responseObj && 'isBoom' in responseObj && (responseObj as any).isBoom) {
                const boomError = responseObj as any;
                responseInfo.error = {
                    message: boomError.message,
                    statusCode: boomError.output?.statusCode
                };
            }

            // Log level según el status code
            if (statusCode >= 500) {
                logger.error('Outgoing response', responseInfo);
            } else if (statusCode >= 400) {
                logger.warn('Outgoing response', responseInfo);
            } else {
                logger.info('Outgoing response', responseInfo);
            }
        }

        return h.continue;
    });
};