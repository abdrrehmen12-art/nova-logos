const VALID = /^[A-Za-z0-9_]{1,16}$/;

export class Hub {
  constructor() {
    this.seen = new Map();
  }

  async fetch(request) {
    if (request.method !== "POST") return new Response("Nova logo server is running");
    let body;
    try {
      body = await request.json();
    } catch {
      return new Response("bad request", { status: 400 });
    }
    const now = Date.now();
    for (const [name, time] of this.seen) {
      if (now - time > 90000) this.seen.delete(name);
    }
    if (typeof body?.name === "string" && VALID.test(body.name) && this.seen.size < 5000) {
      this.seen.set(body.name.toLowerCase(), now);
    }
    const names = Array.isArray(body?.names) ? body.names.slice(0, 100) : [];
    const users = names.filter((n) => typeof n === "string" && VALID.test(n) && this.seen.has(n.toLowerCase()));
    return Response.json({ users });
  }
}

export default {
  fetch(request, env) {
    return env.HUB.get(env.HUB.idFromName("main")).fetch(request);
  },
};
