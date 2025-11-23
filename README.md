CoupleHealth Demo App

This is a demo React application that reproduces the full flow of the CoupleHealth survey:
landing -> survey -> email gate (demo token) -> confirm -> individual report -> partner invite -> pair report.

How to run locally (requires Node.js and npm):
1. Unzip the project folder.
2. In terminal: `cd couplehealth_demo`
3. Install dependencies: `npm install`
4. Run dev server: `npm start`
5. Open http://localhost:3000 in your browser.

Notes:
- This demo stores data in localStorage and simulates email/token sending (the token is shown on-screen).
- For production integration you will need a backend, secure tokens and email service (SendGrid/Postmark/etc.).
