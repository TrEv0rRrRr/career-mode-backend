import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Resend } from 'resend';
import { MailServiceContract } from '../interfaces/mail-service.contract.ts';
import { passwordResetTemplate } from '../templates/password-reset.template.ts';

@Injectable()
export class ResendMailService implements MailServiceContract {
  private resend: Resend;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.getOrThrow<string>('RESEND_API_KEY');

    this.resend = new Resend(apiKey);
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const resetUrl = `${this.configService.get('FRONTEND_URL')}/reset-password?token=${token}`;

    await this.resend.emails.send({
      from: 'support@careerhub.app.com',
      to: email,
      subject: 'Restablece tu contraseña - CareerHub',
      html: passwordResetTemplate(resetUrl),
    });
  }
}
