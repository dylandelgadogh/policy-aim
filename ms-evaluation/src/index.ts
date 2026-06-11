/**
 * ms-evaluation
 * ms-evaluation
 *
 * @author Dylan
 */

// Cargar variables de entorno desde archivo .env
import * as dotenv from 'dotenv';
dotenv.config();

import * as Hapi from "@hapi/hapi";
import { msEvaluationRoutes } from './routes/ms-evaluation.route';
import { contextServerMiddleware, responseHeadersMiddleware } from './middleware/context';
import { HealthPlugin } from 'hapi-k8s-health';
import { validateEnvironments } from './utils/environment';
import { connectToDatabase } from './utils/database';

const init = async () => {
  // Conectar a la base de datos
  await connectToDatabase();

  const server = Hapi.server({
    port: process.env.PORT || 8081,
    host: '0.0.0.0',
    routes: {
      cors: {
        origin: ["*"]
      }
    }
  });

  // Registra el path /liveness y /readiness para que se puedan hacer pruebas de salud
  await server.register({
    plugin: HealthPlugin,
    options: {
      livenessProbes: {
        status: () => Promise.resolve('OK')
      },
      readinessProbes: {
        environments: () => {
          try {
            validateEnvironments();
            return Promise.resolve('OK');
          } catch (error: any) {
            return Promise.reject(error.message);
          }
        }
      }
    }
  });

  // Contexto de la aplicación (incluye logging automático de requests)
  contextServerMiddleware(server);
  // Headers de respuesta (incluye logging automático de responses)
  responseHeadersMiddleware(server);
  // Inicia los routes
  msEvaluationRoutes(server);
  // Inicia el servidor
  await server.start();
  console.info(`[ms-evaluation] Server running on ${server.info.uri}`);
};

process.on('unhandledRejection', (err) => {
  console.error(err);
  process.exit(1);
});

init();
