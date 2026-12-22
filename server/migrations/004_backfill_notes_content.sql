-- 003 copied nothing: its WHERE matched rows that already had content.
UPDATE notes SET content = body WHERE content IS NULL;