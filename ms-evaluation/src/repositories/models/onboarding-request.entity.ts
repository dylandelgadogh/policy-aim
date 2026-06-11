import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

@Entity({ schema: 'aim', name: 'onboarding_requests' })
export class OnboardingRequest {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'client_id', type: 'uuid' })
    clientId: string;

    @Column({ name: 'product_code', length: 50 })
    productCode: string;

    @Column({ name: 'requested_coverage', type: 'numeric', precision: 15, scale: 2 })
    requestedCoverage: number;

    @Column({ name: 'status', length: 20 })
    status: string; // DRAFT | IN_PROGRESS | COMPLETED | REJECTED | CANCELLED

    @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at', type: 'timestamp with time zone' })
    updatedAt: Date;
}
