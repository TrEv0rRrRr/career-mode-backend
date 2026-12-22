export function passwordResetTemplate(resetUrl: string) {
  return `
        <!DOCTYPE html>
        <html lang="es">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>Restablecer contraseña - CareerHub</title>
        </head>

        <body style="margin:0; padding:0; background-color:#f3f5f4; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">

          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
            style="background-color:#f3f5f4; padding:40px 16px;">
            <tr>
              <td align="center">

                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                  style="max-width:560px; background-color:#ffffff; border-radius:12px; overflow:hidden;">

                  <!-- Header -->
                  <tr>
                    <td align="center" style="background-color:#14251d; padding:32px 24px;">
                      <h1 style="margin:0; color:#ffffff; font-size:27px; letter-spacing:2px;">
                        CAREERHUB
                      </h1>
                      <p style="margin:8px 0 0; color:#a8c8b3; font-size:11px; letter-spacing:2px;">
                        FOOTBALL CAREER MANAGER
                      </p>
                    </td>
                  </tr>

                  <!-- Content -->
                  <tr>
                    <td style="padding:40px 36px 32px;">

                      <h2 style="margin:0 0 20px; color:#172b21; font-size:24px;">
                        Restablece tu contraseña
                      </h2>

                      <p style="margin:0 0 16px; font-size:15px; line-height:1.7; color:#4b5563;">
                        ¡Hola!
                      </p>

                      <p style="margin:0 0 24px; font-size:15px; line-height:1.7; color:#4b5563;">
                        Recibimos una solicitud para restablecer la contraseña
                        de tu cuenta de CareerHub.
                      </p>

                      <p style="margin:0 0 28px; font-size:15px; line-height:1.7; color:#4b5563;">
                        Haz clic en el siguiente botón para establecer una nueva contraseña:
                      </p>

                      <!-- Button -->
                      <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center">
                        <tr>
                          <td align="center" bgcolor="#247a4b" style="border-radius:8px;">
                            <a href="${resetUrl}"
                              target="_blank"
                              style="display:inline-block; padding:15px 30px; color:#ffffff; font-size:15px; font-weight:bold; text-decoration:none; border-radius:8px;">
                              Restablecer contraseña
                            </a>
                          </td>
                        </tr>
                      </table>

                      <!-- Expiration -->
                      <p style="margin:28px 0 0; font-size:13px; line-height:1.6; color:#6b7280; text-align:center;">
                        Este enlace expirará en <strong>15 minutos</strong>.
                      </p>

                      <!-- Alternative link -->
                      <p style="margin:28px 0 8px; font-size:13px; line-height:1.6; color:#6b7280;">
                        Si el botón no funciona, copia y pega el siguiente enlace en tu navegador:
                      </p>

                      <p style="margin:0; font-size:12px; line-height:1.6; word-break:break-all;">
                        <a href="${resetUrl}" target="_blank" style="color:#247a4b;">
                          ${resetUrl}
                        </a>
                      </p>

                      <!-- Security notice -->
                      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                        style="margin-top:32px; background-color:#f3f7f4; border-radius:8px;">
                        <tr>
                          <td style="padding:16px;">
                            <p style="margin:0; font-size:13px; line-height:1.6; color:#4b5563;">
                              <strong style="color:#172b21;">¿No solicitaste este cambio?</strong><br />
                              No te preocupes. Puedes ignorar este correo.
                              Tu contraseña actual seguirá siendo la misma.
                            </p>
                          </td>
                        </tr>
                      </table>

                    </td>
                  </tr>

                  <!-- Footer -->
                  <tr>
                    <td align="center" style="padding:24px; background-color:#f9faf9; border-top:1px solid #e5e7eb;">
                      <p style="margin:0 0 8px; font-size:12px; color:#6b7280;">
                        Este es un correo automático. Por favor, no respondas a este mensaje.
                      </p>
                      <p style="margin:0; font-size:12px; color:#9ca3af;">
                        &copy; 2026 CareerHub. Todos los derechos reservados.
                      </p>
                    </td>
                  </tr>

                </table>

              </td>
            </tr>
          </table>

        </body>
        </html>
  `;
}
