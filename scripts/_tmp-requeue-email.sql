UPDATE public.notification_queue
SET status = 'queued',
    next_retry_at = NULL
WHERE channel = 'email'
  AND status = 'failed'
  AND created_at > NOW() - INTERVAL '1 day';
