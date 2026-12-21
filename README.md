# Synce - PDF Synchronization App

A cross-platform PDF sync app: a Flutter client and a NestJS backend.

## Current architecture

The backend is the file store and the sync source of truth today.

1. The client uploads a PDF with `POST /files/upload`. The server hashes it and stores it in S3 (MinIO locally).
2. Other devices poll `GET /sync/changes?since=...` and pick up new, updated and deleted files.
3. Downloads go through `GET /files/download/:id`, which redirects to a presigned S3 URL.

Planned and partially built: a Syncthing-based control plane where device agents run the local engine and talk to the backend. The server supports device enrollment and pairing, per-user folders, a per-user desired sync state, and an authenticated WebSocket for agents. The agent under `agent/` enrolls with a pairing code, reports its Syncthing device ID, provisions peers and folders, listens for state, folder and peer snapshots, and forwards pause/resume to a local Syncthing instance. The S3 upload/download path stays as the fallback relay for devices that cannot reach each other directly.

## Features

- **User Authentication** - Email/password registration and login with JWT access tokens
- **PDF Sync** - Upload a PDF once and pull it on your other devices (pull on demand, no push yet)
- **Offline Cache** - A local drift database keeps previously synced files readable offline
- **Cross-Platform** - Android and Windows Flutter targets
- **File Management** - Upload, download and delete PDFs, deduplicated by content hash
- **Versioning** - Re-uploading a name bumps a version counter (last write wins, no merge)

## Tech Stack

### Client (Flutter)
- **Framework**: Flutter/Dart (Android, Windows)
- **State Management**: Riverpod
- **Local Database**: drift over SQLite
- **HTTP Client**: dio
- **Secure storage**: flutter_secure_storage for the JWT
- **File Handling**: file_picker, path_provider, open_file

### Server (NestJS)
- **Framework**: NestJS 11 (Node.js)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT via Passport
- **File Storage**: S3 (MinIO in development)
- **Observability**: Sentry
- **Rate limiting**: global throttler, 30 requests per minute

## Project Structure

```
synce/
├── client/                    # Flutter app
│   ├── lib/
│   │   ├── data/              # dio API client, drift database
│   │   ├── logic/             # Riverpod providers (auth, sync, upload progress)
│   │   ├── pages/             # login, register
│   │   ├── widgets/           # upload progress card
│   │   ├── home_page.dart
│   │   └── main.dart
│   ├── android/
│   └── windows/
├── server/                    # NestJS backend
│   ├── prisma/                # schema and migrations
│   ├── src/
│   │   ├── auth/              # register, login, JWT strategy
│   │   ├── files.controller.ts / files.service.ts / files.module.ts
│   │   ├── sync/              # change feed
│   │   ├── storage/           # S3 wrapper
│   │   ├── health/            # database and storage checks
│   │   └── prisma/            # Prisma client module
│   └── test/
├── deploy/                    # nginx config
├── infra/                     # AWS CDK
├── docs/                      # deployment design and plans
└── docker-compose.yml         # PostgreSQL and MinIO
```

## Setup Instructions

### Prerequisites

- Flutter SDK (latest stable)
- Node.js 18 or higher
- Docker (for PostgreSQL and MinIO)

### Server Setup

1. Navigate to the server directory:
   ```bash
   cd server
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start PostgreSQL and MinIO:
   ```bash
   cd ..
   docker-compose up -d
   ```

   PostgreSQL listens on host port `5433`, MinIO API on `9000` and its console on `9001`.

4. Create `server/.env`:
   ```env
   DATABASE_URL="postgresql://synce:synce@localhost:5433/synce"
   JWT_SECRET="your-secret-key-here"
   S3_ENDPOINT="http://localhost:9000"
   S3_REGION="eu-north-1"
   S3_ACCESS_KEY="minioadmin"
   S3_SECRET_KEY="minioadmin"
   S3_BUCKET_NAME="pdf-books"
   S3_FORCE_PATH_STYLE="true"
   ```

   On AWS, leave `S3_ENDPOINT`, `S3_ACCESS_KEY` and `S3_SECRET_KEY` unset so the SDK uses the instance IAM role, and drop `S3_FORCE_PATH_STYLE`.

5. Run database migrations:
   ```bash
   npx prisma migrate dev
   ```

6. Start the server:
   ```bash
   npm run start:dev
   ```

   The server listens on `http://0.0.0.0:3000`.

### Client Setup

1. Navigate to the client directory:
   ```bash
   cd client
   ```

