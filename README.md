# IoT Environmental Monitoring and Alert System

A web-based IoT platform for monitoring environmental sensor data, receiving real-time alerts, and managing connected devices and user accounts.

> **🎥 Project demo:** [Watch the IoT System Manager demo on YouTube](https://www.youtube.com/watch?v=-XoQMsj0lNM)  
> **🌐 Live application:** [iot-system-manager.vercel.app](https://iot-system-manager.vercel.app)

## Overview

IoT System Manager connects ESP8266-based sensor devices to a web application. It collects gas, temperature, and humidity readings over MQTT, processes sensor events in the backend, and delivers real-time updates to user dashboards.

The system also provides notification history, per-user read status, email alerts, and administrative tools for managing users and devices.

**Key capabilities:**

- Live sensor monitoring and alert delivery.
- Device discovery, claiming, connection, and disconnection.
- Notification history with individual read-status tracking.
- Email alerts for users associated with a device.
- Role-based user and administrator management.
- Dashboard analytics for account, device, and alert activity.

## Features

### User

- Live sensor dashboard with SignalR updates.
- Device claiming and connection management.
- Notification history with date, type, and read-status filters.
- Individual notification acknowledgement.
- Profile management.

### Administrator

- Dashboard with account/device statistics and alert trends.
- User management, including search, lock/unlock, and removal.
- Device and account administration.
- Notification history with recipient-level read-status details.
- Profile management.

### Device and notification workflow

- Multiple user accounts can be associated with one device; each account can have one assigned device at a time.
- Sensor alerts are recorded for associated users.
- Duplicate unread notifications are prevented during the same active alert incident.
- Alert emails are queued independently of notification read status.
- Live device events are distributed through SignalR.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router, Axios |
| Backend | ASP.NET Core Web API, .NET 10, C# |
| Database | PostgreSQL, Entity Framework Core, Npgsql provider |
| Authentication | JWT, HTTP-only cookies, role-based authorization |
| Real-time communication | SignalR |
| IoT communication | MQTT, MQTTnet |
| Email delivery | Mailjet Send API over HTTPS; background queue and retry worker |
| Localization | i18next, English, Vietnamese |
| Embedded | ESP8266, Arduino libraries |
| Sensors and display | DHT11, MQ-2, 16x2 I2C LCD |

The current backend runtime configures EF Core with `UseNpgsql` and sends email through Mailjet's HTTP API. SQL Server connection settings, SQL Server scripts, and the MailKit package reference still present in the repository are legacy/local artifacts; they do not describe the active production database or email delivery path.

## Deployment and configuration

The frontend is deployed on Vercel and rewrites `/api/*` and `/hubs/*` requests to the backend hosted at `iot-system-api.onrender.com`. The backend is packaged as a .NET 10 Docker application. Its PostgreSQL connection and service credentials are supplied through backend environment variables/secrets.

Configure these backend settings in the hosting environment:

| Setting | Purpose |
| --- | --- |
| `ConnectionStrings__DefaultConnection` | PostgreSQL connection string |
| `Jwt__Key`, `Jwt__Issuer`, `Jwt__Audience`, `Jwt__DurationInMinutes` | JWT authentication settings |
| `Mailjet__ApiKey`, `Mailjet__SecretKey` | Mailjet API credentials |
| `Mailjet__SenderEmail`, `Mailjet__SenderName` | Verified sender identity for alert emails |

The checked-in `appsettings.json` still contains a legacy SQL Server connection string, while the backend reads `DefaultConnection` with the Npgsql provider. Replace it with a PostgreSQL connection string (or provide `ConnectionStrings__DefaultConnection` through user secrets/environment variables) before running the current backend locally. Do not commit production credentials. The database schema must be provisioned for the application before use; the SQL script under `iot-system-backend/Database` targets SQL Server and is a legacy script, not a PostgreSQL migration.

## System architecture

```text
ESP8266 + sensors
       |
       | MQTT
       v
Public MQTT broker (HiveMQ)
       |
       | MQTT subscription
       v
ASP.NET Core backend (Render)
       |                    \
       |                     +--> Mailjet Send API (HTTPS)
       +--> PostgreSQL
       |
       | SignalR / HTTP API
       v
React frontend (Vercel)
       |
       +--> User dashboard
       +--> Admin dashboard
```

### Data flow

1. **Device to broker:** ESP8266 publishes device announcements, sensor readings, and alert states.
2. **Broker to backend:** ASP.NET Core subscribes to device topics and processes incoming messages.
3. **Backend processing:** Updates device activity, stores notifications in PostgreSQL, and queues alert emails.
4. **Backend to frontend:** SignalR delivers real-time sensor data and alert events to connected dashboards.
5. **Email delivery:** A background worker sends queued messages through the Mailjet Send API over HTTPS and retries failed sends.
6. **Notification management:** Users review and acknowledge notifications through their history pages.

## Hardware and firmware

The ESP8266 firmware integrates:

- DHT11 temperature and humidity sensor.
- MQ-2 gas sensor.
- 16x2 I2C LCD.
- MQTT-based communication with the backend.

Hardware connections, pin mapping, firmware dependencies, and setup instructions are documented in [firmware/esp8266/README.md](./firmware/esp8266/README.md).

## Project structure

```text
.
├── firmware/
│   └── esp8266/
│       ├── README.md
│       └── src/iot_device.ino
├── iot-system-backend/
│   └── IoT-system/
│       ├── Configurations/
│       ├── Controllers/
│       ├── DTOS/
│       ├── Hubs/
│       ├── Models/
│       ├── Services/
│       ├── Profiles/
│       ├── Helper/
│       └── Program.cs
└── iot-system-frontend/
    └── src/
        ├── api/
        ├── assets/
        ├── components/
        ├── hooks/
        ├── locales/
        ├── pages/
        ├── routes/
        ├── utils/
        └── App.jsx
```

## Technical notes

- Gas sensor readings are raw ADC values, not calibrated gas concentration measurements.
- The public landing page contains an illustrative dashboard preview, not live device data.
- The current implementation does not include household/group management or automatic device-disconnection alerts.
- The firmware and backend currently use the public HiveMQ broker on port 1883 without authentication or TLS. This setup is intended for demonstration and development, not production use.
