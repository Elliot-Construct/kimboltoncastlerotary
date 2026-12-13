import net from "node:net";

/**
 * Minimal SMTP delivery for enquiry forms — no heavy mail library.
 * In dev this targets Mailpit (docker-compose service, plain SMTP on 1025).
 * If SMTP_HOST is unset the message is logged instead of sent in dev; in
 * production a missing host is a delivery failure, not a silent success
 * (W3 silent-failure #2).
 */

const SOCKET_TIMEOUT_MS = 10_000;

export interface MailOptions {
  to: string;
  from: string;
  subject: string;
  text: string;
}

export interface MailResult {
  ok: boolean;
  error?: string;
}

interface SmtpSession {
  socket: net.Socket;
  expect(code: number): Promise<string>;
  send(line: string): void;
  close(): void;
}

/**
 * Strip CR/LF (and any other control characters) from a header value so a
 * submitted name can never inject headers (W3 security #3 / code-review
 * M5).
 */
export function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();
}

function openSession(host: string, port: number): Promise<SmtpSession> {
  return new Promise((resolve, reject) => {
    const socket = net.connect({ host, port });
    socket.setTimeout(SOCKET_TIMEOUT_MS);
    let buffer = "";
    let pending: { code: number; resolve: (line: string) => void; reject: (e: Error) => void } | null = null;

    const fail = (err: Error) => {
      socket.destroy();
      if (pending) {
        pending.reject(err);
        pending = null;
      } else {
        reject(err);
      }
    };

    // Process buffered lines against the current expectation; a straggler
    // line that arrived while no expect() was pending is re-examined here
    // instead of stalling until the socket timeout (W3 silent-failure #19).
    const drain = () => {
      let index: number;
      while ((index = buffer.indexOf("\r\n")) !== -1 && pending) {
        const line = buffer.slice(0, index);
        buffer = buffer.slice(index + 2);
        const code = Number(line.slice(0, 3));
        if (code === pending.code || (code >= 200 && code < 300 && pending.code === 0)) {
          const done = pending;
          pending = null;
          done.resolve(line);
        } else if (code >= 400) {
          const done = pending;
          pending = null;
          done.reject(new Error(`SMTP ${line}`));
        }
      }
    };

    socket.on("error", fail);
    socket.on("timeout", () => fail(new Error("SMTP timeout")));
    socket.on("data", (chunk) => {
      buffer += chunk.toString();
      drain();
    });

    socket.once("connect", () => {
      const session: SmtpSession = {
        socket,
        send: (line) => socket.write(`${line}\r\n`),
        close: () => socket.destroy(),
        expect: (code) =>
          new Promise((res, rej) => {
            pending = { code, resolve: res, reject: rej };
            drain(); // reprocess any buffered lines before waiting
          }),
      };
      // Greeting arrives unsolicited; wait for it (code 220).
      session
        .expect(220)
        .then(() => resolve(session))
        .catch(reject);
    });
  });
}

function escapeDot(line: string): string {
  return line.startsWith(".") ? `.${line}` : line;
}

export async function sendEnquiryMail(opts: MailOptions): Promise<MailResult> {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 1025);
  const isProduction = process.env.NODE_ENV === "production";

  if (!host) {
    if (isProduction) {
      // Fail loudly: a misconfigured relay must not look like delivery.
      return { ok: false, error: "SMTP_HOST is not configured" };
    }
    console.info("[forms] SMTP_HOST unset — logging enquiry instead of sending:", {
      to: opts.to,
      subject: opts.subject,
    });
    return { ok: true };
  }

  if (!Number.isInteger(port) || port <= 0 || port > 65535) {
    return { ok: false, error: `SMTP_PORT is not a valid port: ${process.env.SMTP_PORT}` };
  }

  let session: SmtpSession;
  try {
    session = await openSession(host, port);
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "SMTP connect failed" };
  }

  try {
    // Header values are CR/LF-stripped: a submitted name can never inject
    // headers (W3 security #3).
    session.send("EHLO kcrc.local");
    await session.expect(250);
    session.send(`MAIL FROM:<${sanitizeHeaderValue(opts.from)}>`);
    await session.expect(250);
    session.send(`RCPT TO:<${sanitizeHeaderValue(opts.to)}>`);
    await session.expect(250);
    session.send("DATA");
    await session.expect(354);
    const body = [
      `From: ${sanitizeHeaderValue(opts.from)}`,
      `To: ${sanitizeHeaderValue(opts.to)}`,
      `Subject: ${sanitizeHeaderValue(opts.subject)}`,
      "Content-Type: text/plain; charset=utf-8",
      "",
      opts.text.split("\n").map(escapeDot).join("\r\n"),
      ".",
    ].join("\r\n");
    session.send(body);
    await session.expect(250);
    session.send("QUIT");
    return { ok: true };
  } catch (err) {
    // Mid-conversation rejections (4xx/5xx, socket timeout) used to escape
    // as a raw throw out of the server action (W3 silent-failure #3).
    return { ok: false, error: err instanceof Error ? err.message : "SMTP delivery failed" };
  } finally {
    session.close(); // never leak the socket on any path
  }
}