import { MigrationInterface, QueryRunner } from "typeorm";

export class InitMigration1773323179714 implements MigrationInterface {
    name = 'InitMigration1773323179714'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "transaction" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "preAmount" integer NOT NULL, "postAmount" integer NOT NULL, "credit" integer NOT NULL, "debit" integer NOT NULL, "date" datetime NOT NULL, "description" varchar NOT NULL, "userId" integer)`);
        await queryRunner.query(`CREATE TABLE "user" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "email" varchar NOT NULL, "contact" varchar NOT NULL, "isClosed" boolean NOT NULL DEFAULT (0), "name" varchar NOT NULL, "password" varchar NOT NULL, "balance" integer NOT NULL DEFAULT (0), CONSTRAINT "UQ_e12875dfb3b1d92d7d7c5377e22" UNIQUE ("email"), CONSTRAINT "UQ_dd2bcd064eb3b10ad6cd4fcbbb1" UNIQUE ("contact"))`);
        await queryRunner.query(`CREATE TABLE "temporary_transaction" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "preAmount" integer NOT NULL, "postAmount" integer NOT NULL, "credit" integer NOT NULL, "debit" integer NOT NULL, "date" datetime NOT NULL, "description" varchar NOT NULL, "userId" integer, CONSTRAINT "FK_605baeb040ff0fae995404cea37" FOREIGN KEY ("userId") REFERENCES "user" ("id") ON DELETE NO ACTION ON UPDATE NO ACTION)`);
        await queryRunner.query(`INSERT INTO "temporary_transaction"("id", "preAmount", "postAmount", "credit", "debit", "date", "description", "userId") SELECT "id", "preAmount", "postAmount", "credit", "debit", "date", "description", "userId" FROM "transaction"`);
        await queryRunner.query(`DROP TABLE "transaction"`);
        await queryRunner.query(`ALTER TABLE "temporary_transaction" RENAME TO "transaction"`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "transaction" RENAME TO "temporary_transaction"`);
        await queryRunner.query(`CREATE TABLE "transaction" ("id" integer PRIMARY KEY AUTOINCREMENT NOT NULL, "preAmount" integer NOT NULL, "postAmount" integer NOT NULL, "credit" integer NOT NULL, "debit" integer NOT NULL, "date" datetime NOT NULL, "description" varchar NOT NULL, "userId" integer)`);
        await queryRunner.query(`INSERT INTO "transaction"("id", "preAmount", "postAmount", "credit", "debit", "date", "description", "userId") SELECT "id", "preAmount", "postAmount", "credit", "debit", "date", "description", "userId" FROM "temporary_transaction"`);
        await queryRunner.query(`DROP TABLE "temporary_transaction"`);
        await queryRunner.query(`DROP TABLE "user"`);
        await queryRunner.query(`DROP TABLE "transaction"`);
    }

}
