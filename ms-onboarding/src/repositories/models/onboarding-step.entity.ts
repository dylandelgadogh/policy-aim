import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { OnboardingRequest } from './onboarding-request.entity';

@Entity({ schema: 'aim', name: 'onboarding_steps' })
export class OnboardingStep {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'request_id', type: 'uuid' })
    requestId: string;

    @ManyToOne(() => OnboardingRequest, request => request.steps)
    @JoinColumn({ name: 'request_id' })
    request: OnboardingRequest;

    @Column({ name: 'step_name', length: 50 })
    stepName: string; // DATOS_PERSONALES | DOCUMENTOS | EVALUACION | EMISION

    @Column({ name: 'step_order', type: 'integer' })
    stepOrder: number;

    @Column({ name: 'status', length: 20 })
    status: string; // PENDING | IN_PROGRESS | OK | FAILED | SKIPPED

    @Column({ type: 'varchar', name: 'error_code', length: 50, nullable: true })
    errorCode: string | null;

    @Column({ name: 'error_detail', type: 'text', nullable: true })
    errorDetail: string | null;

    @Column({ name: 'started_at', type: 'timestamp with time zone', nullable: true })
    startedAt: Date | null;

    @Column({ name: 'completed_at', type: 'timestamp with time zone', nullable: true })
    completedAt: Date | null;
}
