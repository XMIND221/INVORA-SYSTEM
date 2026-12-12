-- =============================================================================
-- Console admin — Centre anti-fraude, sécurité et activité en direct
-- Lecture seule. Chaque fonction exige la permission admin.global.
--   get_platform_admin_fraud_center(p_days)      : détecteurs de fraude
--   get_platform_admin_security_overview(p_days) : admins, accès refusés, actions sensibles
--   get_platform_admin_live_feed(p_limit)        : fil d'activité de la plateforme
-- Aucune donnée inventée : tout est calculé depuis les tables existantes.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Centre anti-fraude
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_platform_admin_fraud_center(p_days INTEGER DEFAULT 30)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_days INTEGER := LEAST(GREATEST(COALESCE(p_days, 30), 1), 365);
  v_since TIMESTAMPTZ;
  v_detectors JSONB := '[]'::JSONB;
  v_count INTEGER;
  v_items JSONB;
  v_score NUMERIC := 0;
  v_det JSONB;
  v_sev TEXT;
  v_weight INTEGER;
BEGIN
  PERFORM public.assert_permission('admin.global');
  v_since := NOW() - make_interval(days => v_days);

  -- 1. Plusieurs comptes sur un même appareil --------------------------------
  WITH x AS (
    SELECT device_id, user_id, created_at AS at FROM public.auth_sessions
    WHERE device_id IS NOT NULL AND device_id <> '' AND user_id IS NOT NULL
    UNION ALL
    SELECT device_id, user_id, COALESCE(last_seen_at, created_at) FROM public.device_sessions
    WHERE device_id IS NOT NULL AND device_id <> '' AND user_id IS NOT NULL
  ), g AS (
    SELECT x.device_id,
           COUNT(DISTINCT x.user_id) AS n,
           MAX(x.at) AS last_at,
           (ARRAY_AGG(DISTINCT x.user_id))[1] AS first_user,
           STRING_AGG(DISTINCT COALESCE(p.email, p.phone, p.full_name, '?'), ', ') AS who
    FROM x LEFT JOIN public.profiles p ON p.id = x.user_id
    GROUP BY x.device_id
    HAVING COUNT(DISTINCT x.user_id) >= 3
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', 'Appareil ' || LEFT(device_id, 10),
           'subtitle', LEFT(who, 220),
           'value', n || ' comptes',
           'at', last_at,
           'refType', 'user', 'refId', first_user
         ) ORDER BY n DESC) FILTER (WHERE rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) t;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'multi_accounts_device', 'category', 'comptes', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Plusieurs comptes sur un même appareil',
    'description', 'Un même téléphone utilisé pour 3 comptes ou plus : création de faux comptes, contournement des limites.',
    'action', 'Vérifier les comptes liés et suspendre ceux qui sont fictifs.'));

  -- 2. Même numéro de téléphone sur plusieurs comptes ------------------------
  WITH p AS (
    SELECT id, email, full_name, created_at, REGEXP_REPLACE(phone, '\D', '', 'g') AS ph
    FROM public.profiles
    WHERE phone IS NOT NULL AND LENGTH(REGEXP_REPLACE(phone, '\D', '', 'g')) >= 8
      AND COALESCE(is_test_account, FALSE) = FALSE
  ), g AS (
    SELECT ph, COUNT(*) AS n, MAX(created_at) AS last_at, (ARRAY_AGG(id ORDER BY created_at DESC))[1] AS last_user,
           STRING_AGG(COALESCE(email, full_name, '?'), ', ') AS who
    FROM p GROUP BY ph HAVING COUNT(*) >= 2
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', '+' || ph, 'subtitle', LEFT(who, 220), 'value', n || ' comptes',
           'at', last_at, 'refType', 'user', 'refId', last_user) ORDER BY n DESC) FILTER (WHERE rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) t;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'shared_phone', 'category', 'comptes', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Même numéro sur plusieurs comptes',
    'description', 'Un numéro de téléphone déclaré par plusieurs comptes (hors comptes de test).',
    'action', 'Contacter le titulaire du numéro et fusionner ou suspendre les doublons.'));

  -- 3. Codes de connexion (OTP) forcés ----------------------------------------
  WITH g AS (
    SELECT identifier, COUNT(*) AS n, MAX(created_at) AS last_at,
           COUNT(DISTINCT device_id) AS devices
    FROM public.otp_attempts
    WHERE success = FALSE AND created_at >= v_since
    GROUP BY identifier HAVING COUNT(*) >= 5
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', identifier, 'subtitle', devices || ' appareil(s)', 'value', n || ' échecs',
           'at', last_at, 'refType', NULL, 'refId', NULL) ORDER BY n DESC) FILTER (WHERE rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) t;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'otp_bruteforce', 'category', 'comptes', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Codes de connexion forcés',
    'description', '5 codes de vérification faux ou plus sur un même identifiant : tentative de prise de contrôle de compte.',
    'action', 'Prévenir le titulaire ; suspendre le compte si les tentatives continuent.'));

  -- 4. Récupération d'invitations en rafale ----------------------------------
  WITH g AS (
    SELECT COALESCE(NULLIF(device_id, ''), phone_norm, 'inconnu') AS who_key,
           COUNT(*) AS n, COUNT(DISTINCT event_id) AS events,
           COUNT(*) FILTER (WHERE challenge_created) AS ok,
           MAX(created_at) AS last_at, (ARRAY_AGG(event_id ORDER BY created_at DESC))[1] AS last_event
    FROM public.claim_lookup_attempts
    WHERE created_at >= v_since
    GROUP BY 1 HAVING COUNT(*) >= 10
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', LEFT(who_key, 24), 'subtitle', events || ' événement(s) · ' || ok || ' réussie(s)',
           'value', n || ' tentatives', 'at', last_at, 'refType', 'event', 'refId', last_event) ORDER BY n DESC)
           FILTER (WHERE rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) t;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'claim_bruteforce', 'category', 'invitations', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Recherche d’invitations en rafale',
    'description', '10 recherches d’invitation ou plus depuis un même appareil ou numéro : tentative de deviner des codes.',
    'action', 'Vérifier l’événement visé ; suspendre le compte associé si besoin.'));

  -- 5. Un appareil récupère beaucoup d'invitations ---------------------------
  WITH g AS (
    SELECT i.event_id, i.claimed_device_id, COUNT(*) AS n, MAX(i.claimed_at) AS last_at
    FROM public.invitations i
    WHERE i.claimed_device_id IS NOT NULL AND i.claimed_device_id <> ''
      AND i.claimed_at >= v_since
    GROUP BY 1, 2 HAVING COUNT(*) >= 5
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(e.title, 'Événement'), 'subtitle', 'Appareil ' || LEFT(g.claimed_device_id, 10),
           'value', g.n || ' invitations', 'at', g.last_at, 'refType', 'event', 'refId', g.event_id) ORDER BY g.n DESC)
           FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) g
  LEFT JOIN public.events e ON e.id = g.event_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'invitation_hoarding', 'category', 'invitations', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Invitations accaparées par un appareil',
    'description', 'Un même appareil a récupéré 5 invitations ou plus du même événement : revente ou captation.',
    'action', 'Contrôler la liste d’invités avec l’organisateur.'));

  -- 6. Pass ouvert sur plusieurs appareils -----------------------------------
  WITH g AS (
    SELECT pass_id, COUNT(DISTINCT device_id) AS n, MAX(created_at) AS last_at
    FROM public.pass_view_logs
    WHERE device_id IS NOT NULL AND device_id <> '' AND created_at >= v_since
    GROUP BY 1 HAVING COUNT(DISTINCT device_id) >= 3
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', 'Pass ' || LEFT(pass_id::TEXT, 8), 'subtitle', 'Ouvert sur ' || n || ' appareils différents',
           'value', n || ' appareils', 'at', last_at, 'refType', NULL, 'refId', NULL) ORDER BY n DESC)
           FILTER (WHERE rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) t;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'pass_sharing', 'category', 'acces', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Pass partagé entre appareils',
    'description', 'Un pass consulté depuis 3 appareils ou plus : capture d’écran ou partage du QR code.',
    'action', 'Le premier scan fait foi ; surveiller les tentatives de réentrée.'));

  -- 7. Réentrée avec un pass déjà utilisé -------------------------------------
  WITH g AS (
    SELECT s.pass_reference, s.event_id, COUNT(*) AS n, MAX(s.scanned_at) AS last_at,
           MAX(NULLIF(TRIM(COALESCE(s.guest_first_name, '') || ' ' || COALESCE(s.guest_last_name, '')), '')) AS guest
    FROM public.scans s
    WHERE (s.result::TEXT = 'duplicate' OR s.denial_reason::TEXT = 'already_used')
      AND s.scanned_at >= v_since
    GROUP BY 1, 2
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(g.guest, 'Pass ' || LEFT(COALESCE(g.pass_reference, '?'), 12)),
           'subtitle', COALESCE(e.title, 'Événement'),
           'value', g.n || ' tentative(s)', 'at', g.last_at, 'refType', 'event', 'refId', g.event_id) ORDER BY g.n DESC)
           FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) g
  LEFT JOIN public.events e ON e.id = g.event_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'reentry_attempts', 'category', 'acces', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Réentrée avec un pass déjà utilisé',
    'description', 'Un pass déjà scanné présenté de nouveau à l’entrée : copie du QR code ou passage de relais.',
    'action', 'Les entrées ont été refusées ; signaler les récidivistes à l’organisateur.'));

  -- 8. Faux QR codes présentés ------------------------------------------------
  WITH g AS (
    SELECT s.event_id, COALESCE(NULLIF(s.device_id, ''), 'scanner') AS dev, COUNT(*) AS n, MAX(s.scanned_at) AS last_at
    FROM public.scans s
    WHERE (s.result::TEXT = 'invalid' OR s.denial_reason::TEXT = 'invalid_qr')
      AND s.scanned_at >= v_since
    GROUP BY 1, 2 HAVING COUNT(*) >= 3
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(e.title, 'Événement'), 'subtitle', 'Poste ' || LEFT(g.dev, 10),
           'value', g.n || ' QR refusés', 'at', g.last_at, 'refType', 'event', 'refId', g.event_id) ORDER BY g.n DESC)
           FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) g
  LEFT JOIN public.events e ON e.id = g.event_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'fake_qr', 'category', 'acces', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Faux QR codes présentés',
    'description', '3 QR codes invalides ou plus sur un même poste d’entrée : faux billets ou pass falsifiés.',
    'action', 'Prévenir l’organisateur et renforcer le contrôle à cette entrée.'));

  -- 9. Alertes remontées par les scanners ------------------------------------
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(se.message, se.alert_kind, 'Alerte'), 'subtitle', COALESCE(e.title, 'Événement'),
           'value', COALESCE(se.severity, '—'), 'at', se.created_at, 'refType', 'event', 'refId', se.event_id)
           ORDER BY se.created_at DESC) FILTER (WHERE se.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT s.*, ROW_NUMBER() OVER (ORDER BY created_at DESC) rn FROM public.scanner_security_events s
        WHERE s.created_at >= v_since) se
  LEFT JOIN public.events e ON e.id = se.event_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'scanner_alerts', 'category', 'acces', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Alertes des scanners',
    'description', 'Anomalies signalées automatiquement par les postes de contrôle.',
    'action', 'Lire l’alerte et contacter l’équipe de l’événement.'));

  -- 10. Paiements bloqués ----------------------------------------------------
  WITH g AS (
    SELECT pt.id, pt.user_id, pt.ref_command AS ref, pt.amount_fcfa, pt.status::TEXT AS st, pt.created_at
    FROM public.payment_transactions pt
    WHERE pt.status::TEXT IN ('pending', 'processing') AND pt.created_at < NOW() - INTERVAL '2 hours'
    UNION ALL
    SELECT pa.id, pa.user_id, COALESCE(pa.provider_ref, pa.idempotency_key), pa.amount_fcfa, pa.payment_status::TEXT, pa.created_at
    FROM public.payment_attempts pa
    WHERE pa.payment_status::TEXT IN ('pending', 'processing') AND pa.created_at < NOW() - INTERVAL '2 hours'
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur inconnu'), 'subtitle', COALESCE(g.ref, '—'),
           'value', COALESCE(g.amount_fcfa, 0) || ' FCFA', 'at', g.created_at, 'refType', 'user', 'refId', g.user_id)
           ORDER BY g.created_at DESC) FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY created_at DESC) rn FROM g) g
  LEFT JOIN public.profiles p ON p.id = g.user_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'stuck_payments', 'category', 'paiements', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Paiements bloqués',
    'description', 'Paiements commencés il y a plus de 2 heures et jamais confirmés ni annulés.',
    'action', 'Vérifier chez le prestataire de paiement, puis clôturer.'));

  -- 11. Échecs de paiement répétés -------------------------------------------
  WITH f AS (
    SELECT user_id, created_at FROM public.payment_transactions
    WHERE status::TEXT IN ('failed', 'cancelled', 'expired') AND created_at >= v_since AND user_id IS NOT NULL
    UNION ALL
    SELECT user_id, created_at FROM public.payment_attempts
    WHERE payment_status::TEXT IN ('failed', 'cancelled', 'expired') AND created_at >= v_since AND user_id IS NOT NULL
  ), g AS (
    SELECT user_id, COUNT(*) AS n, MAX(created_at) AS last_at FROM f GROUP BY 1 HAVING COUNT(*) >= 3
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur'), 'subtitle', COALESCE(p.phone, '—'),
           'value', g.n || ' échecs', 'at', g.last_at, 'refType', 'user', 'refId', g.user_id) ORDER BY g.n DESC)
           FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) g
  LEFT JOIN public.profiles p ON p.id = g.user_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'repeated_failed_payments', 'category', 'paiements', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Échecs de paiement répétés',
    'description', '3 paiements échoués ou plus pour un même compte : test de moyens de paiement volés.',
    'action', 'Examiner le compte ; le suspendre si les tentatives sont anormales.'));

  -- 12. Paiements contestés ou remboursés ------------------------------------
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur'), 'subtitle', COALESCE(e.title, '—'),
           'value', COALESCE(g.amount_fcfa, 0) || ' FCFA · ' || g.payment_status::TEXT, 'at', g.updated_at,
           'refType', 'user', 'refId', g.user_id) ORDER BY g.updated_at DESC) FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT pa.*, ROW_NUMBER() OVER (ORDER BY updated_at DESC) rn FROM public.payment_attempts pa
        WHERE pa.payment_status::TEXT IN ('disputed', 'refunded') AND pa.updated_at >= v_since) g
  LEFT JOIN public.profiles p ON p.id = g.user_id
  LEFT JOIN public.events e ON e.id = g.event_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'disputed_payments', 'category', 'paiements', 'severity', 'critical', 'count', v_count, 'items', v_items,
    'label', 'Paiements contestés ou remboursés',
    'description', 'Achats de billets contestés ou remboursés : risque de rétrofacturation.',
    'action', 'Vérifier que le billet correspondant est bien annulé.'));

  -- 13. Tentatives d'achat en rafale -----------------------------------------
  WITH g AS (
    SELECT COALESCE(NULLIF(device_id, ''), phone_norm, 'inconnu') AS who_key, COUNT(*) AS n,
           COUNT(DISTINCT event_id) AS events, MAX(created_at) AS last_at,
           (ARRAY_AGG(event_id ORDER BY created_at DESC))[1] AS last_event
    FROM public.checkout_attempts
    WHERE created_at >= v_since
    GROUP BY 1 HAVING COUNT(*) >= 10
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', LEFT(who_key, 24), 'subtitle', events || ' événement(s)', 'value', n || ' tentatives',
           'at', last_at, 'refType', 'event', 'refId', last_event) ORDER BY n DESC) FILTER (WHERE rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) t;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'checkout_burst', 'category', 'paiements', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Tentatives d’achat en rafale',
    'description', '10 tentatives d’achat ou plus depuis un même appareil ou numéro : robot ou revendeur.',
    'action', 'Surveiller l’événement ciblé ; limiter si la rafale continue.'));

  -- 14. Ajustements manuels de crédits importants ----------------------------
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur'),
           'subtitle', COALESCE(g.metadata->>'reason', g.metadata->>'motif', 'Sans motif'),
           'value', (CASE WHEN g.credits > 0 THEN '+' ELSE '' END) || g.credits || ' crédits', 'at', g.created_at,
           'refType', 'user', 'refId', g.user_id) ORDER BY g.created_at DESC) FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT ct.*, ROW_NUMBER() OVER (ORDER BY created_at DESC) rn FROM public.credit_transactions ct
        WHERE ct.tx_type::TEXT = 'adjustment' AND ABS(ct.credits) >= 50 AND ct.created_at >= v_since) g
  LEFT JOIN public.profiles p ON p.id = g.user_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'big_credit_adjustments', 'category', 'credits', 'severity', 'high', 'count', v_count, 'items', v_items,
    'label', 'Ajustements manuels importants',
    'description', 'Crédits ajoutés ou retirés à la main par 50 ou plus : à justifier dans le journal.',
    'action', 'Vérifier le motif et l’auteur dans le journal d’audit.'));

  -- 15. Solde de crédits négatif ---------------------------------------------
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur'), 'subtitle', COALESCE(p.phone, '—'),
           'value', w.balance || ' crédits', 'at', w.updated_at, 'refType', 'user', 'refId', w.user_id)
           ORDER BY w.balance ASC) FILTER (WHERE w.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT cw.*, ROW_NUMBER() OVER (ORDER BY balance ASC) rn FROM public.credit_wallets cw WHERE cw.balance < 0) w
  LEFT JOIN public.profiles p ON p.id = w.user_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'negative_balance', 'category', 'credits', 'severity', 'critical', 'count', v_count, 'items', v_items,
    'label', 'Solde de crédits négatif',
    'description', 'Un portefeuille sous zéro : invitations émises sans crédits payés.',
    'action', 'Bloquer les nouvelles invitations du compte et régulariser.'));

  -- 16. Consommation massive de crédits en une journée -----------------------
  WITH g AS (
    SELECT user_id, DATE_TRUNC('day', created_at) AS d, SUM(ABS(credits)) AS n, MAX(created_at) AS last_at
    FROM public.credit_transactions
    WHERE tx_type::TEXT = 'consumption' AND created_at >= v_since
    GROUP BY 1, 2 HAVING SUM(ABS(credits)) >= 100
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur'), 'subtitle', TO_CHAR(g.d, 'DD/MM/YYYY'),
           'value', g.n || ' crédits', 'at', g.last_at, 'refType', 'user', 'refId', g.user_id) ORDER BY g.n DESC)
           FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) g
  LEFT JOIN public.profiles p ON p.id = g.user_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'mass_credit_usage', 'category', 'credits', 'severity', 'low', 'count', v_count, 'items', v_items,
    'label', 'Consommation massive de crédits',
    'description', '100 invitations ou plus émises par un compte en une seule journée.',
    'action', 'Normal pour un gros événement ; à vérifier sinon (compte piraté).'));

  -- 17. Partenaires actifs sans coordonnées de paiement vérifiées ------------
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(rp.activity_name, p.email, 'Partenaire'), 'subtitle', 'Code ' || COALESCE(rp.code, '—'),
           'value', COALESCE(rp.payout_method, '—'), 'at', rp.updated_at, 'refType', 'user', 'refId', rp.user_id)
           ORDER BY rp.updated_at DESC) FILTER (WHERE rp.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT r.*, ROW_NUMBER() OVER (ORDER BY updated_at DESC) rn FROM public.referral_partners r
        WHERE r.is_active AND COALESCE(r.payout_verified, FALSE) = FALSE) rp
  LEFT JOIN public.profiles p ON p.id = rp.user_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'partner_unverified_payout', 'category', 'parrainage', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Partenaires sans paiement vérifié',
    'description', 'Partenaire actif dont le numéro de reversement n’a pas été vérifié : risque de détournement.',
    'action', 'Vérifier les coordonnées avant tout retrait.'));

  -- 18. Accès répétés à des zones interdites ---------------------------------
  WITH g AS (
    SELECT actor_id, COUNT(*) AS n, MAX(created_at) AS last_at,
           STRING_AGG(DISTINCT COALESCE(metadata->>'path', metadata->>'route', entity_type), ', ') AS paths
    FROM public.audit_logs
    WHERE action = 'route_denied' AND created_at >= v_since AND actor_id IS NOT NULL
    GROUP BY 1 HAVING COUNT(*) >= 5
  )
  SELECT COUNT(*)::INTEGER,
         COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'title', COALESCE(p.email, p.full_name, 'Utilisateur'), 'subtitle', LEFT(COALESCE(g.paths, '—'), 200),
           'value', g.n || ' refus', 'at', g.last_at, 'refType', 'user', 'refId', g.actor_id) ORDER BY g.n DESC)
           FILTER (WHERE g.rn <= 15), '[]'::JSONB)
  INTO v_count, v_items
  FROM (SELECT g.*, ROW_NUMBER() OVER (ORDER BY n DESC) rn FROM g) g
  LEFT JOIN public.profiles p ON p.id = g.actor_id;
  v_detectors := v_detectors || JSONB_BUILD_ARRAY(JSONB_BUILD_OBJECT(
    'id', 'route_denied', 'category', 'securite', 'severity', 'medium', 'count', v_count, 'items', v_items,
    'label', 'Accès répétés à des zones interdites',
    'description', '5 tentatives ou plus d’ouvrir une page réservée sans les droits nécessaires.',
    'action', 'Souvent un rôle mal attribué ; sinon, tentative d’escalade de droits.'));

  -- Score de risque global ----------------------------------------------------
  FOR v_det IN SELECT * FROM JSONB_ARRAY_ELEMENTS(v_detectors) LOOP
    v_sev := v_det->>'severity';
    v_weight := CASE v_sev WHEN 'critical' THEN 12 WHEN 'high' THEN 6 WHEN 'medium' THEN 3 ELSE 1 END;
    v_score := v_score + v_weight * LEAST((v_det->>'count')::INTEGER, 5);
  END LOOP;

  RETURN JSONB_BUILD_OBJECT(
    'generatedAt', NOW(),
    'periodDays', v_days,
    'riskScore', LEAST(100, ROUND(v_score))::INTEGER,
    'detectors', v_detectors
  );
