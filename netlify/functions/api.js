import serverless from "serverless-http";
import { connectLambda } from "@netlify/blobs";

const PREFIX = "/.netlify/functions/api";
let handle;

export const handler = async (event, context) => {
  process.env.STORAGE = "blobs";
  connectLambda(event);
  if (event.path.startsWith(PREFIX)) event.path = event.path.slice(PREFIX.length) || "/";
  if (!handle) {
    const { app } = await import("../../server/app.js");
    handle = serverless(app, { binary: ["image/*", "audio/*"] });
  }
  return handle(event, context);
};
