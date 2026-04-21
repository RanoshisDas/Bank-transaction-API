import { Expose, Transform } from "class-transformer";


export class TransactionDto {
    @Expose()
    id: number;

    @Expose()
    preAmount: number;

    @Expose()
    postAmount: number;

    @Expose()
    credit: number;

    @Expose()
    debit: number;

    @Expose()
    date: Date;

    @Expose()
    description: string;

    @Expose()
    @Transform(({ obj }) => obj.user.id)
    userId: number;
}