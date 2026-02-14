import { Router } from "express";
import { Appointment } from "../models/Appointment";
import { SecurityEvent } from "../models/SecurityEvent";
import { authenticateToken, AuthRequest } from "../middleware/auth";

const router = Router();

// Get all appointments for authenticated user
router.get("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user?.id })
      .populate("clientId", "name email")
      .populate("userId", "name email")
      .sort({ date: 1, time: 1 });
    
    const appointmentsList = appointments.map((appt) => ({
      id: appt._id.toString(),
      clientId: appt.clientId ? (appt.clientId as any)._id.toString() : undefined,
      clientName: appt.clientName,
      userId: appt.userId ? (appt.userId as any)._id.toString() : undefined,
      agent: appt.userId ? (appt.userId as any).name : "Unassigned",
      type: appt.type,
      date: appt.date,
      time: appt.time,
      status: appt.status,
      notes: appt.notes || "",
      createdAt: appt.createdAt,
    }));

    return res.json(appointmentsList);
  } catch (error) {
    console.error("Error fetching appointments:", error);
    return res.status(500).json({ message: "Failed to fetch appointments" });
  }
});

// Create new appointment
router.post("/", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { clientId, clientName, type, date, time, notes } = req.body;

    if (!clientName || !date || !time) {
      return res.status(400).json({ message: "Client name, date, and time are required" });
    }

    const appointment = await Appointment.create({
      clientId: clientId || undefined,
      clientName: clientName.trim(),
      userId: req.user?.id,
      type: type || "consultation",
      date,
      time,
      status: "scheduled",
      notes: notes?.trim() || undefined,
    });

    await SecurityEvent.create({
      title: `New appointment scheduled: ${clientName}`,
      severity: "info",
    });

    return res.status(201).json({
      id: appointment._id.toString(),
      clientName: appointment.clientName,
      type: appointment.type,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
      notes: appointment.notes || "",
    });
  } catch (error) {
    console.error("Error creating appointment:", error);
    return res.status(500).json({ message: "Failed to create appointment" });
  }
});

// Update appointment
router.put("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const { clientName, type, date, time, status, notes } = req.body;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Verify ownership
    if (appointment.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to update this appointment" });
    }

    if (clientName) appointment.clientName = clientName.trim();
    if (type) appointment.type = type;
    if (date) appointment.date = date;
    if (time) appointment.time = time;
    if (status) appointment.status = status;
    if (notes !== undefined) appointment.notes = notes?.trim();

    await appointment.save();

    await SecurityEvent.create({
      title: `Appointment updated: ${appointment.clientName}`,
      severity: "info",
    });

    return res.json({
      id: appointment._id.toString(),
      clientName: appointment.clientName,
      type: appointment.type,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status,
      notes: appointment.notes || "",
    });
  } catch (error) {
    console.error("Error updating appointment:", error);
    return res.status(500).json({ message: "Failed to update appointment" });
  }
});

// Delete appointment
router.delete("/:id", authenticateToken, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    // Verify ownership
    if (appointment.userId?.toString() !== req.user?.id) {
      return res.status(403).json({ message: "Not authorized to delete this appointment" });
    }

    const clientName = appointment.clientName;
    await Appointment.findByIdAndDelete(id);

    await SecurityEvent.create({
      title: `Appointment deleted: ${clientName}`,
      severity: "warning",
    });

    return res.json({ message: "Appointment deleted successfully" });
  } catch (error) {
    console.error("Error deleting appointment:", error);
    return res.status(500).json({ message: "Failed to delete appointment" });
  }
});

export default router;
