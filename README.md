# RigCast

Truck routes with the weather in view. RigCast compares up to three routes using cargo weight, the forecast at each checkpoint and driving time. Its dispatch console puts the map on the left and trip controls and route comparisons on the right.

![RigCast console showing a Chicago to Indianapolis trip and its corridor forecast](docs/screenshot.jpg)

The screenshot shows a live Chicago to Indianapolis plan and its corridor forecast.

## Start the console

You need Docker and a [TomTom API key](https://developer.tomtom.com/).

```bash
cp .env.example .env
```

Set `TOMTOM_API_KEY` and replace `DJANGO_SECRET_KEY` with a random local secret in `.env`.

```bash
docker compose up -d
```

| Service | Address |
| --- | --- |
| Console | http://localhost:5174 |
| API | http://localhost:8001/api/v1 |

Compose uses the `rigcast` project name, including `rigcast-backend-1`, `rigcast-frontend-1`, `rigcast_default` and `rigcast_node_modules`. Dependencies stay inside Docker.

Run checks from this folder:

```bash
docker compose run --rm --no-deps backend sh -c "pip install -r requirements-dev.txt && ruff check . && ruff format --check . && pytest"
docker compose run --rm --no-deps frontend sh -c "npm ci && npm run check && npm test && npm run build"
```

## Plan, compare, inspect

1. Choose the origin and destination, departure, cargo weight and checkpoint spacing of 10, 25 or 50 miles.
2. Select **Find truck routes**. Each route card shows distance, arrival, risk miles and the reason behind the recommendation.
3. Select or hover a card to inspect its road. Arrival times label a few checkpoints and the end. Hover a checkpoint for its time and risk, or click it for wind, rain, snow and the reason for its risk level.
4. Move the forecast slider or press Play to inspect the next 48 hours. The truck marker follows its estimated position.

On a phone, trip controls come first, followed by the map and route comparison. The forecast stays below the map rather than covering the road. Labels accompany risk colors.

## What decides the recommendation

Routes with No Travel stretches come last. The remaining comparison order is Severe miles, High miles, average risk and travel time. Severe totals include No Travel miles. Differences under 0.1 mile or 0.05 average risk level count as ties.

* Wind, rain and snow each contribute a level; the highest wins. Load rules can raise it further.
* Wind at 55 mph means No Travel for every load. At 45–54 mph, cargo above 30,000 lb also means No Travel. At 35–44 mph, cargo above 40,000 lb means Severe.
* Each stretch takes the worse risk at its two ends. Average risk is weighted by miles.
* Cargo excludes the empty truck. Routing adds 35,000 lb; cargo is limited to 45,000 lb.
* Wind means sustained wind, read at the nearest hour. Rain, snow and gusts are the totals for the hour the truck drives into. Gusts appear in checkpoint details. Rain includes showers.
* Places are in the US. Times use the browser's time zone. Departure is limited to 13 days ahead. A trip that would end past the forecast asks for an earlier departure.

## Under the panels

| Location | Responsibility |
| --- | --- |
| `backend/trips/risk.py` | Weather levels, load rules and ranking |
| `backend/trips/routes.py` | Road distances and checkpoint placement |
| `backend/trips/services.py` | Trip planning |
| `backend/trips/heatmap.py` | Forecast cells around the route corridor |
| `backend/trips/tomtom.py`, `open_meteo.py` | Routing and weather providers |
| `backend/trips/serializers.py`, `views.py` | Request validation and responses |
| `frontend/src/components/` | Form, route cards, map and forecast controls |
| `frontend/src/hooks/` | Trip and forecast state, cancellation |
| `frontend/src/lib/api.ts` | HTTP calls and response validation |
| `frontend/src/theme.ts` | Charcoal and amber theme, typography and component states |
| `Dockerfile` | Production image |

React, TypeScript and MUI render the console; Django and DRF serve the API. There is no database. Provider responses use a cache in memory. The map loads separately from the form; selecting a route or moving the slider updates map styling without downloading the forecast again. Overpass is served locally.

## API reference

Base URL: `http://localhost:8001/api/v1`.

| Method | Endpoint | Payload | Response |
| --- | --- | --- | --- |
| GET | `/places/?query=chicago` | Search text | `places` with name and coordinates |
| POST | `/trip-plans/` | `origin`, `destination`, ISO `departure`, `load_lbs`, `every_miles` | `routes` with summaries, recommendation, checkpoints, path and risk stretches |
| POST | `/heatmap/` | `routes` containing checkpoints, `departure`, `load_lbs` | `hours`, grid steps and `cells` with hourly risk levels |

Locations use `latitude` and `longitude`. Field errors return 400. Other errors use `detail`: 404 for an unknown path, 422 for no route or a trip past the forecast, 429 for request limits, 502 for provider failure, 503 for weather usage limits and 500 for unexpected errors. Request limits and a short provider wait include `Retry-After`.

## Keys and boundaries

* The TomTom key remains in Django; it is never sent to the browser. `.env` is ignored by Git.
* Requests validate coordinates, cargo, departure, spacing and heatmap size. Responses are checked before use.
* Public messages stay short; diagnostic details stay in server logs. Input survives a failed request.
* Trip plans, heatmaps and place search have separate request limits; rejected input doesn't count. Behind a proxy, `NUM_PROXIES=1` stops a made up forwarded address from skipping them.
* API answers are sent with `Cache-Control: no-store`. No user records are stored.
* The form copies three backend limits by hand: 13 days ahead, 45,000 lb and three routes. The API still checks them.

## Service limits and deployment

TomTom can return fewer than three alternatives, even after asking for eco and short routes. Open-Meteo usage limits can delay a forecast; the app retries a temporary heatmap limit. Long routes share weather lookups to reduce requests. Forecast coverage is finite.

The supplied Compose setup is for local development. The `Dockerfile` builds the production image: it builds the frontend, runs Django with Gunicorn as a user without root rights and serves the console through WhiteNoise from the same address as the API.

```bash
docker build -t rigcast .
docker run -p 8000:8000 -e DJANGO_SECRET_KEY=... -e DJANGO_ALLOWED_HOSTS=localhost -e TOMTOM_API_KEY=... rigcast
```

On a host, also set `NUM_PROXIES=1`; the host's `PORT` is used when it sets one. One Gunicorn process keeps the cache and request limits shared. Map tiles come from OpenFreeMap and retain their attribution.

MIT licensed. See [LICENSE](LICENSE).
