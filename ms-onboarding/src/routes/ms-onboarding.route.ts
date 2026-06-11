import { Server } from "@hapi/hapi";
import { MsOnboardingController } from '../controllers/ms-onboarding.controller';

export const msOnboardingRoutes = (server: Server) => {
  const controller = new MsOnboardingController();

  server.route({
    method: 'POST',
    path: '/api/onboarding/requests',
    handler: (request, h) => controller.createRequest(request, h)
  });

  server.route({
    method: 'POST',
    path: '/api/onboarding/requests/{id}/personal-data',
    handler: (request, h) => controller.submitPersonalData(request, h)
  });

  server.route({
    method: 'POST',
    path: '/api/onboarding/requests/{id}/documents',
    handler: (request, h) => controller.submitDocuments(request, h)
  });

  server.route({
    method: 'POST',
    path: '/api/onboarding/requests/{id}/emit',
    handler: (request, h) => controller.emitPolicy(request, h)
  });

  server.route({
    method: 'GET',
    path: '/api/onboarding/requests/{id}/status',
    handler: (request, h) => controller.getStatus(request, h)
  });

  server.route({
    method: 'GET',
    path: '/api/onboarding/requests',
    handler: (request, h) => controller.getAllRequests(request, h)
  });

  server.route({
    method: 'POST',
    path: '/api/onboarding/requests/{id}/cancel',
    handler: (request, h) => controller.cancelRequest(request, h)
  });
};
