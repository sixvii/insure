import { Router } from "express";
import bcrypt from "bcryptjs";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import { User, UserRole } from "../models/User";
import { SecurityEvent } from "../models/SecurityEvent";
import { env } from "../config/env";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.get("/", async (_req, res) => {
  const users = await User.find({}, "-passwordHash").sort({ createdAt: -1 }).exec();
  res.json(users);
});

router.post("/", async (req, res) => {
  const { name, email, role, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ message: "Name, email, and password are required" });
  }

  const roleValue: UserRole = role || "agent";
  const existing = await User.findOne({ email }).exec();
  if (existing) {
    return res.status(409).json({ message: "Email already in use" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, role: roleValue, passwordHash });

  await SecurityEvent.create({
    title: `User created: ${user.email} (${user.role})`,
    severity: "info",
  });

  return res.status(201).json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    profileImageUrl: user.profileImageUrl,
    phone: user.phone,
    department: user.department,
    bio: user.bio,
  });
});

router.put("/:id/role", async (req, res) => {
  const { id } = req.params;
  const { role } = req.body || {};

  if (!role || !["agent", "manager", "admin"].includes(role)) {
    return res.status(400).json({ message: "Valid role is required" });
  }

  const user = await User.findByIdAndUpdate(
    id,
    { role },
    { new: true, select: "-passwordHash" }
  ).exec();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await SecurityEvent.create({
    title: `User role updated: ${user.email} -> ${user.role}`,
    severity: "warning",
  });

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    profileImageUrl: user.profileImageUrl,
    phone: user.phone,
    department: user.department,
    bio: user.bio,
  });
});

router.put("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};

  if (!status || !["active", "inactive"].includes(status)) {
    return res.status(400).json({ message: "Valid status is required" });
  }

  const user = await User.findByIdAndUpdate(
    id,
    { status },
    { new: true, select: "-passwordHash" }
  ).exec();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  await SecurityEvent.create({
    title: `User status updated: ${user.email} -> ${user.status}`,
    severity: "warning",
  });

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    profileImageUrl: user.profileImageUrl,
    phone: user.phone,
    department: user.department,
    bio: user.bio,
  });
});

router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, department, bio } = req.body || {};

  if (!name || !email) {
    return res.status(400).json({ message: "Name and email are required" });
  }

  const existing = await User.findOne({ email, _id: { $ne: id } }).exec();
  if (existing) {
    return res.status(409).json({ message: "Email already in use" });
  }

  const user = await User.findByIdAndUpdate(
    id,
    {
      name,
      email,
      phone: phone || "",
      department: department || "",
      bio: bio || "",
    },
    { new: true, select: "-passwordHash" }
  ).exec();

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  return res.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    status: user.status,
    profileImageUrl: user.profileImageUrl,
    phone: user.phone,
    department: user.department,
    bio: user.bio,
  });
});

router.post("/:id/avatar", upload.single("file"), async (req, res) => {
  const { id } = req.params;
  const file = req.file;

  if (!file) {
    return res.status(400).json({ message: "Avatar file is required" });
  }

  if (!file.mimetype.startsWith("image/")) {
    return res.status(400).json({ message: "Invalid file type" });
  }

  if (!env.cloudinaryCloudName || !env.cloudinaryApiKey || !env.cloudinaryApiSecret) {
    return res.status(500).json({ message: "Cloudinary is not configured" });
  }

  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
  });

  const base64 = file.buffer.toString("base64");
  const dataUri = `data:${file.mimetype};base64,${base64}`;

  try {
    const uploadResult = await cloudinary.uploader.upload(dataUri, {
      folder: "insurance/avatars",
      resource_type: "image",
    });

    const user = await User.findByIdAndUpdate(
      id,
      { profileImageUrl: uploadResult.secure_url },
      { new: true, select: "-passwordHash" }
    ).exec();

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      profileImageUrl: user.profileImageUrl,
      phone: user.phone,
      department: user.department,
      bio: user.bio,
    });
  } catch (error) {
    console.error("Cloudinary upload failed", error);
    return res.status(500).json({ message: "Failed to upload avatar" });
  }
});

export default router;
