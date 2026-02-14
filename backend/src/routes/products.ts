import express, { Request, Response } from "express";
import { Product } from "../models/Product";
import { authenticateToken } from "../middleware/auth";

const router = express.Router();

router.use(authenticateToken);

// Get all products
router.get("/", async (req: Request, res: Response) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error("Error fetching products:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Get single product
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  } catch (error) {
    console.error("Error fetching product:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
});

// Get products by type
router.get("/by-type/:type", async (req: Request, res: Response) => {
  try {
    const products = await Product.find({ type: req.params.type }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error("Error fetching products by type:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Get products by carrier
router.get("/by-carrier/:carrierName", async (req: Request, res: Response) => {
  try {
    const products = await Product.find({ carrierName: req.params.carrierName }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error("Error fetching products by carrier:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

// Create new product
router.post("/", async (req: Request, res: Response) => {
  try {
    const { name, carrierId, carrierName, type, description, monthlyPremium, annualPremium, commissionRate, coverageDetails, status } =
      req.body;

    if (!name || !carrierName || !type) {
      return res.status(400).json({ message: "Name, carrier, and type are required" });
    }

    const validTypes = ["Life", "Auto", "Health", "Business", "Workers Comp"];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ message: "Invalid product type" });
    }

    const product = new Product({
      name,
      carrierId,
      carrierName,
      type,
      description,
      monthlyPremium,
      annualPremium,
      commissionRate,
      coverageDetails,
      status: status || "active",
    });

    await product.save();
    res.status(201).json(product);
  } catch (error) {
    console.error("Error creating product:", error);
    res.status(500).json({ message: "Failed to create product" });
  }
});

// Update product
router.put("/:id", async (req: Request, res: Response) => {
  try {
    const { name, carrierId, carrierName, type, description, monthlyPremium, annualPremium, commissionRate, coverageDetails, status } =
      req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (name) product.name = name;
    if (carrierId !== undefined) product.carrierId = carrierId;
    if (carrierName) product.carrierName = carrierName;
    if (type) product.type = type;
    if (description !== undefined) product.description = description;
    if (monthlyPremium !== undefined) product.monthlyPremium = monthlyPremium;
    if (annualPremium !== undefined) product.annualPremium = annualPremium;
    if (commissionRate !== undefined) product.commissionRate = commissionRate;
    if (coverageDetails !== undefined) product.coverageDetails = coverageDetails;
    if (status) product.status = status;

    await product.save();
    res.json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    res.status(500).json({ message: "Failed to update product" });
  }
});

// Delete product
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Error deleting product:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
});

export default router;
