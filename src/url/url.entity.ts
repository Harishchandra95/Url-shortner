import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity()
export class Url {
  @PrimaryGeneratedColumn()
  declare id: number;

  @Column()
  declare originalUrl: string;

  @Column({ unique: true })
  declare shortCode: string;

  @CreateDateColumn()
  declare createdAt: Date;
}