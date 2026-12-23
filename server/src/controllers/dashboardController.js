import Bill from "../models/Bill.js";
import { addCalendarDays, istMonthRange, istToday } from "../utils/date.js";

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

export const getDashboard = asyncHandler(async (_req, res) => {
  const today = istToday();
  const upcomingThrough = addCalendarDays(today, 7);
  const { start, end } = istMonthRange();
  const [upcoming, overdue, payments] = await Promise.all([
    Bill.find({ status: "active", dueDate: { $gte: today, $lt: upcomingThrough } }).sort({
      dueDate: 1,
    }),
    Bill.find({ status: "active", dueDate: { $lt: today } }).sort({ dueDate: 1 }),
    Bill.aggregate([
      { $unwind: "$paymentHistory" },
      { $match: { "paymentHistory.paidAt": { $gte: start, $lt: end } } },
      { $group: { _id: null, total: { $sum: "$paymentHistory.amount" } } },
    ]),
  ]);
  res.json({
    upcoming,
    overdue,
    totalPaidThisMonth: payments[0]?.total ?? 0,
  });
});
