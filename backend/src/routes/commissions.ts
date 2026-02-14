import { Router } from "express";
import { Commission } from "../models/Commission";
import { SecurityEvent } from "../models/SecurityEvent";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

// Get all commissions for authenticated user
router.get("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const commissions = await Commission.find({ userId: req.user?.id })
      .populate("policyId", "policyNumber clientName")
      .populate("userId", "name email")
      .sort({ createdAt: -1 });
    
    const commissionsList = commissions.map((comm) => ({
      id: comm._id.toString(),
      policyId: comm.policyId ? (comm.policyId as any)._id.toString() : undefined,
      userId: comm.userId ? (comm.userId as any)._id.toString() : undefined,
      agent: comm.userId ? (comm.userId as any).name : "Unassigned",
      clientName: comm.clientName,
      policyNumber: comm.policyNumber,
      policyType: comm.policyType,
      premium: comm.premium,
      rate: comm.rate,
      amount: comm.amount,
      status: comm.status,
      paidDate: comm.paidDate || "",
      notes: comm.notes || "",
      createdAt: comm.createdAt,
    }));

    return res.json(commissionsList);
  } catch (error) {
    console.error("Error fetching commissions:", error);
    return res.status(500).json({ message: "Failed to fetch commissions" });
  }
});

// Get commission stats for authenticated user
router.get("/stats", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const userId = req.user?.id;
    const totalPending = await Commission.aggregate([
      { $match: { userId, status: "pending" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalPaid = await Commission.aggregate([
      { $match: { userId, status: "paid" } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    const totalYTD = await Commission.aggregate([
      { $match: { userId, status: { $in: ["pending", "paid"] } } },
      { $group: { _id: null, total: { $sum: "$amount" } } }
    ]);

    return res.json({
      pending: totalPending[0]?.total || 0,
      paid: totalPaid[0]?.total || 0,
      ytd: totalYTD[0]?.total || 0,
    });
  } catch (error) {
    console.error("Error fetching commission stats:", error);
    return res.status(500).json({ message: "Failed to fetch commission stats" });
  }
});

// Create new commission
router.post("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { policyId, clientName, policyNumber, policyType, premium, rate, notes } = req.body;

    if (!clientName || !policyNumber || !policyType || premium == null || rate == null) {
      return res.status(400).json({ message: "Client name, policy number, policy type, premium, and rate are required" });
    }

    const amount = Math.round((premium * rate) / 100);

    const commission = await Commission.create({
      policyId: policyId || undefined,
      userId: req.user?.id,
      clientName: clientName.trim(),
      policyNumber: policyNumber.trim(),
      policyType: policyType.trim(),
      premium: Number(premium),
      rate: Number(rate),
      amount,
      status: "pending",
      notes: notes?.trim() || undefined,
    });

    await SecurityEvent.create({
      title: `New commission created: ${policyNumber} - $${amount}`,
      severity: "info",
    });

    return res.status(201).json({
      id: commission._id.toString(),
      clientName: commission.clientName,
      policyNumber: commission.policyNumber,
      policyType: commission.policyType,
      premium: commission.premium,
      rate: commission.rate,
      amount: commission.amount,
      status: commission.status,
      notes: commission.notes || "",
    });
  } catch (error) {
    console.error("Error creating commission:", error);
    return res.status(500).json({ message: "Failed to create commission" });
  }
});

// Update commission
router.put("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { status, paidDate, notes, rate, premium } = req.body;

    const commission = await Commission.findById(id);
    if (!commission) {
      return res.status(404).json({ message: "Commission not found" });
    }

    // Verify ownership
    if (commission.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to update this commission" });
    }

    if (status) commission.status = status;
    if (paidDate) commission.paidDate = paidDate;
    if (notes !== undefined) commission.notes = notes?.trim();
    
    // Recalculate amount if rate or premium changed
    if (rate != null) commission.rate = Number(rate);
    if (premium != null) commission.premium = Number(premium);
    commission.amount = Math.round((commission.premium * commission.rate) / 100);

    await commission.save();

    await SecurityEvent.create({
      title: `Commission updated: ${commission.policyNumber}`,
      severity: "info",
    });

    return res.json({
      id: commission._id.toString(),
      clientName: commission.clientName,
      policyNumber: commission.policyNumber,
      policyType: commission.policyType,
      premium: commission.premium,
      rate: commission.rate,
      amount: commission.amount,
      status: commission.status,
      paidDate: commission.paidDate || "",
      notes: commission.notes || "",
    });
  } catch (error) {
    console.error("Error updating commission:", error);
    return res.status(500).json({ message: "Failed to update commission" });
  }
});

// Delete commission
router.delete("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const commission = await Commission.findById(id);
    if (!commission) {
      return res.status(404).json({ message: "Commission not found" });
    }

    // Verify ownership
    if (commission.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to delete this commission" });
    }

    const policyNumber = commission.policyNumber;
    await Commission.findByIdAndDelete(id);

    await SecurityEvent.create({
      title: `Commission deleted: ${policyNumber}`,
      severity: "warning",
    });

    return res.json({ message: "Commission deleted successfully" });
  } catch (error) {
    console.error("Error deleting commission:", error);
    return res.status(500).json({ message: "Failed to delete commission" });
  }
});

export default router;
