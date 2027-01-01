# Hukuk Maslahatçy

Hukuk Maslahatçy is a Turkmenistan legal information assistant. The project uses a Django REST API for accounts, chat storage, and AI requests, with one Expo and React Native client for web, Android, and iOS.

AI answers are informational and can be incomplete or out of date. Check important details against current official law sources and consult a qualified legal professional for decisions.

## Features

- Register and sign in with JWT authentication.
- Ask questions about Turkmenistan law and keep conversations in chat history.
- Create and delete conversations. A new conversation receives a short title based on its first question and selected language.
- Use the interface in Turkmen, Russian, or English.
- Switch between dark and light appearance. Preferences are saved on the device.
- Use the responsive Expo client on web, Android, and iOS.
- Configure DeepSeek as the AI provider through environment variables.

## Design

The interface uses translucent, glass-style surfaces over a green backdrop, in light and dark appearance. The login scene changes with the theme: an eight-pointed Turkmen star is the sun by day and becomes a crescent moon at night.

| | Light | Dark |
| --- | --- | --- |
| **Login** | ![Login screen on desktop, light appearance](docs/screenshots/login-desktop-light.png) | ![Login screen on desktop, dark appearance](docs/screenshots/login-desktop-dark.png) |
| **Home** | ![Home screen on desktop, light appearance](docs/screenshots/home-desktop-light.png) | ![Home screen on desktop, dark appearance](docs/screenshots/home-desktop-dark.png) |
| **Conversation** | ![Conversation screen on desktop, light appearance](docs/screenshots/chat-desktop-light.png) | ![Conversation screen on desktop, dark appearance](docs/screenshots/chat-desktop-dark.png) |

### On a phone

| Login, light | Login, dark | Home, light | Conversation, dark |
| --- | --- | --- | --- |
| <img src="docs/screenshots/login-phone-light.png" alt="Login screen on a phone, light appearance" width="200"> | <img src="docs/screenshots/login-phone-dark.png" alt="Login screen on a phone, dark appearance" width="200"> | <img src="docs/screenshots/home-phone-light.png" alt="Home screen on a phone, light appearance" width="200"> | <img src="docs/screenshots/chat-phone-dark.png" alt="Conversation screen on a phone, dark appearance" width="200"> |

The screenshots come from the web build, and the conversation shows a sample answer. Blur can look different on Android and iOS.

## Project layout

```text
.
├── apps/                  # Expo / React Native app for web and mobile
│   ├── app/               # File-based screens and routes
│   ├── components/        # Chat, navigation, and UI components
│   ├── contexts/          # Authentication and saved preferences
│   └── services/          # Django API client and endpoint calls
├── docs/screenshots/      # Images used in this README
├── lawyer_ai/             # Django project settings and root URLs
├── main/                  # API views, models, serializers, and AI service
├── static/                # App animation and image assets
├── manage.py
└── run_dev.py             # Starts Django and Expo together
```

The main Django models are `CustomUser`, `ChatSession`, and `ChatMessage`. SQLite is used for local development; the database file is created locally and is ignored by Git.

## Requirements

- Python with `pip`
- Node.js and npm
- An Android emulator or device for Android builds, or Xcode for the iOS simulator
- A DeepSeek API key to receive AI answers

## Local setup

From the repository root, create and activate a Python environment, then install the backend requirements:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
```

On macOS or Linux, activate the environment with `source .venv/bin/activate` instead.

Create a private `.env` file in the repository root. Do not commit this file.

```dotenv
DJANGO_DEBUG=true
DJANGO_SECRET_KEY=replace-with-a-long-random-value
DEEPSEEK_API_KEY=replace-with-your-deepseek-key
DEEPSEEK_MODEL=deepseek-flash
```

Then install the Expo dependencies and prepare the local database:

```powershell
cd apps
npm install
cd ..
python manage.py migrate
```

Start both servers together:

```powershell
python run_dev.py
```

The launcher starts Django on port `8000`, detects your computer's local network address, and writes that address to the ignored `apps/.env.local` file as `EXPO_PUBLIC_API_BASE_URL`. This lets a phone on the same Wi-Fi network reach Django. Stop both servers with `Ctrl+C`.

## Start the servers separately

Run Django from the repository root:

```powershell
python manage.py runserver 0.0.0.0:8000
```

In a second terminal, start Expo from `apps/`:

```powershell
cd apps
npm run web
```

Use `npm run start` to open the Expo development menu, `npm run android` for an Android emulator, or `npm run ios` on macOS with the iOS tooling installed.

For a physical phone, set `EXPO_PUBLIC_API_BASE_URL` in `apps/.env.local` to the computer's LAN address, for example `http://192.168.1.20:8000`. Do not use `localhost` or `127.0.0.1` on the phone; those addresses refer to the phone itself. Allow port `8000` through the computer's firewall if needed.

