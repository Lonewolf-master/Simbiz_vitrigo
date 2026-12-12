ALTER TABLE categories
  ADD COLUMN parent_category_id UUID REFERENCES categories(id) ON DELETE RESTRICT;

ALTER TABLE categories
  ADD CONSTRAINT categories_parent_not_self
  CHECK (parent_category_id IS NULL OR parent_category_id <> id);

CREATE INDEX categories_active_children
  ON categories (parent_category_id, name)
  WHERE is_active = TRUE;

CREATE FUNCTION prevent_category_hierarchy_cycle() RETURNS trigger AS $$
BEGIN
  IF NEW.parent_category_id IS NULL THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    WITH RECURSIVE ancestors(category_id, parent_category_id) AS (
      SELECT category.id, category.parent_category_id
        FROM categories category
       WHERE category.id = NEW.parent_category_id
      UNION
      SELECT parent.id, parent.parent_category_id
        FROM categories parent
        JOIN ancestors ancestor ON parent.id = ancestor.parent_category_id
    )
    SELECT 1 FROM ancestors WHERE category_id = NEW.id
  ) THEN
    RAISE EXCEPTION 'Category hierarchy cannot contain a cycle.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER categories_prevent_hierarchy_cycle
  BEFORE INSERT OR UPDATE OF parent_category_id ON categories
  FOR EACH ROW EXECUTE FUNCTION prevent_category_hierarchy_cycle();
