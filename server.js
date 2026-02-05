import express from "express";
import dotenv from "dotenv";

const PORT = process.env.PORT || 3000;

dotenv.config();

const app = express();

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.listen(PORT, () => {
  console.log(`Сервер ${PORT} дээр ажиллаж байна`);
});
