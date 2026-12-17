import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import {
  Controller,
  Module,
  Get,
  Post,
  Body,
  BadRequestException,
} from "@nestjs/common";
import { Pool } from "pg";
import { readFileSync } from "node:fs";

const db = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://postgres:local-demo@127.0.0.1:55439/bipbip",
});
@Controller()
class Places {
  @Get("places")
  async list() {
    return (
      await db.query(
        "SELECT id,name,address,category,offer,photo,ST_X(location) lng,ST_Y(location) lat FROM places WHERE published ORDER BY id",
      )
    ).rows;
  }
  @Post("suggest")
  async suggest(@Body() body: Record<string, unknown>) {
    const fields = ["name", "address", "category", "offer"].map((k) => {
      const v = body?.[k];
      if (typeof v !== "string" || !v.trim() || v.length > 150)
        throw new BadRequestException();
      return v.trim();
    });
    const { lng, lat } = body;
    if (
      typeof lng !== "number" ||
      typeof lat !== "number" ||
      !(Math.abs(lat) <= 90 && Math.abs(lng) <= 180)
    )
      throw new BadRequestException();
    await db.query(
      "INSERT INTO places(name,address,category,offer,location) VALUES ($1,$2,$3,$4,ST_SetSRID(ST_Point($5,$6),4326))",
      [...fields, lng, lat],
    );
    return { pending: true };
  }
}
@Module({ controllers: [Places] })
class App {}
async function bootstrap() {
  await db.query(readFileSync("api/schema.sql", "utf8"));
  const app = await NestFactory.create(App);
  await app.listen(3111, "127.0.0.1");
}
bootstrap();
