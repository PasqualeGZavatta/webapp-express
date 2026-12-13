import { claimEquals } from "express-oauth2-jwt-bearer";
import { auth } from "express-oauth2-jwt-bearer";

//middleware 1:AUTENTICAZIONE: il token è genuino? (valido /non scaduto)

export const checkJwt = auth({
  issuerBaseURL: `https://${process.env.AUTH_DOMAIN}/`,
  audience: process.env.AUTH_AUDIENCE,
});

//Middleware 2:AUTORIZZAZIONE: l'utente Autenticato è autorizzato?

export const isOwner = claimEquals("sub", process.env.OWNER_ID);
