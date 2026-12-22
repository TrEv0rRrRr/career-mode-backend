import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MailtrapClient } from 'mailtrap';
import { MailServiceContract } from '../interfaces/mail-service.contract.ts';
import { passwordResetTemplate } from '../templates/password-reset.template.ts';

@Injectable()
export class MailtrapMailService implements MailServiceContract {
  private mailtrap: MailtrapClient;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.getOrThrow<string>('MAILTRAP_API_KEY');

    this.mailtrap = new MailtrapClient({
      token: apiKey,
      sandbox: true,
      sandboxId: 5112950,
    });
  }

  async sendPasswordResetEmail(email: string, token: string) {
    const resetUrl = `${this.configService.getOrThrow('FRONTEND_URL')}/reset-password?token=${token}`;

    const sender = {
      name: 'Career Hub Support',
      email: 'support@careerhub.app.com',
    };
    const recipients = [{ email }];

    await this.mailtrap.send({
      from: sender,
      to: recipients,
      subject: 'Restablece tu contraseña - CareerHub',
      category: 'Password Reset',
      html: passwordResetTemplate(resetUrl),
    });
  }
}