END;
$$;

-- -----------------------------------------------------------------------------
-- Vue sécurité
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_platform_admin_security_overview(p_days INTEGER DEFAULT 7)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_days INTEGER := LEAST(GREATEST(COALESCE(p_days, 7), 1), 365);
  v_since TIMESTAMPTZ;
  v_admins JSONB;
  v_logins JSONB;
  v_sensitive JSONB;
  v_denied_series JSONB;
  v_denied_total INTEGER;
  v_roles JSONB;
  v_auth JSONB;
  v_otp_total INTEGER;
  v_otp_failed INTEGER;
  v_devices_24h INTEGER;
  v_new_users INTEGER;
BEGIN
  PERFORM public.assert_permission('admin.global');
  v_since := NOW() - make_interval(days => v_days);

  SELECT COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'userId', a.user_id, 'email', p.email, 'fullName', p.full_name, 'role', a.role,
           'isActive', a.is_active, 'accountStatus', p.account_status,
           'lastLoginAt', (SELECT MAX(l.created_at) FROM public.audit_logs l
                           WHERE l.action = 'admin.login' AND l.actor_id = a.user_id))
         ORDER BY p.email), '[]'::JSONB)
  INTO v_admins
  FROM (
    SELECT DISTINCT ur.user_id, ur.role::TEXT AS role, ur.is_active
    FROM public.user_roles ur
    JOIN public.role_permissions rp ON rp.role = ur.role AND rp.permission = 'admin.global'
  ) a
  LEFT JOIN public.profiles p ON p.id = a.user_id;

  SELECT COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'email', p.email, 'fullName', p.full_name, 'at', l.created_at, 'metadata', l.metadata)
         ORDER BY l.created_at DESC), '[]'::JSONB)
  INTO v_logins
  FROM (SELECT * FROM public.audit_logs WHERE action = 'admin.login' ORDER BY created_at DESC LIMIT 20) l
  LEFT JOIN public.profiles p ON p.id = l.actor_id;

  SELECT COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT(
           'action', l.action, 'entityType', l.entity_type, 'entityId', l.entity_id,
           'email', p.email, 'fullName', p.full_name, 'at', l.created_at, 'metadata', l.metadata)
         ORDER BY l.created_at DESC), '[]'::JSONB)
  INTO v_sensitive
  FROM (
    SELECT * FROM public.audit_logs
    WHERE created_at >= v_since
      AND (action ILIKE ANY (ARRAY['%delete%', '%suspend%', '%adjust%', '%approved%', '%rejected%', '%refund%',
                                    '%payout%', '%withdraw%', '%role%grant%', '%unpublish%', '%admin%'])
           AND action <> 'admin.login')
    ORDER BY created_at DESC LIMIT 40
  ) l
  LEFT JOIN public.profiles p ON p.id = l.actor_id;

  SELECT COUNT(*)::INTEGER INTO v_denied_total
  FROM public.audit_logs WHERE action = 'route_denied' AND created_at >= v_since;

  SELECT COALESCE(JSONB_AGG(JSONB_BUILD_OBJECT('day', d::DATE, 'count', COALESCE(c, 0)) ORDER BY d), '[]'::JSONB)
  INTO v_denied_series
  FROM GENERATE_SERIES(DATE_TRUNC('day', v_since), DATE_TRUNC('day', NOW()), INTERVAL '1 day') d
  LEFT JOIN (
    SELECT DATE_TRUNC('day', created_at) AS day, COUNT(*) AS c FROM public.audit_logs
    WHERE action = 'route_denied' AND created_at >= v_since GROUP BY 1
  ) x ON x.day = d;

  SELECT COALESCE(JSONB_OBJECT_AGG(role, n), '{}'::JSONB) INTO v_roles
  FROM (SELECT role::TEXT AS role, COUNT(*) AS n FROM public.user_roles WHERE is_active GROUP BY 1) q;

  SELECT COALESCE(JSONB_OBJECT_AGG(ch, n), '{}'::JSONB) INTO v_auth
  FROM (SELECT channel::TEXT AS ch, COUNT(*) AS n FROM public.auth_sessions WHERE created_at >= v_since GROUP BY 1) q;

  SELECT COUNT(*)::INTEGER, COUNT(*) FILTER (WHERE success = FALSE)::INTEGER
  INTO v_otp_total, v_otp_failed
  FROM public.otp_attempts WHERE created_at >= v_since;

  SELECT COUNT(DISTINCT device_id)::INTEGER INTO v_devices_24h
  FROM public.device_sessions WHERE COALESCE(last_seen_at, created_at) >= NOW() - INTERVAL '24 hours';

  SELECT COUNT(*)::INTEGER INTO v_new_users FROM public.profiles WHERE created_at >= v_since;

  RETURN JSONB_BUILD_OBJECT(
    'periodDays', v_days,
    'admins', v_admins,
    'adminLogins', v_logins,
    'sensitiveActions', v_sensitive,
    'deniedTotal', v_denied_total,
    'deniedSeries', v_denied_series,
    'rolesActive', v_roles,
    'authByChannel', v_auth,
    'otpTotal', v_otp_total,
    'otpFailed', v_otp_failed,
    'devicesActive24h', v_devices_24h,
    'newUsers', v_new_users
  );
