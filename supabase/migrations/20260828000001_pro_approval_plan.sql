-- Pack unique : une approbation pro ne doit plus provisionner 'starter'
-- (15 000 F / 1 %). get_organizer_plan traite aussi 'starter' comme 'pro'.

UPDATE public.organizer_subscriptions
SET plan_code = 'pro', updated_at = NOW()
WHERE plan_code = 'starter';

CREATE OR REPLACE FUNCTION public.get_organizer_plan(p_organizer_id UUID)
RETURNS public.professional_plans
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT pp.*
  FROM public.professional_plans pp
  WHERE pp.code = COALESCE(
    NULLIF(
      (
        SELECT os.plan_code FROM public.organizer_subscriptions os
        WHERE os.organizer_id = p_organizer_id AND os.status = 'active'
      ),
      'starter'
    ),
    'pro'
  );
$$;

CREATE OR REPLACE FUNCTION public.review_professional_application(
  p_application_id UUID,
  p_decision TEXT,
  p_rejection_reason TEXT DEFAULT NULL
)
RETURNS public.professional_applications
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.professional_applications;
  v_previous_status public.professional_application_status;
  v_action TEXT;
BEGIN
  PERFORM public.assert_permission('admin.global');

  IF p_decision NOT IN ('approved', 'rejected', 'suspended', 'pending') THEN
    RAISE EXCEPTION 'invalid_decision';
  END IF;
  IF p_decision = 'rejected' AND (p_rejection_reason IS NULL OR length(trim(p_rejection_reason)) < 3) THEN
    RAISE EXCEPTION 'rejection_reason_required';
  END IF;

  SELECT status INTO v_previous_status FROM public.professional_applications WHERE id = p_application_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'application_not_found'; END IF;

  UPDATE public.professional_applications SET
    status = p_decision::public.professional_application_status,
    rejection_reason = CASE WHEN p_decision = 'rejected' THEN p_rejection_reason ELSE NULL END,
    reviewed_by = auth.uid(),
    reviewed_at = NOW()
  WHERE id = p_application_id
  RETURNING * INTO v_row;

  IF p_decision = 'approved' THEN
    INSERT INTO public.organizer_subscriptions (organizer_id, plan_code, status)
    VALUES (v_row.organizer_id, 'pro', 'active')
    ON CONFLICT (organizer_id) DO UPDATE SET
      plan_code = 'pro',
      status = 'active',
      updated_at = NOW();
  END IF;

  IF p_decision = 'suspended' THEN
    UPDATE public.events
    SET visibility = 'private', status = 'draft'
    WHERE is_professional_venue AND organizer_id = v_row.organizer_id AND visibility = 'public';
  END IF;

  v_action := CASE
    WHEN p_decision = 'approved' AND v_previous_status = 'suspended' THEN 'professional_application_reactivated'
    WHEN p_decision = 'approved' THEN 'professional_application_approved'
    WHEN p_decision = 'rejected' THEN 'professional_application_rejected'
    WHEN p_decision = 'suspended' THEN 'professional_application_suspended'
    ELSE 'professional_application_status_changed'
  END;

  PERFORM public.log_platform_admin_action(
    v_action, 'professional_application', p_application_id,
    jsonb_build_object(
      'previousStatus', v_previous_status,
      'newStatus', p_decision,
      'reason', p_rejection_reason,
      'establishmentName', v_row.establishment_name
    )
  );

  RETURN v_row;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_organizer_plan(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.review_professional_application(UUID, TEXT, TEXT) TO authenticated;
