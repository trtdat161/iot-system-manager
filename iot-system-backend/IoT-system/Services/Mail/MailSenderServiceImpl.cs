using IoT_system.DTOS.Mail;

namespace IoT_system.Services.Mail
{
    public class MailSenderServiceImpl : MailSenderService
    {
        private readonly MailjetEmailSender mailjetEmailSender;

        public MailSenderServiceImpl(MailjetEmailSender mailjetEmailSender)
        {
            this.mailjetEmailSender = mailjetEmailSender;
        }

        public async Task SendAsync(EmailMessageDtos message, CancellationToken cancellationToken)
        {
            bool sent = await mailjetEmailSender.SendAsync(message, cancellationToken);
            if (!sent)
            {
                throw new HttpRequestException("Mailjet failed to send the email.");
            }
        }
    }
}
