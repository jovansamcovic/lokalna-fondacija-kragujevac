// Slanje prijave: klijentske funkcije. Serverski deo (PDF + mejl) je u ./server, a poziva ga app/api/prijava.
export { downloadApplicationPdf, submitApplication } from "./api";
export type { SubmitResult } from "./api";
