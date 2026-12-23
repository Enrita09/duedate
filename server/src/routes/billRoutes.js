import { Router } from "express";
import {
  createBill,
  deleteBill,
  getBill,
  listBills,
  payBill,
  updateBill,
} from "../controllers/billController.js";

const router = Router();

router.route("/").get(listBills).post(createBill);
router.route("/:id").get(getBill).put(updateBill).delete(deleteBill);
router.post("/:id/pay", payBill);

export default router;
