import type { NextApiRequest, NextApiResponse } from "next";
// @ts-ignore
import app from "../../../backend/server";

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    return new Promise<void>((resolve, reject) => {
      // Ensure req.url starts with /api so Express routes always match
      if (req.url && !req.url.startsWith("/api")) {
        req.url = `/api${req.url.startsWith("/") ? "" : "/"}${req.url}`;
      }

      // Express handler expects (req, res, next)
      app(req, res, (err: any) => {
        if (err) {
          console.error("Express App Error:", err);
          if (!res.headersSent) {
            res.status(500).json({ success: false, message: "Internal server error" });
          }
          return resolve(); // resolve so Next.js doesn't hang
        }
        return resolve();
      });
    });
  } catch (error: any) {
    console.error("Failed to load backend/server:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
}

export const config = {
  api: {
    bodyParser: false, // Let Express handle parsing
    externalResolver: true,
  },
};
