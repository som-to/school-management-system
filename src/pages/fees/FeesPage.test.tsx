import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { renderApp } from "@/test/renderApp";
import { API, http, ok, server } from "@/test/server";

const fee = {
  id: "fee-1",
  studentId: "student-1",
  studentName: "Chinedu Eze",
  feeType: "Tuition Fee",
  amount: 50000,
  discount: 0,
  fine: 0,
  paidAmount: 10000,
  balance: 40000,
  status: "partial",
  dueDate: "2026-01-31T00:00:00.000Z",
  academicYear: "2025/2026",
  term: "Term 1",
  createdAt: "2026-01-01T00:00:00.000Z",
};

const listFees = http.get(`${API}/fees`, () => ok([fee], { page: 1, limit: 10, total: 1, totalPages: 1 }));

describe("fees page", () => {
  it("shows students their fees without the admin tools", async () => {
    // Only the fee list is answered: asking for the school's totals would fail the test.
    server.use(listFees);
    renderApp("/fees", "student");
    expect(await screen.findByText("Tuition Fee")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Create Fee" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Record payment" })).not.toBeInTheDocument();
    expect(screen.queryByText("Total Collected")).not.toBeInTheDocument();
  });

  it("lets an admin record a payment, but not more than the balance", async () => {
    let sent: unknown;
    server.use(
      listFees,
      http.get(`${API}/classes`, () => ok([])),
      http.get(`${API}/fees/summary`, () =>
        ok({ totalCollected: 10000, totalPending: 40000, totalOverdue: 0, totalWaived: 0, paidCount: 0, pendingCount: 1, overdueCount: 0 }),
      ),
      http.post(`${API}/fees/fee-1/pay`, async ({ request }) => {
        sent = await request.json();
        return ok({ id: "payment-1" });
      }),
    );
    const user = renderApp("/fees", "admin");
    await user.click(await screen.findByRole("button", { name: "Record payment" }));

    const amount = screen.getByLabelText("Payment Amount (₦)");
    const save = screen.getByRole("button", { name: "Record Payment" });
    await user.type(amount, "40001");
    await user.click(save);
    expect(screen.getByText("Amount cannot exceed the balance of ₦40,000.00")).toBeInTheDocument();
    expect(sent).toBeUndefined();

    await user.clear(amount);
    await user.type(amount, "15000");
    await user.click(save);
    expect(await screen.findByText("Payment of ₦15,000.00 recorded.")).toBeInTheDocument();
    expect(sent).toEqual({ amount: 15000, paymentMode: "cash" });
  });
});
