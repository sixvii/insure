import express, { Request, Response } from "express";
import { Carrier } from "../models/Carrier";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();

router.use(authenticateToken);

// Get all carriers
router.get("/", async (req: Request, res: Response) => {
  try {
    const carriers = await Carrier.find().sort({ createdAt: -1 });
    res.json(carriers);
  } catch (error) {
    console.error("Error fetching carriers:", error);
    res.status(500).json({ message: "Failed to fetch carriers" });
  }
});

// Get single carrier
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const carrier = await Carrier.findById(req.params.id);
    if (!carrier) {
      return res.status(404).json({ message: "Carrier not found" });
    }
    res.json(carrier);
  } catch (error) {
    console.error("Error fetching carrier:", error);
    res.status(500).json({ message: "Failed to fetch carrier" });
  }
});

// Create new carrier
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, productsAvailable, commissionsRate, contact, phone, email, website, notes, status } = req.body;

    if (!name) {
      return res.status(400).json({ message: "Carrier name is required" });
    }

    const existingCarrier = await Carrier.findOne({ name });
    if (existingCarrier) {
      return res.status(400).json({ message: "Carrier with this name already exists" });
    }

    const carrier = new Carrier({
      name,
      productsAvailable: productsAvailable || 0,
      commissionsRate,
      contact,
      phone,
      email,
      website,
      notes,
      status: status || "active",
    });

    await carrier.save();
    res.status(201).json(carrier);
  } catch (error) {
    console.error("Error creating carrier:", error);
    res.status(500).json({ message: "Failed to create carrier" });
  }
});

// Update carrier
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { name, productsAvailable, commissionsRate, contact, phone, email, website, notes, status } = req.body;
    const carrier = await Carrier.findById(req.params.id);

    if (!carrier) {
      return res.status(404).json({ message: "Carrier not found" });
    }

    if (name && name !== carrier.name) {
      const existingCarrier = await Carrier.findOne({ name });
      if (existingCarrier) {
        return res.status(400).json({ message: "Carrier with this name already exists" });
      }
    }

    if (name) carrier.name = name;
    if (productsAvailable !== undefined) carrier.productsAvailable = productsAvailable;
    if (commissionsRate !== undefined) carrier.commissionsRate = commissionsRate;
    if (contact !== undefined) carrier.contact = contact;
    if (phone !== undefined) carrier.phone = phone;
    if (email !== undefined) carrier.email = email;
    if (website !== undefined) carrier.website = website;
    if (notes !== undefined) carrier.notes = notes;
    if (status) carrier.status = status;

    await carrier.save();
    res.json(carrier);
  } catch (error) {
    console.error("Error updating carrier:", error);
    res.status(500).json({ message: "Failed to update carrier" });
  }
});

// Delete carrier
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const carrier = await Carrier.findByIdAndDelete(req.params.id);

    if (!carrier) {
      return res.status(404).json({ message: "Carrier not found" });
    }

    res.json({ message: "Carrier deleted successfully" });
  } catch (error) {
    console.error("Error deleting carrier:", error);
    res.status(500).json({ message: "Failed to delete carrier" });
  }
});

export default router;
