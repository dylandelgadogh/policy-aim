import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ schema: 'aim', name: 'evaluation_results' })
export class EvaluationResult {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'request_id', type: 'uuid' })
    requestId: string;

    @Column({ name: 'score', type: 'numeric', precision: 5, scale: 2 })
    score: number;

    @Column({ name: 'decision', length: 20 })
    decision: string; // APPROVED | REJECTED | REQUIRES_REVIEW

    @Column({ name: 'rejection_reason', type: 'text', nullable: true })
    rejectionReason: string | null;

    @Column({ name: 'flags', type: 'jsonb', nullable: true })
    flags: Record<string, any> | null;

    @CreateDateColumn({ name: 'evaluated_at', type: 'timestamp with time zone' })
    evaluatedAt: Date;

    @Column({ type: 'varchar', name: 'error_code', length: 50, nullable: true })
    errorCode: string | null;
}
