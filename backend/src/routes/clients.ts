import { Router } from "express";
import { Client } from "../models/Client";
import { SecurityEvent } from "../models/SecurityEvent";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

// Get all clients for authenticated user
router.get("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const clients = await Client.find({ assignedTo: req.user?.id }).populate("assignedTo", "name email").sort({ createdAt: -1 });
    
    const clientsList = clients.map((client) => ({
      id: client._id.toString(),
      name: client.name,
      email: client.email || "",
      phone: client.phone || "",
      type: client.type,
      status: client.status,
      assignedTo: client.assignedTo ? {
        id: (client.assignedTo as any)._id.toString(),
        name: (client.assignedTo as any).name,
        email: (client.assignedTo as any).email,
      } : null,
      createdAt: client.createdAt,
    }));

    return res.json(clientsList);
  } catch (error) {
    console.error("Error fetching clients:", error);
    return res.status(500).json({ message: "Failed to fetch clients" });
  }
});

// Create new client
router.post("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { name, email, phone, type } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Client name is required" });
    }

    const client = await Client.create({
      name: name.trim(),
      email: email?.trim() || undefined,
      phone: phone?.trim() || undefined,
      type: type || "individual",
      status: "active",
      assignedTo: req.user?.id,
    });

    await SecurityEvent.create({
      title: `New client created: ${client.name}`,
      severity: "info",
    });

    return res.status(201).json({
      id: client._id.toString(),
      name: client.name,
      email: client.email || "",
      phone: client.phone || "",
      type: client.type,
      status: client.status,
      createdAt: client.createdAt,
    });
  } catch (error) {
    console.error("Error creating client:", error);
    return res.status(500).json({ message: "Failed to create client" });
  }
});

// Update client
router.put("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, type, status } = req.body;

    const client = await Client.findById(id);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    // Verify ownership
    if (client.assignedTo?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to update this client" });
    }

    if (name) client.name = name.trim();
    if (email !== undefined) client.email = email?.trim();
    if (phone !== undefined) client.phone = phone?.trim();
    if (type) client.type = type;
    if (status) client.status = status;

    await client.save();

    await SecurityEvent.create({
      title: `Client updated: ${client.name}`,
      severity: "info",
    });

    return res.json({
      id: client._id.toString(),
      name: client.name,
      email: client.email || "",
      phone: client.phone || "",
      type: client.type,
      status: client.status,
    });
  } catch (error) {
    console.error("Error updating client:", error);
    return res.status(500).json({ message: "Failed to update client" });
  }
});

// Delete client
router.delete("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const client = await Client.findById(id);
    if (!client) {
      return res.status(404).json({ message: "Client not found" });
    }

    // Verify ownership
    if (client.assignedTo?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to delete this client" });
    }

    const clientName = client.name;
    await Client.findByIdAndDelete(id);

    await SecurityEvent.create({
      title: `Client deleted: ${clientName}`,
      severity: "warning",
    });

    return res.json({ message: "Client deleted successfully" });
  } catch (error) {
    console.error("Error deleting client:", error);
    return res.status(500).json({ message: "Failed to delete client" });
  }
});

export default router;
