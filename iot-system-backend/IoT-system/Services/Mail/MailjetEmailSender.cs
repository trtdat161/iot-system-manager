using IoT_system.DTOS.Mail;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;

namespace IoT_system.Services.Mail
{
    public class MailjetEmailSender
    {
        private readonly HttpClient httpClient;
        private readonly ILogger<MailjetEmailSender> logger;
        private readonly string apiKey;
        private readonly string secretKey;
        private readonly string senderEmail;
        private readonly string senderName;

        public MailjetEmailSender(
            HttpClient httpClient,
            IConfiguration configuration,
            ILogger<MailjetEmailSender> logger)
        {
            this.httpClient = httpClient;
            this.logger = logger;
            apiKey = configuration["Mailjet:ApiKey"] ?? "";
            secretKey = configuration["Mailjet:SecretKey"] ?? "";
            senderEmail = configuration["Mailjet:SenderEmail"] ?? "";
            senderName = configuration["Mailjet:SenderName"] ?? "";
        }

        public async Task<bool> SendAsync(EmailMessageDtos message, CancellationToken cancellationToken)
        {
            if (string.IsNullOrWhiteSpace(apiKey)
                || string.IsNullOrWhiteSpace(secretKey)
                || string.IsNullOrWhiteSpace(senderEmail)
                || string.IsNullOrWhiteSpace(senderName))
            {
                logger.LogError("Mailjet configuration is incomplete. Check Mailjet:ApiKey, Mailjet:SecretKey, Mailjet:SenderEmail, and Mailjet:SenderName.");
                return false;
            }

            var payload = new
            {
                Messages = new[]
                {
                    new
                    {
                        From = new
                        {
                            Email = senderEmail,
                            Name = senderName
                        },
                        To = new[]
                        {
                            new
                            {
                                Email = message.To
                            }
                        },
                        Subject = message.Subject,
                        HTMLPart = message.HtmlBody
                    }
                }
            };

            string json = JsonSerializer.Serialize(payload);
            string credentials = Convert.ToBase64String(Encoding.ASCII.GetBytes(apiKey + ":" + secretKey));

            using var request = new HttpRequestMessage(HttpMethod.Post, "https://api.mailjet.com/v3.1/send");
            request.Headers.Authorization = new AuthenticationHeaderValue("Basic", credentials);
            request.Content = new StringContent(json, Encoding.UTF8, "application/json");

            using HttpResponseMessage response = await httpClient.SendAsync(request, cancellationToken);
            string responseBody = await response.Content.ReadAsStringAsync(cancellationToken);
            if (response.IsSuccessStatusCode && IsSuccessfulResponse(responseBody))
            {
                return true;
            }

            logger.LogError(
                "Mailjet send failed with status code {StatusCode}. Response: {ResponseBody}",
                (int)response.StatusCode,
                responseBody);
            return false;
        }

        private bool IsSuccessfulResponse(string responseBody)
        {
            try
            {
                using JsonDocument document = JsonDocument.Parse(responseBody);
                if (!document.RootElement.TryGetProperty("Messages", out JsonElement messages)
                    || messages.ValueKind != JsonValueKind.Array
                    || messages.GetArrayLength() == 0)
                {
                    return false;
                }

                JsonElement firstMessage = messages[0];
                return firstMessage.TryGetProperty("Status", out JsonElement status)
                    && string.Equals(status.GetString(), "success", StringComparison.OrdinalIgnoreCase);
            }
            catch (JsonException)
            {
                return false;
            }
        }
    }
}
