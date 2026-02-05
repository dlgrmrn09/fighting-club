import express from "express";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import sequelize from "./config/sequelize.js";

dotenv.config();

const app = express();

app.use(express.json());
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    app.listen(PORT, () => {
      console.log(`Сервер ${PORT} порт дээр ажиллаж байна.`);
    });
  } catch (error) {
    console.error("Сервер асаахад алдаа гарлаа:", error);
    process.exit(1);
  }
};

startServer();
