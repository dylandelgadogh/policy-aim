import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ schema: 'aim', name: 'documents' })
export class Document {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'request_id', type: 'uuid' })
    requestId: string;

    @Column({ name: 'document_type', length: 50 })
    documentType: string; // DNI | DECLARACION_SALUD | CONTRATO_FIRMADO

    @Column({ name: 'file_reference', length: 255 })
    fileReference: string;

    @Column({ name: 'status', length: 20 })
    status: string; // UPLOADED | VALIDATED | REJECTED

    @Column({ name: 'rejection_reason', type: 'text', nullable: true })
    rejectionReason: string | null;

    @CreateDateColumn({ name: 'uploaded_at', type: 'timestamp with time zone' })
    uploadedAt: Date;
}
