# IntegrateX – API Integration & Monitoring Platform

IntegrateX is a local developer tool for testing HTTP APIs, saving request configurations, inspecting responses, receiving webhook events, and reviewing simple monitoring analytics.

## Project Overview

IntegrateX provides developers with a centralized interface to test APIs,
manage reusable API requests, inspect responses, receive webhook events,
and monitor API performance.

It combines a React-based frontend, Node.js and Express backend,
MongoDB persistence, and Python-based monitoring analysis.

## Features

- Send GET, POST, PUT, PATCH and DELETE requests.
- Configure query parameters, headers and JSON request bodies.
- Inspect status, duration, response headers and formatted response body.
- Save, edit, run and delete API request collections.
- Receive webhook events at `/api/webhooks/:endpoint`.
- View recent request history and webhook events.
- Run Python analysis to summarize success rate, failures and average latency.
- Dashboard metrics and basic response-time trend visualization.

## Technology Stack

- Frontend: React, Vite
- Backend: Node.js, Express.js
- Database: MongoDB, Mongoose
- Monitoring: Python
- API Communication: REST APIs, HTTP methods

## Requirements

- Node.js 18.18+ (Node 20+ recommended)
- MongoDB running locally OR a MongoDB Atlas connection string
- Python 3.9+ (optional; only needed for the analysis script)

## 1. Configure MongoDB

Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI`.
For local MongoDB, the default is:
`mongodb://127.0.0.1:27017/integratex`

For Atlas, paste your cluster connection string into `MONGODB_URI` and replace the username/password placeholders. Do not commit `.env`.

## 2. Install dependencies

Open a terminal in the IntegrateX folder:

```bash
npm install
npm run install:all
```

On Windows PowerShell, if `npm` is blocked by script policy, use `npm.cmd` instead.

## 3. Start the app

From the project root:

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- Health check: http://localhost:5000/api/health

The frontend proxies `/api` requests to the backend.

## 4. Use IntegrateX

1. Open the frontend.
2. Choose an HTTP method and enter a URL, e.g. `https://jsonplaceholder.typicode.com/posts/1`.
3. Add optional headers, query parameters, or a JSON body.
4. Click **Send Request**.
5. Save useful requests with a name and run them later from **Saved Requests**.
6. To test a webhook, send a POST request to `http://localhost:5000/api/webhooks/demo` with any JSON body. The event appears in **Webhook Events**.

## 5. Python monitoring analysis (optional)

From the project root:

```bash
python scripts/analyze_monitoring.py
```

The script reads monitoring data from the backend API and prints a summary. Make sure the backend is running. You can override the URL with `INTEGRATEX_API_URL`.

## Testing Performed

- Tested GET, POST, PUT, PATCH and DELETE requests.
- Verified API response status, headers and response body.
- Verified saved configurations and request history in MongoDB Atlas.
- Tested webhook event reception and database storage.
- Executed Python monitoring analysis successfully.

## API endpoints

| Method     | Endpoint                  | Purpose                                    |
| ---------- | ------------------------- | ------------------------------------------ | --------------------------------- |
| GET        | `/api/health`             | Health check                               |
| POST       | `/api/requests/execute`   | Execute an HTTP request and record metrics |
| GET        | `/api/requests/history`   | Recent request history                     |
| GET/POST   | `/api/configs`            | List or save request configurations        |
| PUT/DELETE | `/api/configs/:id`        | Update or delete a saved configuration     |
| POST       | `/api/configs/:id/run`    | Run a saved configuration                  |
| POST       | Any                       | `/api/webhooks/:endpoint`                  | Receive and store a webhook event |
| GET        | `/api/webhooks`           | List recent webhook events                 |
| GET        | `/api/monitoring/summary` | Monitoring metrics                         |

## Notes

- This is a portfolio/demo application, not a production API gateway.
- Do not send secrets or production credentials to public test endpoints.
- The request runner intentionally supports arbitrary URLs for local developer testing. Only run this app on a trusted machine; a production deployment should add authentication, strict outbound network allowlists, rate limits, request-size limits and secret redaction.
- Request and webhook records are stored in MongoDB. Clear demo data directly from your local database if needed.
