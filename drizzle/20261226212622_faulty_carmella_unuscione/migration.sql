-- Custom SQL migration file, put your code below! --
CREATE OR REPLACE FUNCTION update_solution_score()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP IN ('UPDATE', 'DELETE') THEN
    UPDATE solution SET score = score - OLD.value WHERE id = OLD.solution_id;
  END IF;
 
  IF TG_OP IN ('INSERT', 'UPDATE') THEN
    UPDATE solution SET score = score + NEW.value WHERE id = NEW.solution_id;
  END IF;
 
  RETURN NULL;
END;
$$;
--> statement-breakpoint
CREATE OR REPLACE TRIGGER vote_update_solution_score
AFTER INSERT OR DELETE OR UPDATE OF value, solution_id ON solution_vote
FOR EACH ROW
EXECUTE FUNCTION update_solution_score();
--> statement-breakpoint
UPDATE solution AS s
SET score = COALESCE((SELECT SUM(v.value) FROM solution_vote AS v WHERE v.solution_id = s.id), 0);
