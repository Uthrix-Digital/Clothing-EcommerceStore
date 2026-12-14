-- Products get a rich (HTML) full description for the Description tab. The
-- existing `description` stays as the short text under the price.
ALTER TABLE "Product" ADD COLUMN "fullDescription" TEXT NOT NULL DEFAULT '';

-- Start every existing product's full description from its current text:
-- escaped, blank lines become paragraphs, single line breaks become <br>.
UPDATE "Product"
SET "fullDescription" =
  '<p>' ||
  replace(
    replace(
      regexp_replace(
        replace(replace(replace(btrim(replace("description", E'\r\n', E'\n')), '&', '&amp;'), '<', '&lt;'), '>', '&gt;'),
        E'\n\\s*\n+', '</p><p>', 'g'
      ),
      E'\n', '<br>'
    ),
    '<p></p>', ''
  ) ||
  '</p>'
WHERE btrim("description") <> '';
