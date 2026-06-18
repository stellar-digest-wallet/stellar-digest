const request = require("supertest");
const app = require("../src/index");

describe("Stellar Wallet Digest API", () => {
  describe("GET /health", () => {
    it("returns 200 with status ok", async () => {
      const res = await request(app).get("/health");
      expect(res.statusCode).toBe(200);
      expect(res.body.data.status).toBe("ok");
    });
  });

  describe("GET /", () => {
    it("returns endpoint list", async () => {
      const res = await request(app).get("/");
      expect(res.statusCode).toBe(200);
      expect(res.body.data.endpoints).toBeInstanceOf(Array);
      expect(res.body.data.endpoints.length).toBe(5);
    });
  });

  describe("GET /digest/:accountId — validation", () => {
    it("returns 400 for invalid account ID", async () => {
      const res = await request(app).get("/digest/INVALID_ACCOUNT");
      expect(res.statusCode).toBe(400);
      expect(res.body.error.type).toBe("ValidationError");
    });

    it("returns 400 for invalid period", async () => {
      const res = await request(app).get(
        "/digest/GAAZI4TCR3TY5OJHCTJC2A4QSY6CJWJH5IAJTGKIN2ER7LBNVKOCCWN?period=yearly"
      );
      expect(res.statusCode).toBe(400);
    });
  });

  describe("GET /digest/:accountId/fees — validation", () => {
    it("returns 400 for invalid account ID", async () => {
      const res = await request(app).get("/digest/BADKEY/fees");
      expect(res.statusCode).toBe(400);
    });
  });

  describe("GET /digest/:accountId/assets — validation", () => {
    it("returns 400 for invalid account ID", async () => {
      const res = await request(app).get("/digest/BADKEY/assets");
      expect(res.statusCode).toBe(400);
    });
  });

  describe("GET /digest/:accountId/dex — validation", () => {
    it("returns 400 for invalid account ID", async () => {
      const res = await request(app).get("/digest/BADKEY/dex");
      expect(res.statusCode).toBe(400);
    });
  });

  describe("404 handling", () => {
    it("returns 404 for unknown routes", async () => {
      const res = await request(app).get("/unknown");
      expect(res.statusCode).toBe(404);
    });
  });
});
