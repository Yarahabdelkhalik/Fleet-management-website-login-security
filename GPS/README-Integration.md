# GPS & Map Module - Company Integration Guide
# دليل دمج موديول الخريطة

## 1. Contents | المحتويات

- src/views/Overview.vue : Vue map component
- public/maps/ : Egypt border and governorates GeoJSON
- server/api/http-server.js : REST API
- server/api/tracksolid-client.js : TrackSolid integration
- server/config.js : API server configuration
- server/start-api.cjs : REST API startup
- server/package.json : Backend dependencies
- server/.env.example : Environment variable names only

## 2. Frontend requirements | متطلبات الواجهة

The host application should use Vue 3 and install the dependencies
required by Overview.vue:

    npm install leaflet chart.js pmtiles

The component also imports:

    import 'leaflet/dist/leaflet.css';

Ensure the host application loads Leaflet CSS.

Copy the GeoJSON files into the host application's:

    public/maps/

The component requests:

    /maps/egypt-border.geojson
    /maps/egypt-governorates.geojson

## 3. Backend setup | إعداد الخادم

Install backend dependencies from the server directory:

    npm install

Create a private .env file based on .env.example.
Never publish or commit the completed .env file.

Required variables:

    LOCAL_API_KEY
    TRACKSOLID_API_URL
    TRACKSOLID_APP_KEY
    TRACKSOLID_APP_SECRET
    TRACKSOLID_USER_ID
    TRACKSOLID_USER_PWD_MD5
    GEOAPIFY_API_KEY

Start the REST API:

    node start-api.cjs

Default API port: 5024

This module uses the REST API startup only.
It does not require the original GT06 TCP listener.

## 4. API endpoints | مسارات الخدمة

GET /health

GET /api/tracksolid/bus100-locations

GET /api/tracksolid/other-account-locations

GET /api/tracksolid/device-location?imei=DEVICE_IMEI

GET /api/tracksolid/other-account-device-location?account=ACCOUNT&imei=DEVICE_IMEI

GET /api/geocode/reverse?lat=LATITUDE&lon=LONGITUDE

Additional routes may exist in the supplied API server.

## 5. Authentication and security | المصادقة والأمان

The API uses LOCAL_API_KEY authentication through the x-api-key header.

Do not expose LOCAL_API_KEY, TrackSolid credentials, or Geoapify
private configuration in browser JavaScript.

The company should integrate API authentication with its own
authenticated application, preferably through a server-side
proxy that injects x-api-key.

Do not disable API authentication.

## 6. Map layers | طبقات الخريطة

- OpenStreetMap street layer
- Esri World Imagery satellite layer
- Esri roads and place labels
- Egypt national boundary
- Governorate boundaries and Arabic labels

External tile services require internet access and are subject
to their respective attribution and usage terms.

## 7. Vehicle location refresh | تحديث مواقع المركبات

The map supports displaying vehicles from the configured accounts.

Individual vehicle location refresh is triggered by hovering
the mouse pointer over a vehicle marker:

- A location request is sent immediately when the pointer enters a marker.
- While the pointer remains over that marker, refresh repeats every 30 seconds.
- Moving the pointer away stops the periodic refresh for that marker.
- Hovering over another marker switches refresh to that vehicle.
- Only the currently hovered vehicle is selected for periodic refresh.
- Clicking a marker opens its popup; opening the popup does not start
  the periodic location refresh.
- Popup details and reverse-geocoded address loading are handled separately.

This behavior is designed to avoid continuously polling every vehicle.
Actual API request volume still depends on user activity, server instances,
cache behavior, and the number of active users.

## 8. Integration notes | ملاحظات الدمج

Overview.vue is supplied as a Vue component for integration.
The host developers should review its template, styles, lifecycle,
and any dashboard-related references before mounting it in the
company application.

The component was tested in the standalone extraction environment.
The final integration with the company's authentication and hosting
environment has not yet been tested.

The company should configure its own API URL, reverse proxy,
secrets, HTTPS, and production deployment.

## 9. Security notice

This delivery must not contain a real .env file, credentials,
API keys, or passwords.
