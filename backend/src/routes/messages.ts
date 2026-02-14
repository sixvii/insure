import express, { Request, Response } from "express";
import Message from "../models/Message";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Get all messages (sent and received by user)
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;
    
    const messages = await Message.find({
      $or: [{ senderId: userId }, { recipientId: userId }],
    })
      .populate("senderId", "name email profileImageUrl")
      .populate("recipientId", "name email profileImageUrl")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (error) {
    console.error("Error fetching messages:", error);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
});

// Get message statistics
router.get("/stats", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    // Total messages (sent or received)
    const total = await Message.countDocuments({
      $or: [{ senderId: userId }, { recipientId: userId }],
    });

    // Messages sent by this user
    const sent = await Message.countDocuments({ senderId: userId });

    // Messages received and read by this user
    const read = await Message.countDocuments({
      recipientId: userId,
      status: "read",
    });

    // Messages received but not yet read by this user
    const unread = await Message.countDocuments({
      recipientId: userId,
      status: "sent",
    });

    res.json({
      total,
      sent,
      read,
      unread,
    });
  } catch (error) {
    console.error("Error fetching message stats:", error);
    res.status(500).json({ message: "Failed to fetch message statistics" });
  }
});

// Create a new message
router.post("/", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;
    const { recipientType, recipientId, recipientEmail, subject, content, type } = req.body;

    if (!subject || !content) {
      return res.status(400).json({ message: "Subject and content are required" });
    }

    const message = new Message({
      senderId: userId,
      recipientType,
      recipientId,
      recipientEmail,
      subject,
      content,
      type: type || "internal",
      status: "sent",
    });

    await message.save();
    await message.populate("senderId", "name email profileImageUrl");
    if (recipientId) {
      await message.populate("recipientId", "name email profileImageUrl");
    }

    res.status(201).json(message);
  } catch (error) {
    console.error("Error creating message:", error);
    res.status(500).json({ message: "Failed to create message" });
  }
});

// Update message status or content
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { status, content } = req.body;
    const userId = (req as AuthRequest).user?.id;

    const message = await Message.findById(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    // If updating content, verify the user is the sender
    if (content !== undefined) {
      if (message.senderId.toString() !== userId) {
        return res.status(403).json({ message: "You can only edit your own messages" });
      }
      message.content = content;
    }

    // Update status if provided
    if (status) {
      message.status = status;
      if (status === "read" && !message.readAt) {
        message.readAt = new Date();
      }
    }

    await message.save();
    await message.populate("senderId", "name email profileImageUrl");
    await message.populate("recipientId", "name email profileImageUrl");

    res.json(message);
  } catch (error) {
    console.error("Error updating message:", error);
    res.status(500).json({ message: "Failed to update message" });
  }
});

// Delete a message
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const message = await Message.findByIdAndDelete(id);
    if (!message) {
      return res.status(404).json({ message: "Message not found" });
    }

    res.json({ message: "Message deleted successfully" });
  } catch (error) {
    console.error("Error deleting message:", error);
    res.status(500).json({ message: "Failed to delete message" });
  }
});

export default router;
