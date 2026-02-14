import { Router } from "express";
import { Deal } from "../models/Deal";
import { SecurityEvent } from "../models/SecurityEvent";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

// Get all deals for authenticated user
router.get("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const deals = await Deal.find({ userId: req.user?.id })
      .populate("clientId", "name email")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    
    const dealsList = deals.map((deal) => ({
      id: deal._id.toString(),
      clientId: deal.clientId ? (deal.clientId as any)._id.toString() : undefined,
      clientName: deal.clientName,
      userId: deal.userId ? (deal.userId as any)._id.toString() : undefined,
      assignedAgent: deal.userId ? (deal.userId as any).name : "Unassigned",
      policyType: deal.policyType,
      value: deal.value,
      stage: deal.stage,
      priority: deal.priority,
      notes: deal.notes || "",
      createdAt: deal.createdAt,
    }));

    return res.json(dealsList);
  } catch (error) {
    console.error("Error fetching deals:", error);
    return res.status(500).json({ message: "Failed to fetch deals" });
  }
});

// Create new deal
router.post("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { clientId, clientName, policyType, value, priority, notes } = req.body;

    if (!clientName || !policyType || value == null) {
      return res.status(400).json({ message: "Client name, policy type, and value are required" });
    }

    const deal = await Deal.create({
      clientId: clientId || undefined,
      clientName: clientName.trim(),
      userId: req.user?.id,
      policyType: policyType.trim(),
      value: Number(value),
      stage: "lead",
      priority: priority || "warm",
      notes: notes?.trim() || undefined,
    });

    await SecurityEvent.create({
      title: `New deal created: ${clientName} - ${policyType}`,
      severity: "info",
    });

    return res.status(201).json({
      id: deal._id.toString(),
      clientName: deal.clientName,
      policyType: deal.policyType,
      value: deal.value,
      stage: deal.stage,
      priority: deal.priority,
      notes: deal.notes || "",
    });
  } catch (error) {
    console.error("Error creating deal:", error);
    return res.status(500).json({ message: "Failed to create deal" });
  }
});

// Update deal (including stage changes)
router.put("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { clientName, policyType, value, stage, priority, notes } = req.body;

    const deal = await Deal.findById(id);
    if (!deal) {
      return res.status(404).json({ message: "Deal not found" });
    }

    // Verify ownership
    if (deal.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to update this deal" });
    }

    if (clientName) deal.clientName = clientName.trim();
    if (policyType) deal.policyType = policyType.trim();
    if (value != null) deal.value = Number(value);
    if (stage) deal.stage = stage;
    if (priority) deal.priority = priority;
    if (notes !== undefined) deal.notes = notes?.trim();

    await deal.save();

    await SecurityEvent.create({
      title: `Deal updated: ${deal.clientName}`,
      severity: "info",
    });

    return res.json({
      id: deal._id.toString(),
      clientName: deal.clientName,
      policyType: deal.policyType,
      value: deal.value,
      stage: deal.stage,
      priority: deal.priority,
      notes: deal.notes || "",
    });
  } catch (error) {
    console.error("Error updating deal:", error);
    return res.status(500).json({ message: "Failed to update deal" });
  }
});

// Delete deal
router.delete("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const deal = await Deal.findById(id);
    if (!deal) {
      return res.status(404).json({ message: "Deal not found" });
    }

    // Verify ownership
    if (deal.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to delete this deal" });
    }

    const clientName = deal.clientName;
    await Deal.findByIdAndDelete(id);

    await SecurityEvent.create({
      title: `Deal deleted: ${clientName}`,
      severity: "warning",
    });

    return res.json({ message: "Deal deleted successfully" });
  } catch (error) {
    console.error("Error deleting deal:", error);
    return res.status(500).json({ message: "Failed to delete deal" });
  }
});

export default router;
