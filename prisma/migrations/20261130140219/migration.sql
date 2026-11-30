/*
  Warnings:

  - You are about to drop the column `hp` on the `character` table. All the data in the column will be lost.
  - You are about to drop the column `level` on the `character` table. All the data in the column will be lost.
  - You are about to drop the `_charactertoclass` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `subclasses` to the `Class` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE `_charactertoclass` DROP FOREIGN KEY `_CharacterToClass_A_fkey`;

-- DropForeignKey
ALTER TABLE `_charactertoclass` DROP FOREIGN KEY `_CharacterToClass_B_fkey`;

-- AlterTable
ALTER TABLE `character` DROP COLUMN `hp`,
    DROP COLUMN `level`,
    ADD COLUMN `background_name` VARCHAR(20) NULL,
    ADD COLUMN `backstory` TEXT NULL,
    ADD COLUMN `bonds` TEXT NULL,
    ADD COLUMN `campaign_name` VARCHAR(191) NULL,
    ADD COLUMN `campaign_type` VARCHAR(191) NULL DEFAULT 'campaign',
    ADD COLUMN `current_hp` INTEGER NULL,
    ADD COLUMN `current_level` INTEGER NULL DEFAULT 1,
    ADD COLUMN `death_scene` TEXT NULL,
    ADD COLUMN `flaws` TEXT NULL,
    ADD COLUMN `ideals` TEXT NULL,
    ADD COLUMN `origin_feat` VARCHAR(191) NULL,
    ADD COLUMN `personality_traits` TEXT NULL,
    ADD COLUMN `status` VARCHAR(191) NULL DEFAULT 'inactive';

-- AlterTable
ALTER TABLE `class` ADD COLUMN `subclasses` TEXT NOT NULL;

-- DropTable
DROP TABLE `_charactertoclass`;

-- CreateTable
CREATE TABLE `CharacterLevel` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `class_level` INTEGER NOT NULL DEFAULT 1,
    `subclass_name` VARCHAR(191) NULL,
    `class_spells` TEXT NULL,
    `class_features` TEXT NULL,
    `characterId` INTEGER NOT NULL,
    `classId` INTEGER NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `CharacterLevel` ADD CONSTRAINT `CharacterLevel_characterId_fkey` FOREIGN KEY (`characterId`) REFERENCES `Character`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `CharacterLevel` ADD CONSTRAINT `CharacterLevel_classId_fkey` FOREIGN KEY (`classId`) REFERENCES `Class`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
