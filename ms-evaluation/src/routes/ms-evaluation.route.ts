import { Server } from "@hapi/hapi";
import { MsEvaluationController } from '../controllers/ms-evaluation.controller';

export const msEvaluationRoutes = (server: Server) => {
  const controller = new MsEvaluationController();

  server.route({
    method: 'POST',
    path: '/api/evaluation/evaluate',
    handler: (request, h) => controller.evaluate(request, h)
  });

  server.route({
    method: 'GET',
    path: '/api/evaluation/pending',
    handler: (request, h) => controller.getPending(request, h)
  });
};
