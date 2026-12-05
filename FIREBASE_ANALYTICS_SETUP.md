# ToolPilot Firebase analytics dashboard

This adds a separate Firebase-hosted dashboard. It does not change the public GitHub Pages site or expose GA4 credentials in browser code.

## Protection
- Firebase Authentication signs users in with Email/Password.
- The Cloud Function verifies each Firebase ID token before calling GA4.
- GA4 access uses the deployed function service account. No service-account JSON is committed.
- Reports cache for 30 seconds and the dashboard refreshes every 30 seconds. GA4 realtime data has its own processing delay.

## Required before deployment
1. Firebase project ID.
2. Firebase Web app configuration: apiKey, authDomain, projectId, appId. Copy dashboard/firebase-config.example.js to ignored dashboard/firebase-config.js and fill Console-provided values.
3. Numeric GA4 property ID, not measurement ID.
4. Eventual Firebase Hosting URL, set as DASHBOARD_ORIGIN.
5. Enable Email/Password in Firebase Authentication and create permitted dashboard accounts.
6. Enable Google Analytics Data API; grant the Firebase project Cloud Functions service account Viewer on the GA4 property.

## Deploy
Use Firebase CLI on a trusted machine, select the project, and run firebase deploy --only functions,hosting. Supply GA4_PROPERTY_ID and DASHBOARD_ORIGIN when Firebase prompts for function parameters. Then sign in at the Firebase Hosting URL and verify the report loads.

Never commit firebase-config.js, service-account JSON, passwords, OAuth tokens, or GA4 client secrets.