If Expo CLI cannot reach its online version check, start it in offline mode after installing dependencies:

```powershell
npx expo start --offline
```

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | Django | Required for AI answers. Keep it private. |
| `DEEPSEEK_MODEL` | Django | Chat model; defaults to `deepseek-flash`. |
| `DEEPSEEK_TITLE_MODEL` | Django | Optional model for conversation titles; defaults to `DEEPSEEK_MODEL`. |
| `DEEPSEEK_API_URL` | Django | Optional chat completions URL; defaults to `https://api.deepseek.com/chat/completions`. |
| `DJANGO_DEBUG` | Django | Enables development settings when `true`; use `false` in production. |
| `DJANGO_SECRET_KEY` | Django | Required when `DJANGO_DEBUG=false`; set a private, random value. |
| `DJANGO_ALLOWED_HOSTS` | Django / launcher | Comma-separated host names or IP addresses accepted by Django. |
| `CORS_ALLOWED_ORIGINS` | Django | Comma-separated browser origins for production. Development allows all origins while debug is enabled. |
| `LAWYER_AI_HOST` | `run_dev.py` | Optional host/IP override used by the combined local launcher. |
| `EXPO_PUBLIC_API_BASE_URL` | Expo | Django base URL. The combined launcher writes it to `apps/.env.local`. |

The root `.env`, Expo local environment files, API keys, SQLite databases, and `node_modules` are excluded from Git. Keep credentials in local environment files or a deployment secret store.

## API overview

All application API routes are relative to the Django base URL. Protected routes use a bearer access token returned by registration or login.

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/` | Health check |
| `POST` | `/api/mobile/register/` | Create an account and return JWT tokens |
| `POST` | `/api/mobile/login/` | Sign in and return JWT tokens |
| `POST` | `/api/mobile/logout/` | Logout acknowledgement (the client clears its stored tokens) |
| `GET`, `POST` | `/api/mobile/sessions/` | List conversations or create one |
| `GET`, `DELETE` | `/api/mobile/sessions/{id}/` | Read or delete a conversation |
| `POST` | `/api/mobile/sessions/{id}/send/` | Send a message and receive the assistant response |
| `POST` | `/api/token/refresh/` | Refresh an access token using a refresh token |

The send-message request accepts `message` and an optional `language` value: `tk`, `ru`, or `en`. For example:

```json
{
  "message": "Türkmenistanyň zähmet kanunlary barada düşündir",
  "language": "tk"
}
```

## How the project works

1. The Expo app stores the signed-in user's tokens and appearance/language preferences on the device.
2. When a user sends a question, the app calls Django with the message, conversation ID, and selected language (`tk`, `ru`, or `en`). Protected calls include the JWT access token; the client tries the refresh endpoint when an access token expires.
3. Django checks that the conversation belongs to the signed-in user, then calls DeepSeek using the server-side `DEEPSEEK_API_KEY`.
4. `main/ai_service.py` supplies the assistant instructions, the requested response language, and links to Turkmenistan law pages on `bp.gov.tm`. Django stores the user message and AI response in the local database. For the first message, it also asks for a short conversation title in the selected language.

**Law freshness:** the current code puts official law page URLs in the model's instructions, but Django does not download or search those pages and does not maintain a synchronized legal database. The model may not be able to open those links during a request, so answers are not guaranteed to reflect the latest amendments. Check current law text on official sources. To provide verified, up-to-date legal retrieval, the project would need an added source ingestion or search service that fetches official text and supplies it to the model with source dates.

## Development notes

- Django migrations are in `main/migrations/`. Run `python manage.py migrate` after installing backend requirements.
- `main/ai_service.py` contains the legal assistant instructions and the law references provided to the model.
- `apps/constants/design.ts` holds the colors and glass settings, and `apps/constants/strings.ts` holds the Turkmen, Russian, and English interface text.
- `apps/constants/config.ts` reads the API base URL from `EXPO_PUBLIC_API_BASE_URL` and uses `http://10.0.2.2:8000` as the Android emulator fallback.
- Run the Expo lint script from `apps/` with `npm run lint`.
- For deployment, use a production Django server, HTTPS, restrictive allowed hosts and CORS origins, and a managed database. Do not use Django's development server as a public production server.
