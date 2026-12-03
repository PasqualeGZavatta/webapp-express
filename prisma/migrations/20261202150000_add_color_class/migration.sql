-- AlterTable
ALTER TABLE `Class` ADD COLUMN `color_class` VARCHAR(191) NULL;

-- Backfill existing rows with distinct hex colors (one per class)
UPDATE `Class`
SET `color_class` = CASE `id`
    WHEN 1 THEN '#B22222'
    WHEN 2 THEN '#DA70D6'
    WHEN 3 THEN '#FFD700'
    WHEN 4 THEN '#228B22'
    WHEN 5 THEN '#708090'
    WHEN 6 THEN '#00CED1'
    WHEN 7 THEN '#DAA520'
    WHEN 8 THEN '#556B2F'
    WHEN 9 THEN '#2F4F4F'
    WHEN 10 THEN '#8A2BE2'
    WHEN 11 THEN '#4B0082'
    WHEN 12 THEN '#1E90FF'
    ELSE CONCAT('#', LPAD(HEX(`id`), 6, '0'))
  END
WHERE `color_class` IS NULL;

-- AlterTable
ALTER TABLE `Class` MODIFY COLUMN `color_class` VARCHAR(191) NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX `Class_color_class_key` ON `Class` (`color_class`);
