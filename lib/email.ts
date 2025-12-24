import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

export const sendEventStatusEmail = async (
    to: string,
    eventTitle: string,
    status: 'annule' | 'termine'
) => {
    const subject = `Mise à jour de l'événement: ${eventTitle}`;
    const statusText = status === 'annule' ? 'annulé' : 'terminé';
    const color = status === 'annule' ? '#ef4444' : '#22c55e';

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 8px;">
      <h2 style="color: #1f2937;">Mise à jour de votre agenda</h2>
      <p style="color: #4b5563;">L'événement <strong>${eventTitle}</strong> a été marqué comme <span style="color: ${color}; font-weight: bold;">${statusText}</span>.</p>
      <hr style="border: 0; border-top: 1px solid #e5e7eb; margin: 20px 0;" />
      <p style="color: #9ca3af; font-size: 12px;">Ceci est un message automatique de AgendaPro.</p>
    </div>
  `;

    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to,
            subject,
            html,
        });
        console.log(`Email sent to ${to} for event ${eventTitle} (${status})`);
    } catch (error) {
        console.error('Error sending email:', error);
    }
};
