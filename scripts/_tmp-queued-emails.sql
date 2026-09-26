select nq.id::text as id,
       nq.recipient_email as email,
       nq.rendered_subject as subject,
       nq.rendered_body as body
from notification_queue nq
where nq.channel = 'email'
  and nq.status in ('queued', 'pending', 'failed')
  and nq.created_at > now() - interval '7 days'
order by nq.created_at desc
limit 20;
