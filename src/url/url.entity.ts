import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity()
export class Url {
  @PrimaryGeneratedColumn('uuid')
  declare id: string;

  @Column()
  declare originalUrl: string;

  @Column({ unique: true })
  declare shortCode: string;

  @CreateDateColumn()
  declare createdAt: Date;

  @Column({ default: 0 })
  declare clicks: number;
}