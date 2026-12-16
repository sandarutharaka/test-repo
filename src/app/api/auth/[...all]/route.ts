import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/server/auth";
import { env } from "@/server/env";

/** Sign-in, sign-out and session endpoints. */
const handle = async (request: Request) => {
  if (!env.hasDatabase) {
    return Response.json({ message: "Sign-in is not set up yet." }, { status: 503 });
  }
  try {
    return await getAuth().handler(request);
  } catch (error) {
    console.error("Sign-in service failed:", error);
    return Response.json(
      { message: "Sign-in is not available right now." },
      { status: 503 },
    );
  }
};

export const { GET, POST } = toNextJsHandler(handle);
