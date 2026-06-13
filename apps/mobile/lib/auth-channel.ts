import type { OtpChannel } from '@/services/passwordless-auth.service';

let pendingChannel: OtpChannel = 'email';

export function setPendingAuthChannel(channel: OtpChannel): void {
  pendingChannel = channel;
}

export function consumePendingAuthChannel(): OtpChannel {
  const channel = pendingChannel;
  pendingChannel = 'email';
  return channel;
}
