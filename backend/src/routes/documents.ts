import express, { Request, Response } from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import Document from "../models/Document";
import { authenticateToken, AuthRequest } from "../middleware/auth";
import { env } from "../config/env";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for documents
});

// Apply auth middleware to all routes
router.use(authenticateToken);

// Get all documents
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    const documents = await Document.find({ userId })
      .populate("userId", "name email")
      .sort({ uploadedAt: -1 });

    const documentsList = documents.map((doc) => ({
      id: doc._id.toString(),
      clientName: doc.clientName,
      documentType: doc.documentType,
      fileName: doc.fileName,
      fileUrl: doc.fileUrl,
      fileSize: doc.fileSize,
      category: doc.category,
      description: doc.description,
      uploadedAt: doc.uploadedAt,
      expiryDate: doc.expiryDate,
      status: doc.status,
    }));

    res.json(documentsList);
  } catch (error) {
    console.error("Error fetching documents:", error);
    res.status(500).json({ message: "Failed to fetch documents" });
  }
});

// Create new document
router.post("/", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;
    const { clientName, documentType, fileName, fileUrl, fileSize, category, description, expiryDate } = req.body;

    if (!clientName || !documentType || !fileName || !fileUrl || !fileSize) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const document = await Document.create({
      userId,
      clientName,
      documentType,
      fileName,
      fileUrl,
      fileSize,
      category: category || "other",
      description,
      expiryDate,
      status: "active",
    });

    res.status(201).json({
      id: document._id.toString(),
      clientName: document.clientName,
      documentType: document.documentType,
      fileName: document.fileName,
      fileUrl: document.fileUrl,
      fileSize: document.fileSize,
      category: document.category,
      description: document.description,
      uploadedAt: document.uploadedAt,
      expiryDate: document.expiryDate,
      status: document.status,
    });
  } catch (error) {
    console.error("Error creating document:", error);
    res.status(500).json({ message: "Failed to create document" });
  }
});

// Update document
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, description, expiryDate } = req.body;

    const document = await Document.findByIdAndUpdate(
      id,
      { status, description, expiryDate },
      { new: true }
    );

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    res.json({
      id: document._id.toString(),
      clientName: document.clientName,
      documentType: document.documentType,
      fileName: document.fileName,
      fileUrl: document.fileUrl,
      fileSize: document.fileSize,
      category: document.category,
      description: document.description,
      uploadedAt: document.uploadedAt,
      expiryDate: document.expiryDate,
      status: document.status,
    });
  } catch (error) {
    console.error("Error updating document:", error);
    res.status(500).json({ message: "Failed to update document" });
  }
});

// Delete document
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const document = await Document.findByIdAndDelete(id);
    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    res.json({ message: "Document deleted successfully" });
  } catch (error) {
    console.error("Error deleting document:", error);
    res.status(500).json({ message: "Failed to delete document" });
  }
});

// Upload document file
router.post("/upload", upload.single("file"), async (req: Request, res: Response) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "File is required" });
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

    const uploadResult = await cloudinary.uploader.upload(dataUri, {
      folder: "insurance/documents",
      resource_type: "auto",
    });

    res.json({
      fileName: file.originalname,
      fileUrl: uploadResult.secure_url,
      fileSize: file.size,
      mimeType: file.mimetype,
    });
  } catch (error) {
    console.error("Document upload failed", error);
    res.status(500).json({ message: "Failed to upload document" });
  }
});

export default router;
