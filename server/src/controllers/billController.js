import Bill from "../models/Bill.js";
import { formatIstDate, istToday, parseDateOnly } from "../utils/date.js";
import { createRecurrenceAnchor, getNextDueDate } from "../utils/nextDueDate.js";

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function normalizeBillInput(body) {
  const input = {};
  for (const field of ["name", "amount", "category", "dueDate", "frequency"]) {
    if (Object.hasOwn(body, field)) {
      input[field] = body[field];
    }
  }
  if (Object.hasOwn(input, "dueDate")) {
    input.dueDate = parseDateOnly(input.dueDate);
  }
  if (input.dueDate && input.frequency) {
    input.recurrenceAnchor = createRecurrenceAnchor(input.dueDate, input.frequency);
  }
  delete input.paymentHistory;
  delete input.status;
  return input;
}

export const listBills = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.query.status !== undefined) {
    if (!["active", "paid"].includes(req.query.status)) {
      return res.status(400).json({ error: "status must be active or paid" });
    }
    filter.status = req.query.status;
  }
  if (req.query.category !== undefined) {
    filter.category = req.query.category;
  }
  const bills = await Bill.find(filter).sort({ dueDate: 1 });
  res.json(bills);
});

export const createBill = asyncHandler(async (req, res) => {
  const input = normalizeBillInput(req.body);
  const bill = await Bill.create(input);
  res.status(201).json(bill);
});

export const getBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  if (!bill) {
    return res.status(404).json({ error: "Bill not found" });
  }
  res.json(bill);
});

export const updateBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  if (!bill) {
    return res.status(404).json({ error: "Bill not found" });
  }

  const updates = normalizeBillInput(req.body);
  if (Object.hasOwn(req.body, "dueDate") || Object.hasOwn(req.body, "frequency")) {
    const effectiveDate = updates.dueDate || bill.dueDate;
    const effectiveFrequency = updates.frequency || bill.frequency;
    updates.recurrenceAnchor = createRecurrenceAnchor(effectiveDate, effectiveFrequency);
  }
  for (const [key, value] of Object.entries(updates)) {
    if (!["recurrenceAnchor", "_id", "createdAt", "updatedAt"].includes(key)) {
      bill.set(key, value);
    }
  }
  if (updates.recurrenceAnchor) {
    bill.recurrenceAnchor = updates.recurrenceAnchor;
  }
  await bill.save();
  res.json(bill);
});

export const deleteBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findByIdAndDelete(req.params.id);
  if (!bill) {
    return res.status(404).json({ error: "Bill not found" });
  }
  res.status(204).end();
});

export const payBill = asyncHandler(async (req, res) => {
  const bill = await Bill.findById(req.params.id);
  if (!bill) {
    return res.status(404).json({ error: "Bill not found" });
  }
  if (bill.frequency === "one-time" && bill.status === "paid") {
    return res.status(409).json({ error: "This one-time bill has already been paid" });
  }

  const paidAt = new Date();
  const paidDueDate = bill.dueDate;
  bill.paymentHistory.push({
    amount: bill.amount,
    paidAt,
    dueDate: paidDueDate,
  });
  if (bill.frequency === "one-time") {
    bill.status = "paid";
  } else {
    bill.dueDate = getNextDueDate(bill.dueDate, bill.frequency, bill.recurrenceAnchor);
    bill.status = "active";
  }
  await bill.save();
  res.json({
    bill,
    payment: {
      amount: bill.amount,
      paidAt,
      paidAtIst: formatIstDate(paidAt),
      dueDate: formatIstDate(paidDueDate),
    },
  });
});
