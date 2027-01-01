CREATE TRIGGER validate_career_manager_club_insert
BEFORE INSERT ON career_manager_club
FOR EACH ROW
BEGIN
  IF (
    (NEW.manager_id IS NOT NULL AND NEW.career_manager_id IS NOT NULL)
    OR
    (NEW.manager_id IS NULL AND NEW.career_manager_id IS NULL)
  ) THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Exactly one manager reference must be provided';
  END IF;
END;

CREATE TRIGGER validate_career_manager_club_update
BEFORE UPDATE ON career_manager_club
FOR EACH ROW
BEGIN
  IF (
    (NEW.manager_id IS NOT NULL AND NEW.career_manager_id IS NOT NULL)
    OR
    (NEW.manager_id IS NULL AND NEW.career_manager_id IS NULL)
  ) THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Exactly one manager reference must be provided';
  END IF;
END;

CREATE TRIGGER validate_career_manager_national_team_insert
BEFORE INSERT ON career_manager_national_team
FOR EACH ROW
BEGIN
  IF (
    (NEW.manager_id IS NOT NULL AND NEW.career_manager_id IS NOT NULL)
    OR
    (NEW.manager_id IS NULL AND NEW.career_manager_id IS NULL)
  ) THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Exactly one manager reference must be provided';
  END IF;
END;

CREATE TRIGGER validate_career_manager_national_team_update
BEFORE UPDATE ON career_manager_national_team
FOR EACH ROW
BEGIN
  IF (
    (NEW.manager_id IS NOT NULL AND NEW.career_manager_id IS NOT NULL)
    OR
    (NEW.manager_id IS NULL AND NEW.career_manager_id IS NULL)
  ) THEN
    SIGNAL SQLSTATE '45000'
    SET MESSAGE_TEXT = 'Exactly one manager reference must be provided';
  END IF;
END;