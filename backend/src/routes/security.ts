import { Router } from "express";
import { SecurityEvent } from "../models/SecurityEvent";
import { SecuritySettings } from "../models/SecuritySettings";

const router = Router();

router.get("/events", async (_req, res) => {
  const events = await SecurityEvent.find({}).sort({ createdAt: -1 }).limit(20).exec();
  res.json(events.map((event) => ({
    id: event.id,
    title: event.title,
    severity: event.severity,
    createdAt: event.createdAt,
  })));
});

router.get("/settings", async (_req, res) => {
  let settings = await SecuritySettings.findOne({}).exec();
  if (!settings) {
    settings = await SecuritySettings.create({
      passwordPolicy: "Minimum 8 characters, mixed case, numbers",
      failedLoginAttemptsBeforeLock: 5,
      accountLockDurationMinutes: 30,
    });
  }
  res.json({
    id: settings.id,
    passwordPolicy: settings.passwordPolicy,
    failedLoginAttemptsBeforeLock: settings.failedLoginAttemptsBeforeLock,
    accountLockDurationMinutes: settings.accountLockDurationMinutes,
  });
});

router.put("/settings", async (req, res) => {
  const { passwordPolicy, failedLoginAttemptsBeforeLock, accountLockDurationMinutes } = req.body || {};

  if (!passwordPolicy || failedLoginAttemptsBeforeLock == null || accountLockDurationMinutes == null) {
    return res.status(400).json({ message: "All security settings fields are required" });
  }

  const settings = await SecuritySettings.findOneAndUpdate(
    {},
    {
      passwordPolicy,
      failedLoginAttemptsBeforeLock: Number(failedLoginAttemptsBeforeLock),
      accountLockDurationMinutes: Number(accountLockDurationMinutes),
    },
    { new: true, upsert: true }
  ).exec();

  await SecurityEvent.create({
    title: "Security settings updated",
    severity: "info",
  });

  return res.json({
    id: settings.id,
    passwordPolicy: settings.passwordPolicy,
    failedLoginAttemptsBeforeLock: settings.failedLoginAttemptsBeforeLock,
    accountLockDurationMinutes: settings.accountLockDurationMinutes,
  });
});

export default router;
