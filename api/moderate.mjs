import pg from "pg";
const db = new pg.Client({
  connectionString:
    process.env.DATABASE_URL ||
    "postgres://postgres:local-demo@127.0.0.1:55439/bipbip",
});
const [, , action, id] = process.argv;
await db.connect();
try {
  if (!action)
    console.table(
      (
        await db.query(
          "SELECT id,name,address,category,offer,ST_AsText(location) coordinates FROM places WHERE NOT published",
        )
      ).rows,
    );
  else if (action === "publish" && /^\d+$/.test(id)) {
    const { rowCount } = await db.query(
      "UPDATE places SET published=true WHERE id=$1 AND NOT published",
      [id],
    );
    console.log(rowCount ? "Lieu publié" : "Proposition introuvable");
  } else throw Error("npm run moderate -- publish ID");
} finally {
  await db.end();
}
