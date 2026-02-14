import express from "express";
import cors from "cors";
import morgan from "morgan";
import fs from "fs";
import path from "path";
import healthRoutes from "./routes/health";
import authRoutes from "./routes/auth";
import usersRoutes from "./routes/users";
import securityRoutes from "./routes/security";
import systemRoutes from "./routes/system";
import clientsRoutes from "./routes/clients";
import appointmentsRoutes from "./routes/appointments";
import dealsRoutes from "./routes/deals";
import policiesRoutes from "./routes/policies";
import commissionsRoutes from "./routes/commissions";
import messagesRoutes from "./routes/messages";
import documentsRoutes from "./routes/documents";
import reportsRoutes from "./routes/reports";
import carriersRoutes from "./routes/carriers";
import productsRoutes from "./routes/products";
import { env } from "./config/env";

const app = express();

app.use(cors());
app.use(express.json());

const logFilePath = env.logFilePath || path.join(process.cwd(), "logs", "app.log");
const logDir = path.dirname(logFilePath);
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

app.use(morgan("combined"));
app.use(morgan("combined", { stream: fs.createWriteStream(logFilePath, { flags: "a" }) }));

app.use("/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/security", securityRoutes);
app.use("/api/system", systemRoutes);
app.use("/api/clients", clientsRoutes);
app.use("/api/appointments", appointmentsRoutes);
app.use("/api/deals", dealsRoutes);
app.use("/api/policies", policiesRoutes);
app.use("/api/commissions", commissionsRoutes);
app.use("/api/messages", messagesRoutes);
app.use("/api/documents", documentsRoutes);
app.use("/api/reports", reportsRoutes);
app.use("/api/carriers", carriersRoutes);
app.use("/api/products", productsRoutes);

app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

export default app;
