export interface MailServiceContract {
  sendPasswordResetEmail(email: string, token: string): Promise<void>;
}
