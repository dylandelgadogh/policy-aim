import * as dotenv from 'dotenv';
dotenv.config();

export class EnvironmentConfig {
    private static instance: EnvironmentConfig;

    /**
     * Obtiene la instancia única de EnvironmentConfig
     */
    static getInstance(): EnvironmentConfig {
        if (!EnvironmentConfig.instance) {
            EnvironmentConfig.instance = new EnvironmentConfig();
        }
        return EnvironmentConfig.instance;
    }

    // ============================================
    // Variables Generales
    // ============================================

    getLogLevel(): string {
        return process.env.LOG_LEVEL || 'info';
    }

    // ============================================
    // Variables de Base de Datos PostgreSQL
    // ============================================

    getDatabaseConfig(): DatabaseConfig {
        return {
            host: process.env.DATABASE_HOST || 'localhost',
            port: process.env.DATABASE_PORT || '5432',
            database: process.env.DATABASE_NAME || 'database',
            user: process.env.DATABASE_USER || 'postgres',
            password: process.env.DATABASE_PASSWORD || '',
            ssl: process.env.DATABASE_SSL === 'true' || process.env.DATABASE_SSL === 'require'
        };
    }

    // ============================================
    // Variables de Base de Datos PostgreSQL (Prometheus)
    // ============================================

    getPrometheusConfig(): DatabaseConfig {
        return {
            host: process.env.PROMETHEUS_HOST || 'localhost',
            port: process.env.PROMETHEUS_PORT || '5432',
            database: process.env.PROMETHEUS_DATABASE || 'prometheus',
            user: process.env.PROMETHEUS_USER || 'postgres',
            password: process.env.PROMETHEUS_PASSWORD || '',
            ssl: process.env.PROMETHEUS_SSL === 'true' || process.env.PROMETHEUS_SSL === 'require'
        };
    }

    // ============================================
    // Variables de Google Sheets
    // ============================================

    getGoogleSheetsConfig(): GoogleSheetsConfig {
        return {
            spreadsheetId: process.env.GOOGLE_SHEETS_SPREADSHEET_ID || '',
            name: process.env.GOOGLE_SHEETS_NAME || '',
            range: process.env.GOOGLE_SHEETS_RANGE || ''
        };
    }
    
    // ============================================
    // Variables de Detección de Bases de Datos por Lenguaje
    // ============================================

    getDatabasesDetectConfig(): DatabasesDetectConfig {
        return {
            pythonDatabases: process.env.PYTHON_DATABASES_DETECT || '',
            nodeDatabases: process.env.NODE_DATABASES_DETECT || '',
            javaDatabases: process.env.JAVA_DATABASES_DETECT || '',
            csharpDatabases: process.env.CSHARP_DATABASES_DETECT || '',
            goDatabases: process.env.GO_DATABASES_DETECT || '',
            dotNetDatabases: process.env.DOTNET_DATABASES_DETECT || '',
        };
    }

    // ============================================
    // Variables de Detección de APIs por Lenguaje
    // ============================================

    getApisDetectConfig(): ApisDetectConfig {
        return {
            pythonApis: process.env.PYTHON_APIS_DETECT || '',
            nodeApis: process.env.NODE_APIS_DETECT || '',
            javaApis: process.env.JAVA_APIS_DETECT || '',
            csharpApis: process.env.CSHARP_APIS_DETECT || '',
            goApis: process.env.GO_APIS_DETECT || '',
            dotNetApis: process.env.DOTNET_APIS_DETECT || '',
        };
    }

    // ============================================
    // Variables de APIs Externas
    // ============================================

    getApiUrl(): string {
        return process.env.API_URL || '';
    }
}

export interface DatabaseConfig {
    host: string;
    port: string;
    database: string;
    user: string;
    password: string;
    ssl: boolean;
}

export interface GoogleSheetsConfig {
    spreadsheetId: string;
    name: string;
    range: string;
}

export interface DatabasesDetectConfig {
    pythonDatabases: string;
    nodeDatabases: string;
    javaDatabases: string;
    csharpDatabases: string;
    goDatabases: string;
    dotNetDatabases: string;
}

export interface ApisDetectConfig {
    pythonApis: string;
    nodeApis: string;
    javaApis: string;
    csharpApis: string;
    goApis: string;
    dotNetApis: string;
}

// ============================================
// Validación de Variables de Entorno
// ============================================

/**
 * Valida que las variables de entorno requeridas estén presentes
 * @throws Error si faltan variables requeridas
 */
export const validateEnvironments = (): void => {
    const required: string[] = [];
    
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
        throw new Error(`Faltan variables de entorno requeridas: ${missing.join(', ')}`);
    }
};

// ============================================
// Export del Singleton (para uso en producción)
// ============================================

export const environmentConfig = EnvironmentConfig.getInstance();