import { pino } from 'pino';
import { pinoCaller } from 'pino-caller';
import moment from 'moment';
import { Context } from '../middleware/context';
import path from 'path';
import { environmentConfig } from './environment';

const options = {
  level: environmentConfig.getLogLevel(),
  timestamp: () => `,"time":"${moment().format('DD-MM-YYYY HH:mm:ss.SSS')}"`,
  minLength: 4096,
  sync: false,
  formatters: {
    level: (label: any) => ({ level: label }),
    log: (obj: any) => {
      const callerInfo = obj.caller.split(path.sep).pop();
      const callerParts = callerInfo.split(':');
      const file = callerParts[0];
      const line = callerParts[1];
      return {
        ...obj,
        caller: `${file}:${line}`,
        system: 'ms-onboarding'
      };
    }
  }
};

const logger = pinoCaller(pino(options));

export const getLogger = (ctx: Context, debugObject?: Record<string, any>) => {
  const isDebugLevel = environmentConfig.getLogLevel() === 'debug';
  
  let loggerInstance = logger.child({ transactionId: ctx.transactionId })
    .child({ applicationId: ctx.applicationId })
    .child({ processId: ctx.processId })
    .child({ artifactChain: ctx.artifactChain });

  // Solo agregar el objeto de debug si el nivel de log es 'debug' y se proporcionó un objeto
  if (isDebugLevel && debugObject) {
    // Agregar cada propiedad del objeto como un campo separado en el logger
    Object.keys(debugObject).forEach(key => {
      loggerInstance = loggerInstance.child({ [key]: debugObject[key] });
    });
  }

  return loggerInstance;
}