END;
$$;

-- -----------------------------------------------------------------------------
-- Fil d'activité en direct
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_platform_admin_live_feed(p_limit INTEGER DEFAULT 40)
RETURNS JSONB
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_limit INTEGER := LEAST(GREATEST(COALESCE(p_limit, 40), 5), 200);
  v_rows JSONB;
BEGIN
  PERFORM public.assert_permission('admin.global');

  SELECT COALESCE(JSONB_AGG(f ORDER BY (f->>'at')::TIMESTAMPTZ DESC), '[]'::JSONB)
  INTO v_rows
  FROM (
    SELECT f FROM (
      (SELECT JSONB_BUILD_OBJECT('kind', 'signup', 'at', p.created_at,
               'title', COALESCE(p.full_name, p.email, p.phone, 'Nouveau compte'), 'detail', 'Nouveau compte',
               'refType', 'user', 'refId', p.id) AS f
       FROM public.profiles p ORDER BY p.created_at DESC LIMIT v_limit)
      UNION ALL
      (SELECT JSONB_BUILD_OBJECT('kind', 'event', 'at', e.created_at,
               'title', COALESCE(e.title, 'Événement'), 'detail', 'Événement créé',
               'refType', 'event', 'refId', e.id)
       FROM public.events e ORDER BY e.created_at DESC LIMIT v_limit)
      UNION ALL
      (SELECT JSONB_BUILD_OBJECT('kind', 'scan', 'at', s.scanned_at,
               'title', COALESCE(NULLIF(TRIM(COALESCE(s.guest_first_name, '') || ' ' || COALESCE(s.guest_last_name, '')), ''),
                                 'Scan ' || COALESCE(s.pass_kind, '')),
               'detail', COALESCE(ev.title, 'Événement'), 'result', s.result::TEXT,
               'refType', 'event', 'refId', s.event_id)
       FROM public.scans s LEFT JOIN public.events ev ON ev.id = s.event_id
       ORDER BY s.scanned_at DESC LIMIT v_limit)
      UNION ALL
      (SELECT JSONB_BUILD_OBJECT('kind', 'payment', 'at', pt.created_at,
               'title', COALESCE(pr.email, pr.full_name, 'Paiement'),
               'detail', pt.credits || ' crédits · ' || pt.amount_fcfa || ' FCFA', 'result', pt.status::TEXT,
               'refType', 'user', 'refId', pt.user_id)
       FROM public.payment_transactions pt LEFT JOIN public.profiles pr ON pr.id = pt.user_id
       ORDER BY pt.created_at DESC LIMIT v_limit)
      UNION ALL
      (SELECT JSONB_BUILD_OBJECT('kind', 'claim', 'at', i.claimed_at,
               'title', COALESCE(NULLIF(TRIM(COALESCE(i.guest_first_name, '') || ' ' || COALESCE(i.guest_last_name, '')), ''),
                                 i.guest_name, 'Invité'),
               'detail', COALESCE(ev.title, 'Événement'), 'refType', 'event', 'refId', i.event_id)
       FROM public.invitations i LEFT JOIN public.events ev ON ev.id = i.event_id
       WHERE i.claimed_at IS NOT NULL ORDER BY i.claimed_at DESC LIMIT v_limit)
      UNION ALL
      (SELECT JSONB_BUILD_OBJECT('kind', 'security', 'at', l.created_at,
               'title', COALESCE(pr.email, pr.full_name, 'Utilisateur'), 'detail', l.action,
               'refType', 'user', 'refId', l.actor_id)
       FROM public.audit_logs l LEFT JOIN public.profiles pr ON pr.id = l.actor_id
       WHERE l.action IN ('route_denied', 'admin.login') ORDER BY l.created_at DESC LIMIT v_limit)
    ) u
    ORDER BY (f->>'at')::TIMESTAMPTZ DESC NULLS LAST
    LIMIT v_limit
  ) z;

  RETURN v_rows;
END;
$$;

REVOKE ALL ON FUNCTION public.get_platform_admin_fraud_center(INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_platform_admin_security_overview(INTEGER) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.get_platform_admin_live_feed(INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_fraud_center(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_security_overview(INTEGER) TO authenticated;
GRANT EXECUTE ON FUNCTION public.get_platform_admin_live_feed(INTEGER) TO authenticated;
