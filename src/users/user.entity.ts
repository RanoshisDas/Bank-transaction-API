import {Column, Entity, OneToMany, PrimaryGeneratedColumn} from 'typeorm';
import {Transaction} from "../transactions/transaction.entity";

@Entity()
export class User {
    @PrimaryGeneratedColumn()
    id: number;

    @Column({ unique: true })
    email: string;

    @Column({ unique: true })
    contact: string;

    @Column({ default: false})
    isClosed: boolean;

    @Column()
    name: string;

    @Column()
    password: string;

    @Column({default:0})
    balance: number;

    @OneToMany(()=>Transaction,(transaction)=>transaction.user)
    transactions: Transaction[] ;
}