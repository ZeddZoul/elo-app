/**
 * The sample shop is only for trying the app on your own computer.
 * It loads when NEXT_PUBLIC_APP_ENV is "local" (see .env.example). Anywhere else, such as
 * the hosted app, a new owner starts with an empty shop.
 */
export const DEMO = process.env.NEXT_PUBLIC_APP_ENV === "local";
