-- ========================================
-- SUPABASE HELPER FUNCTIONS
-- ========================================

-- Function to update fee payment
CREATE OR REPLACE FUNCTION update_fee_payment(
  fee_uuid UUID,
  payment_amount DECIMAL
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE fees
  SET 
    paid_amount = paid_amount + payment_amount,
    status = CASE
      WHEN (paid_amount + payment_amount) >= total_amount THEN 'paid'
      WHEN (paid_amount + payment_amount) > 0 THEN 'partial'
      ELSE 'pending'
    END,
    updated_at = NOW()
  WHERE id = fee_uuid;
END;
$$;

-- Function to increment event enrollment
CREATE OR REPLACE FUNCTION increment_event_enrollment(
  event_uuid UUID
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE events
  SET current_enrollments = current_enrollments + 1
  WHERE id = event_uuid;
END;
$$;

-- Function to calculate attendance
CREATE OR REPLACE FUNCTION calculate_attendance(
  student_uuid UUID
)
RETURNS TABLE(
  total_classes INTEGER,
  attended INTEGER,
  attendance_rate DECIMAL
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(*)::INTEGER as total_classes,
    COUNT(*) FILTER (WHERE status = 'present')::INTEGER as attended,
    ROUND(
      (COUNT(*) FILTER (WHERE status = 'present')::DECIMAL / COUNT(*) * 100),
      2
    ) as attendance_rate
  FROM attendance
  WHERE student_id = student_uuid;
END;
$$;

-- Trigger to update fee status based on payment
CREATE OR REPLACE FUNCTION update_fee_status_trigger()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE fees
  SET status = CASE
    WHEN remaining_amount = 0 THEN 'paid'
    WHEN remaining_amount > 0 AND paid_amount > 0 THEN 'partial'
    WHEN due_date < CURRENT_DATE THEN 'overdue'
    ELSE 'pending'
  END
  WHERE id = NEW.fee_id;
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER payment_history_trigger
AFTER INSERT ON payment_history
FOR EACH ROW
EXECUTE FUNCTION update_fee_status_trigger();

-- ========================================
-- USER MANAGEMENT FUNCTIONS
-- ========================================

-- Function to get user by firebase UID
CREATE OR REPLACE FUNCTION get_user_by_firebase_uid(
  uid TEXT,
  user_type TEXT
)
RETURNS TABLE(
  id UUID,
  user_data JSONB
)
LANGUAGE plpgsql
AS $$
BEGIN
  IF user_type = 'student' THEN
    RETURN QUERY
    SELECT s.id, to_jsonb(s) - 'id'
    FROM students s
    WHERE s.firebase_uid = uid;
  ELSIF user_type = 'staff' THEN
    RETURN QUERY
    SELECT st.id, to_jsonb(st) - 'id'
    FROM staff st
    WHERE st.firebase_uid = uid;
  ELSIF user_type = 'admin' THEN
    RETURN QUERY
    SELECT a.id, to_jsonb(a) - 'id'
    FROM admins a
    WHERE a.firebase_uid = uid;
  END IF;
END;
$$;

-- ========================================
-- COMPLAINT WORKFLOW FUNCTIONS
-- ========================================

-- Function to assign complaint to staff
CREATE OR REPLACE FUNCTION assign_complaint(
  complaint_uuid UUID,
  staff_uuid UUID
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE complaints
  SET 
    assigned_to = staff_uuid,
    status = 'in_progress',
    updated_at = NOW()
  WHERE id = complaint_uuid;
END;
$$;

-- Function to resolve complaint
CREATE OR REPLACE FUNCTION resolve_complaint(
  complaint_uuid UUID,
  resolution_text TEXT
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE complaints
  SET 
    status = 'resolved',
    resolution = resolution_text,
    resolved_at = NOW(),
    updated_at = NOW()
  WHERE id = complaint_uuid;
END;
$$;

-- ========================================
-- EVENT MANAGEMENT FUNCTIONS
-- ========================================

-- Function to check event capacity before enrollment
CREATE OR REPLACE FUNCTION check_event_capacity(
  event_uuid UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
AS $$
DECLARE
  max_cap INTEGER;
  current_cap INTEGER;
BEGIN
  SELECT max_participants, current_enrollments
  INTO max_cap, current_cap
  FROM events
  WHERE id = event_uuid;
  
  IF max_cap IS NULL THEN
    RETURN TRUE; -- No capacity limit
  END IF;
  
  RETURN current_cap < max_cap;
END;
$$;

-- ========================================
-- DASHBOARD STATISTICS FUNCTIONS
-- ========================================

-- Function to get student dashboard statistics
CREATE OR REPLACE FUNCTION get_student_dashboard_stats(
  student_uuid UUID
)
RETURNS TABLE(
  attendance_rate DECIMAL,
  total_fees DECIMAL,
  paid_fees DECIMAL,
  pending_complaints INTEGER,
  upcoming_events INTEGER
)
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT
    COALESCE(
      (SELECT ROUND((COUNT(*) FILTER (WHERE status = 'present')::DECIMAL / COUNT(*) * 100), 2)
       FROM attendance WHERE student_id = student_uuid),
      0
    ) as attendance_rate,
    COALESCE(
      (SELECT SUM(total_amount) FROM fees WHERE student_id = student_uuid),
      0
    ) as total_fees,
    COALESCE(
      (SELECT SUM(paid_amount) FROM fees WHERE student_id = student_uuid),
      0
    ) as paid_fees,
    COALESCE(
      (SELECT COUNT(*)::INTEGER FROM complaints 
       WHERE student_id = student_uuid AND status IN ('pending', 'in_progress')),
      0
    ) as pending_complaints,
    COALESCE(
      (SELECT COUNT(*)::INTEGER FROM events 
       WHERE is_active = true AND event_date > NOW()),
      0
    ) as upcoming_events;
END;
$$;

-- ========================================
-- AUDIT LOGGING FUNCTION
-- ========================================

-- Function to log actions
CREATE OR REPLACE FUNCTION log_audit(
  p_user_id UUID,
  p_user_type TEXT,
  p_action TEXT,
  p_table_name TEXT DEFAULT NULL,
  p_record_id UUID DEFAULT NULL,
  p_old_values JSONB DEFAULT NULL,
  p_new_values JSONB DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
  INSERT INTO audit_logs (
    user_id,
    user_type,
    action,
    table_name,
    record_id,
    old_values,
    new_values
  ) VALUES (
    p_user_id,
    p_user_type,
    p_action,
    p_table_name,
    p_record_id,
    p_old_values,
    p_new_values
  );
END;
$$;
