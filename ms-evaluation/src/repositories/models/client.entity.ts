import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity({ schema: 'aim', name: 'clients' })
export class Client {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ name: 'full_name', length: 150 })
    fullName: string;

    @Column({ name: 'document_type', length: 20 })
    documentType: string;

    @Column({ name: 'document_number', length: 20 })
    documentNumber: string;

    @Column({ name: 'birth_date', type: 'date' })
    birthDate: Date;

    @Column({ name: 'email', length: 254 })
    email: string;

    @Column({ name: 'phone', length: 20 })
    phone: string;

    @CreateDateColumn({ name: 'created_at', type: 'timestamp with time zone' })
    createdAt: Date;
}
