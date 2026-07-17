import { MigrationInterface, QueryRunner } from "typeorm";

export class Migration1784233521459 implements MigrationInterface {
    name = 'Migration1784233521459'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE \`details\` (\`id\` int NOT NULL AUTO_INCREMENT, \`name\` varchar(255) NOT NULL, \`amount\` decimal(14,2) NOT NULL, \`master_id\` int NOT NULL, UNIQUE INDEX \`UQ_details_Master_name\` (\`master_id\`, \`name\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`CREATE TABLE \`masters\` (\`id\` int NOT NULL AUTO_INCREMENT, \`number\` varchar(64) NOT NULL, \`date\` date NOT NULL, \`amount\` decimal(14,2) NOT NULL DEFAULT '0.00', \`note\` varchar(1000) NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`updated_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX \`UQ_masters_number\` (\`number\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`);
        await queryRunner.query(`ALTER TABLE \`details\` ADD CONSTRAINT \`FK_5c2ccbf9ce444faadb48794f99e\` FOREIGN KEY (\`master_id\`) REFERENCES \`masters\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE \`details\` DROP FOREIGN KEY \`FK_5c2ccbf9ce444faadb48794f99e\``);
        await queryRunner.query(`DROP INDEX \`UQ_masters_number\` ON \`masters\``);
        await queryRunner.query(`DROP TABLE \`masters\``);
        await queryRunner.query(`DROP INDEX \`UQ_details_Master_name\` ON \`details\``);
        await queryRunner.query(`DROP TABLE \`details\``);
    }

}
