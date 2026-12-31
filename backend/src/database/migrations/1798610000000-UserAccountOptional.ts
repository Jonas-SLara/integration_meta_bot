import { MigrationInterface, QueryRunner } from "typeorm";

export class UserAccountOptional1798610000000 implements MigrationInterface {
  name = "UserAccountOptional1798610000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query('ALTER TABLE "users" ALTER COLUMN "account_id" DROP NOT NULL');
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Antes de reverter, todos os usuários sem conta precisam ser vinculados a uma.
    await queryRunner.query('ALTER TABLE "users" ALTER COLUMN "account_id" SET NOT NULL');
  }
}
