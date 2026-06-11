import { DataSource } from 'typeorm';
import { environmentConfig } from './environment';
import { Client } from '../repositories/models/client.entity';
import { OnboardingRequest } from '../repositories/models/onboarding-request.entity';
import { OnboardingStep } from '../repositories/models/onboarding-step.entity';
import { Document } from '../repositories/models/document.entity';
import { EvaluationResult } from '../repositories/models/evaluation-result.entity';
import { Policy } from '../repositories/models/policy.entity';

const dbConfig = environmentConfig.getDatabaseConfig();

export const AppDataSource = new DataSource({
    type: 'postgres',
    host: dbConfig.host,
    port: parseInt(dbConfig.port, 10),
    username: dbConfig.user,
    password: dbConfig.password,
    database: dbConfig.database,
    ssl: dbConfig.ssl ? { rejectUnauthorized: false } : false,
    synchronize: false, 
    logging: false,
    entities: [Client, OnboardingRequest, OnboardingStep, Document, EvaluationResult, Policy],
    applicationName: 'ms-onboarding_api', // Identificación de la conexión para trazabilidad
});

export const connectToDatabase = async (): Promise<void> => {
    try {
        if (!AppDataSource.isInitialized) {
            await AppDataSource.initialize();
            console.info('[database] [ms-onboarding] Conexión establecida exitosamente con PostgreSQL');
        }
    } catch (error: any) {
        console.error('[database] [ms-onboarding] Error de conexión a PostgreSQL:', error.message);
        throw error;
    }
};
export { DataSource };
export type { DataSource as DataSourceType };
