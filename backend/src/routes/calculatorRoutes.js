import { Router } from "express";
import { createCalculation, getHistory } from "../controllers/calculatorController.js";

const router = Router();

router.post("/calculate", createCalculation);
router.get("/history", getHistory);

export default router;
