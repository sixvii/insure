import { Router } from "express";
import { Policy } from "../models/Policy";
import { SecurityEvent } from "../models/SecurityEvent";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

// Get all policies for authenticated user
router.get("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const policies = await Policy.find({ userId: req.user?.id })
      .populate("clientId", "name email")
      .populate("userId", "name email")
      .sort({ renewalDate: 1 });
    
    const policiesList = policies.map((policy) => ({
      id: policy._id.toString(),
      clientId: policy.clientId ? (policy.clientId as any)._id.toString() : undefined,
      clientName: policy.clientName,
      userId: policy.userId ? (policy.userId as any)._id.toString() : undefined,
      assignedAgent: policy.userId ? (policy.userId as any).name : "Unassigned",
      policyNumber: policy.policyNumber,
      type: policy.type,
      carrier: policy.carrier,
      coverageAmount: policy.coverageAmount,
      premium: policy.premium,
      renewalDate: policy.renewalDate,
      status: policy.status,
      notes: policy.notes || "",
      createdAt: policy.createdAt,
    }));

    return res.json(policiesList);
  } catch (error) {
    console.error("Error fetching policies:", error);
    return res.status(500).json({ message: "Failed to fetch policies" });
  }
});

// Create new policy
router.post("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { clientId, clientName, policyNumber, type, carrier, coverageAmount, premium, renewalDate, status, notes } = req.body;

    if (!clientName || !policyNumber || !type || !carrier || coverageAmount == null || premium == null || !renewalDate) {
      return res.status(400).json({ message: "Client name, policy number, type, carrier, coverage amount, premium, and renewal date are required" });
    }

    // Check if policy number already exists
    const existingPolicy = await Policy.findOne({ policyNumber: policyNumber.trim() });
    if (existingPolicy) {
      return res.status(400).json({ message: "Policy number already exists" });
    }

    const policy = await Policy.create({
      clientId: clientId || undefined,
      clientName: clientName.trim(),
      userId: req.user?.id,
      policyNumber: policyNumber.trim(),
      type: type.trim(),
      carrier: carrier.trim(),
      coverageAmount: Number(coverageAmount),
      premium: Number(premium),
      renewalDate,
      status: status || "active",
      notes: notes?.trim() || undefined,
    });

    await SecurityEvent.create({
      title: `New policy created: ${policyNumber} for ${clientName}`,
      severity: "info",
    });

    return res.status(201).json({
      id: policy._id.toString(),
      clientName: policy.clientName,
      policyNumber: policy.policyNumber,
      type: policy.type,
      carrier: policy.carrier,
      coverageAmount: policy.coverageAmount,
      premium: policy.premium,
      renewalDate: policy.renewalDate,
      status: policy.status,
      notes: policy.notes || "",
    });
  } catch (error) {
    console.error("Error creating policy:", error);
    return res.status(500).json({ message: "Failed to create policy" });
  }
});

// Admin: backfill missing coverageAmount from premium
router.post("/backfill-coverage", async (_req, res) => {
  try {
    const result = await Policy.updateMany(
      { $or: [{ coverageAmount: { $exists: false } }, { coverageAmount: null }] },
      [{ $set: { coverageAmount: "$premium" } }]
    );

    return res.json({ message: "Coverage amount backfilled", matched: result.matchedCount, modified: result.modifiedCount });
  } catch (error) {
    console.error("Error backfilling coverage amount:", error);
    return res.status(500).json({ message: "Failed to backfill coverage amount" });
  }
});

// Send policy reminder
router.post("/:id/remind", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const policy = await Policy.findById(id);

    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    // Verify ownership
    if (policy.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to send reminder for this policy" });
    }

    await SecurityEvent.create({
      title: `Policy reminder sent: ${policy.policyNumber}`,
      severity: "info",
    });

    return res.json({ message: "Reminder sent" });
  } catch (error) {
    console.error("Error sending policy reminder:", error);
    return res.status(500).json({ message: "Failed to send reminder" });
  }
});

// Update policy
router.put("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { clientName, policyNumber, type, carrier, coverageAmount, premium, renewalDate, status, notes } = req.body;

    const policy = await Policy.findById(id);
    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    // Verify ownership
    if (policy.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to update this policy" });
    }

    if (clientName) policy.clientName = clientName.trim();
    if (policyNumber) policy.policyNumber = policyNumber.trim();
    if (type) policy.type = type.trim();
    if (carrier) policy.carrier = carrier.trim();
    if (coverageAmount != null) policy.coverageAmount = Number(coverageAmount);
    if (premium != null) policy.premium = Number(premium);
    if (renewalDate) policy.renewalDate = renewalDate;
    if (status) policy.status = status;
    if (notes !== undefined) policy.notes = notes?.trim();

    await policy.save();

    await SecurityEvent.create({
      title: `Policy updated: ${policy.policyNumber}`,
      severity: "info",
    });

    return res.json({
      id: policy._id.toString(),
      clientName: policy.clientName,
      policyNumber: policy.policyNumber,
      type: policy.type,
      carrier: policy.carrier,
      coverageAmount: policy.coverageAmount,
      premium: policy.premium,
      renewalDate: policy.renewalDate,
      status: policy.status,
      notes: policy.notes || "",
    });
  } catch (error) {
    console.error("Error updating policy:", error);
    return res.status(500).json({ message: "Failed to update policy" });
  }
});

// Delete policy
router.delete("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const policy = await Policy.findById(id);
    if (!policy) {
      return res.status(404).json({ message: "Policy not found" });
    }

    // Verify ownership
    if (policy.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to delete this policy" });
    }

    const policyNumber = policy.policyNumber;
    await Policy.findByIdAndDelete(id);

    await SecurityEvent.create({
      title: `Policy deleted: ${policyNumber}`,
      severity: "warning",
    });

    return res.json({ message: "Policy deleted successfully" });
  } catch (error) {
    console.error("Error deleting policy:", error);
    return res.status(500).json({ message: "Failed to delete policy" });
  }
});

export default router;
