# Phoszade Business Health Check
8 dimensions, 48 questions, 1-5 scale with Not Applicable. Dimension % = (mean of valid answers - 1) / 4 x 100. Minimum 4 valid answers per dimension. No overall score.
Run: `npm start` (http://localhost:3000). Test: `npm test` (Node 18.2+). No dependencies.
Edit questions, bands and the minimum-answer rule in `data/questionBank.json`.
Results are held in server memory only. For Vercel or other serverless hosting, replace the in-memory Map in `server/server.js` with a store.
