-- Mark the approved pilot's scalar catalogue attributes as filterable.
-- Array-valued ingredients remain excluded because the current equality filter
-- does not perform element matching.
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,brand,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'electronics' AND attribute_schema #> '{properties,brand}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,condition,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'electronics' AND attribute_schema #> '{properties,condition}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,warranty_months,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'electronics' AND attribute_schema #> '{properties,warranty_months}' IS NOT NULL;

UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,size,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'fashion' AND attribute_schema #> '{properties,size}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,color,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'fashion' AND attribute_schema #> '{properties,color}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,material,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'fashion' AND attribute_schema #> '{properties,material}' IS NOT NULL;

UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,material,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'home-living' AND attribute_schema #> '{properties,material}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,finish,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'home-living' AND attribute_schema #> '{properties,finish}' IS NOT NULL;

UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,unit,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'food-pantry' AND attribute_schema #> '{properties,unit}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,origin,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'food-pantry' AND attribute_schema #> '{properties,origin}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,freshness,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'food-pantry' AND attribute_schema #> '{properties,freshness}' IS NOT NULL;

UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,size_ml,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'beauty' AND attribute_schema #> '{properties,size_ml}' IS NOT NULL;

UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,material,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'handmade' AND attribute_schema #> '{properties,material}' IS NOT NULL;
UPDATE categories
SET attribute_schema = jsonb_set(attribute_schema, '{properties,handmade,filterable}', 'true'::jsonb, TRUE)
WHERE slug = 'handmade' AND attribute_schema #> '{properties,handmade}' IS NOT NULL;
