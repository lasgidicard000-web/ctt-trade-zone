import { createEmailWebhookHandler } from 'npm:@lovable.dev/email-js@0.8.0'
import { createClient } from 'npm:@supabase/supabase-js@2'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
)

type SuppressionReason = 'bounce' | 'complaint' | 'unsubscribe'
type SendLogStatus = 'bounced' | 'complained' | 'suppressed'

const messages: Record<SuppressionReason, string> = {
  bounce: 'Permanent bounce — email address is invalid or rejected',
  complaint: 'Spam complaint — recipient marked email as spam',
  unsubscribe: 'Recipient unsubscribed',
}

async function recordSuppression(
  eventId: string,
  recipient: string,
  messageId: string | null,
  reason: SuppressionReason,
  status: SendLogStatus,
) {
  const email = recipient.toLowerCase()

  const { error: suppressError } = await supabase
    .from('suppressed_emails')
    .upsert(
      { email, reason, metadata: null },
      { onConflict: 'email' },
    )

  if (suppressError) {
    console.error('Failed to record email suppression', {
      code: suppressError.code,
      message: suppressError.message,
      event_id: eventId,
    })
    throw suppressError
  }

  const { data: existingEvent, error: dedupeError } = await supabase
    .from('email_send_log')
    .select('id')
    .filter('metadata->>event_id', 'eq', eventId)
    .maybeSingle()

  if (dedupeError) {
    console.error('Failed to check email delivery event', {
      code: dedupeError.code,
      message: dedupeError.message,
      event_id: eventId,
    })
    throw dedupeError
  }
  if (existingEvent) return

  const { error: insertError } = await supabase.from('email_send_log').insert({
    message_id: messageId,
    template_name: 'system',
    recipient_email: email,
    status,
    error_message: messages[reason],
    metadata: { event_id: eventId },
  })

  if (insertError) {
    console.error('Failed to record email delivery event', {
      code: insertError.code,
      message: insertError.message,
      event_id: eventId,
    })
    throw insertError
  }
}

const handler = createEmailWebhookHandler({
  apiKey: Deno.env.get('LOVABLE_API_KEY')!,
  on: {
    'email.bounced': async (event) => {
      await recordSuppression(
        event.event_id,
        event.data.recipient,
        event.data.message_id ?? null,
        'bounce',
        'bounced',
      )
    },
    'email.complaint': async (event) => {
      await recordSuppression(
        event.event_id,
        event.data.recipient,
        event.data.message_id ?? null,
        'complaint',
        'complained',
      )
    },
    'email.unsubscribed': async (event) => {
      await recordSuppression(
        event.event_id,
        event.data.recipient,
        event.data.message_id ?? null,
        'unsubscribe',
        'suppressed',
      )
    },
  },
})

Deno.serve((req) => handler(req))
