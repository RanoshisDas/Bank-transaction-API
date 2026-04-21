import {Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn} from "typeorm";
import {User} from "../users/user.entity";

@Entity()
export class Transaction {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    preAmount: number;

    @Column()
    postAmount: number;

    @Column()
    credit: number;

    @Column()
    debit: number;

    @Column()
    date: Date;

    @Column()
    description: string;

    @ManyToOne(()=>User,(user)=>user.transactions)
    @JoinColumn({ name: 'userId' })
    user: User;
}