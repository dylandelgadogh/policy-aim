import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ schema: 'aim', name: 'policies' })
export class Policy {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'request_id', type: 'uuid' })
    requestId: string;

    @Column({ name: 'client_id', type: 'uuid' })
    clientId: string;

    @Column({ name: 'policy_number', length: 50 })
    policyNumber: string;

    @Column({ name: 'product_code', length: 50 })
    productCode: string;

    @Column({ name: 'coverage_amount', type: 'numeric', precision: 15, scale: 2 })
    coverageAmount: number;

    @Column({ name: 'premium_amount', type: 'numeric', precision: 15, scale: 2 })
    premiumAmount: number;

    @Column({ name: 'start_date', type: 'date' })
    startDate: Date;

    @Column({ name: 'end_date', type: 'date' })
    endDate: Date;

    @Column({ name: 'status', length: 20 })
    status: string; // ACTIVE | CANCELLED | EXPIRED

    @CreateDateColumn({ name: 'issued_at', type: 'timestamp with time zone' })
    issuedAt: Date;
}
