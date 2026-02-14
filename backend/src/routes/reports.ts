import express, { Request, Response } from "express";
import { User } from "../models/User";
import { Client } from "../models/Client";
import { Deal } from "../models/Deal";
import { Policy } from "../models/Policy";
import { Commission } from "../models/Commission";
import { SecurityEvent } from "../models/SecurityEvent";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = express.Router();

// Apply auth middleware to all routes
router.use(authenticateToken);

// Get overall analytics
router.get("/analytics", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    // Get counts by status
    const totalClients = await Client.countDocuments();
    const activeClients = await Client.countDocuments({ status: "active" });

    const totalDeals = await Deal.countDocuments({ userId });
    const closedDeals = await Deal.countDocuments({ userId, stage: "closed" });

    const totalPolicies = await Policy.countDocuments({ userId });
    const activePolicies = await Policy.countDocuments({ userId, status: "active" });

    const totalCommissions = await Commission.countDocuments({ userId });
    const paidCommissions = await Commission.countDocuments({ userId, status: "paid" });

    // Calculate revenue metrics
    const commissionDocs = await Commission.find({ userId });
    const totalRevenue = commissionDocs.reduce((sum: number, c: any) => sum + (c.amount || 0), 0);
    const paidAmount = commissionDocs
      .filter((c: any) => c.status === "paid")
      .reduce((sum: number, c: any) => sum + (c.amount || 0), 0);

    // Get security events count
    const securityEvents = await SecurityEvent.countDocuments();

    res.json({
      clients: { total: totalClients, active: activeClients },
      deals: { total: totalDeals, closed: closedDeals, closureRate: totalDeals > 0 ? ((closedDeals / totalDeals) * 100).toFixed(2) : 0 },
      policies: { total: totalPolicies, active: activePolicies },
      commissions: { total: totalCommissions, paid: paidCommissions, totalRevenue, paidAmount },
      security: { events: securityEvents },
    });
  } catch (error) {
    console.error("Error fetching analytics:", error);
    res.status(500).json({ message: "Failed to fetch analytics" });
  }
});

// Get deals by stage
router.get("/deals-by-stage", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    const stages = await Deal.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$stage",
          count: { $sum: 1 },
        },
      },
    ]);

    const result = {
      lead: 0,
      appointment: 0,
      consultation: 0,
      proposal: 0,
      closed: 0,
    };

    stages.forEach((stage: any) => {
      if (stage._id in result) {
        result[stage._id as keyof typeof result] = stage.count;
      }
    });

    const pieData = Object.entries(result).map(([name, value]) => ({ name, value }));
    res.json(pieData);
  } catch (error) {
    console.error("Error fetching deals by stage:", error);
    res.status(500).json({ message: "Failed to fetch deals by stage" });
  }
});

// Get policies by type
router.get("/policies-by-type", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    const types = await Policy.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$type",
          count: { $sum: 1 },
        },
      },
    ]);

    const pieData = types.map((type: any) => ({ name: type._id, value: type.count }));
    res.json(pieData);
  } catch (error) {
    console.error("Error fetching policies by type:", error);
    res.status(500).json({ message: "Failed to fetch policies by type" });
  }
});

// Get monthly commission trend
router.get("/commission-trend", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    const commissions = await Commission.find({ userId }).sort({ createdAt: 1 });

    // Group by month
    const monthlyData: Record<string, number> = {};
    commissions.forEach((c: any) => {
      const date = new Date(c.createdAt);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      monthlyData[monthKey] = (monthlyData[monthKey] || 0) + (c.amount || 0);
    });

    const chartData = Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({
        month,
        amount: parseInt(amount.toString()),
      }));

    res.json(chartData);
  } catch (error) {
    console.error("Error fetching commission trend:", error);
    res.status(500).json({ message: "Failed to fetch commission trend" });
  }
});

// Get top clients by revenue
router.get("/top-clients", async (req: Request, res: Response) => {
  try {
    const userId = (req as AuthRequest).user?.id;

    const topClients = await Commission.aggregate([
      { $match: { userId } },
      {
        $group: {
          _id: "$clientName",
          totalAmount: { $sum: "$amount" },
          policyCount: { $sum: 1 },
        },
      },
      { $sort: { totalAmount: -1 } },
      { $limit: 5 },
    ]);

    const result = topClients.map((client: any) => ({
      name: client._id,
      amount: Math.round(client.totalAmount || 0),
      policies: client.policyCount,
    }));

    res.json(result);
  } catch (error) {
    console.error("Error fetching top clients:", error);
    res.status(500).json({ message: "Failed to fetch top clients" });
  }
});

export default router;