2. Install dependencies:
   ```bash
   flutter pub get
   ```

3. Point the app at your API if needed. `lib/data/api_client.dart` reads a compile-time define:
   ```bash
   flutter run -d windows --dart-define=SYNCE_API_URL=http://localhost:3000
   ```

4. Run the app:
   ```bash
   # Windows
   flutter run -d windows

   # Android
   flutter run -d android
   ```

## Usage

1. **Register**: Create an account on the registration screen
2. **Login**: Sign in with your credentials
3. **Upload**: Pick a PDF and upload it
4. **Sync**: Open the app on another device and it pulls the change feed
5. **Offline**: Previously downloaded files stay readable from the local database

## API Endpoints

### Authentication
- `POST /auth/register` - Register and receive an access token
- `POST /auth/login` - Log in and receive an access token

### Files
- `POST /files/upload` - Upload a PDF (multipart: `file`, `deviceId`)
- `GET /files` - List the user's files
- `GET /files/download/:id` - Redirect to a presigned download URL
- `DELETE /files/:id` - Soft delete a file

### Sync
- `GET /sync/changes?since=<iso>&cursor=<id>&limit=<n>` - Change feed of new, updated and deleted files
- `GET /sync/state` - Read the user's desired sync state (`RUNNING` or `PAUSED`)
- `POST /sync/start`, `POST /sync/resume` - Set the user's sync state to `RUNNING` for all approved devices
- `POST /sync/pause` - Set the user's sync state to `PAUSED` for all approved devices

### Devices
- `GET /sync/devices` - List the user's devices
- `GET /sync/devices/:id` - Get one device
- `POST /sync/devices/pair` - Approve a pending device with `{ pairingCode }`
- `POST /sync/devices/:id/pair` - Approve a specific pending device with `{ pairingCode }`
- `DELETE /sync/devices/:id` - Revoke a device

### Folders
- `GET /sync/folders` - List the user's folders
- `POST /sync/folders` - Create a folder with `{ name }`
- `DELETE /sync/folders/:id` - Delete a folder

### Agent
- `POST /agent/enroll` - Enroll a device with `{ name, platform, token }` and receive a pairing code (no auth, 5 requests/min)
- `GET /agent/me` - Get the device for the bearer device token
- `PATCH /agent/me` - Report `{ engineDeviceId, engineVersion }` from the local Syncthing engine
- `GET /agent/devices` - List other approved devices of the same user with a reported engine device ID (requires approved device)
- `GET /agent/folders` - List the device owner's folders (requires approved device)
- `GET /agent/state` - Read the device owner's sync state (requires approved device)
- `WS /agent/ws` - WebSocket channel for approved devices (Bearer device token header); pushes `state`, `folders` and `devices` snapshots on connect and on changes

### Health
- `GET /health` - Database and storage checks, `503` when degraded

User endpoints require `Authorization: Bearer <jwt>`; `/agent/*` endpoints (except enroll) require `Authorization: Bearer <device token>`; `/auth/*` and `/health` need no auth.

## Device agent

The agent lives in `agent/` and runs with Node 26 directly; its only dependency is `ws`.

```bash
cd agent
npm install
npm run enroll -- --server http://localhost:3000 --name "My PC" --syncthing-url http://127.0.0.1:8384 --syncthing-api-key <key>
# approve the printed pairing code in the Synce app, then:
npm run start
```

`npm run enroll` reads the local Syncthing device ID and version, stores the server URL, device token, optional Syncthing settings and optional base directory in `~/.synce-agent/config.json` (override with `--config` or `SYNCE_AGENT_CONFIG`). `npm run start` opens an authenticated WebSocket to `/agent/ws`, reconnects with backoff, reports its Syncthing device ID, pauses or resumes Syncthing when the desired state changes, adds other approved devices as Syncthing peers, and creates or updates Syncthing folders with ID equal to the server folder and local path `<base dir>/<sanitized folder name>-<first 8 chars of folder id>`. The base dir defaults to `~/Synce` and can be set with `--data-dir` on `enroll` or `run`. Local Syncthing provisioning is retried every 10 seconds until it succeeds. Existing Syncthing folders are never deleted and their paths are not changed.

## Development

### Running Tests

**Server:**
```bash
cd server
npm run test
```

**Client:**
```bash
cd client
flutter test
```

**Agent:**
```bash
cd agent
npm install
npm test
```

### Database Management

View the database with Prisma Studio:
```bash
cd server
npx prisma studio
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on the GitHub repository.
