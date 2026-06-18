-- Existing standard journals become daily journals. IDs are temporarily
-- namespaced so all journals can be safely renumbered within each type.
WITH ranked AS (
  SELECT
    "id",
    CASE WHEN "type" = 'FIELD' THEN 'FIELD' ELSE 'DAILY' END AS "newType",
    ROW_NUMBER() OVER (
      PARTITION BY CASE WHEN "type" = 'FIELD' THEN 'FIELD' ELSE 'DAILY' END
      ORDER BY "createdAt", "id"
    ) AS "sequence"
  FROM "Journal"
)
UPDATE "Journal"
SET
  "type" = (SELECT "newType" FROM ranked WHERE ranked."id" = "Journal"."id"),
  "id" = '__TYPE_MIGRATION__' ||
    (SELECT "newType" FROM ranked WHERE ranked."id" = "Journal"."id") ||
    printf('%03d', (SELECT "sequence" FROM ranked WHERE ranked."id" = "Journal"."id"));

UPDATE "Journal"
SET "id" = CASE
  WHEN "type" = 'DAILY' THEN 'DLY-' || substr("id", -3)
  WHEN "type" = 'DATA' THEN 'DAT-' || substr("id", -3)
  ELSE 'FLD-' || substr("id", -3)
END;
