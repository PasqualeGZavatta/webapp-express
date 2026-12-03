/*
  Warnings:

  - You are about to drop the `characterlevel` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `characterlevel` DROP FOREIGN KEY `CharacterLevel_characterId_fkey`;

-- DropForeignKey
ALTER TABLE `characterlevel` DROP FOREIGN KEY `CharacterLevel_classId_fkey`;

-- DropTable
DROP TABLE `characterlevel`;

-- CreateTable
CREATE TABLE `_CharacterToClass` (
    `A` INTEGER NOT NULL,
    `B` INTEGER NOT NULL,

    UNIQUE INDEX `_CharacterToClass_AB_unique`(`A`, `B`),
    INDEX `_CharacterToClass_B_index`(`B`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `_CharacterToClass` ADD CONSTRAINT `_CharacterToClass_A_fkey` FOREIGN KEY (`A`) REFERENCES `Character`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `_CharacterToClass` ADD CONSTRAINT `_CharacterToClass_B_fkey` FOREIGN KEY (`B`) REFERENCES `Class`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
