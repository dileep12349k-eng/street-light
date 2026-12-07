# LightWatch – Smart Street Light Fault Reporting System

This is the first front-end prototype for the college mini-project.

## Run the web prototype
1. Extract the ZIP file.
2. Open `web/index.html` in a browser, or open the folder in Visual Studio Code.
3. Recommended: install the VS Code extension **Live Server**, right-click `index.html`, and choose **Open with Live Server**.

## Included in this prototype
- Citizen fault-report form
- Optional image upload and preview
- Complaint ID generation
- Complaint list and status tracking
- Admin dashboard
- Admin status updates (Pending, Assigned, In Progress, Resolved)
- Responsive layout for desktop and mobile browsers
- Browser localStorage for demo data

## Important prototype limitation
This is a front-end demonstration. Data is stored only in the browser on the device where it is entered. It does not yet have real user authentication, shared online storage, GPS integration, or a Java backend. Those will be added in later development stages so the website and Android app can share the same MySQL database through Spring Boot APIs.

## Suggested next stage
Build the Java Spring Boot REST API and MySQL database, then connect this web UI and the Android app to that API.
