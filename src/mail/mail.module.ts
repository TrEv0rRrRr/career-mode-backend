import { Module } from '@nestjs/common';
import { MailtrapMailService } from './implementations/mailtrap-mail.service.ts';
import { ResendMailService } from './implementations/resend-email.service.ts';
export const MAIL_SERVICE = 'MAIL_SERVICE';

@Module({
  providers: [
    {
      provide: MAIL_SERVICE,
      useClass:
        process.env.NODE_ENV === 'production'
          ? ResendMailService
          : MailtrapMailService,
    },
  ],
  exports: [MAIL_SERVICE],
})
export class MailModule {}
