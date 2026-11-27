import { createServer, type Server } from "node:http";
import { Course } from "../domain/course.js";

const MAX_BODY_BYTES = 4096;
const ENROLLMENT_ROUTE = /^\/courses\/([a-f0-9-]+)\/enrollments$/;

export function application(): Server {
  const courses = new Map<string, Course>();

  return createServer(async (req, res) => {
    const send = (status: number, body: unknown): void => {
      res.writeHead(status, {
        "content-type": "application/json",
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      });
      res.end(JSON.stringify(body));
    };

    if (req.method === "GET" && req.url === "/health") {
      return send(200, { status: "ok" });
    }

    if (req.method !== "POST") {
      return send(404, { error: "Not found." });
    }

    if (req.headers["content-type"]?.split(";")[0] !== "application/json") {
      return send(415, { error: "JSON is required." });
    }

    const chunks: Buffer[] = [];
    let size = 0;

    try {
      for await (const chunk of req) {
        const bytes = Buffer.from(chunk as Uint8Array);
        size += bytes.length;
        if (size > MAX_BODY_BYTES) {
          return send(413, { error: "Request too large." });
        }
        chunks.push(bytes);
      }

      let body: unknown;
      try {
        body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      } catch {
        return send(400, { error: "Invalid JSON." });
      }

      if (!body || typeof body !== "object" || Array.isArray(body)) {
        return send(400, { error: "JSON object required." });
      }

      const data = body as Record<string, unknown>;

      if (req.url === "/courses") {
        if (
          typeof data.title !== "string" ||
          typeof data.capacity !== "number"
        ) {
          return send(400, { error: "Title and capacity are required." });
        }

        const course = new Course(data.title, data.capacity);
        courses.set(course.id, course);
        return send(201, {
          id: course.id,
          title: course.title,
          capacity: course.capacity,
        });
      }

      const match = ENROLLMENT_ROUTE.exec(req.url || "");
      if (!match) {
        return send(404, { error: "Not found." });
      }

      const course = courses.get(match[1]!);
      if (!course) {
        return send(404, { error: "Course not found." });
      }

      if (typeof data.studentId !== "string") {
        return send(400, { error: "Student ID required." });
      }

      course.enroll(data.studentId);
      send(200, { id: course.id, enrolled: course.enrolled });
    } catch (error) {
      send(error instanceof RangeError ? 400 : 409, {
        error:
          error instanceof RangeError
            ? "Invalid input."
            : "Course capacity exceeded.",
      });
    }
  });
}
