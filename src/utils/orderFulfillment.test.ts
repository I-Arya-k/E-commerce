import { describe, expect, it } from "vitest";
import { computeOrderDates, getOrderFulfillmentSchedule } from "./orderFulfillment";

describe("orderFulfillment", () => {
  it("starts in Pending with 5 stages matching the backend status workflow", () => {
    const createdAt = "2026-12-25T10:00:00.000Z";
    const { shipDate } = computeOrderDates(createdAt, 4.5);

    expect(new Date(shipDate).toISOString()).toBe("2026-12-26T10:00:00.000Z");

    const schedule = getOrderFulfillmentSchedule({
      createdAt,
      status: "pending",
      shipDate,
      deliveryLocation: {
        label: "Lalitpur",
        lat: 27.6644,
        lng: 85.3188,
        distanceKm: 4.5,
      },
    });

    expect(schedule.currentStageLabel).toBe("Pending");
    expect(schedule.stages.map((s) => `${s.label}:${s.status}`)).toEqual([
      "Order Placed:completed",
      "Pending:current",
      "Processing:upcoming",
      "Shipped:upcoming",
      "Delivered:upcoming",
    ]);
  });

  it("transitions cleanly through Confirmed, Processing, Shipped, Delivered, and Cancelled", () => {
    const createdAt = "2026-12-25T10:00:00.000Z";
    const { shipDate } = computeOrderDates(createdAt, 145);

    expect(new Date(shipDate).toISOString()).toBe("2026-12-27T10:00:00.000Z");

    const confirmed = getOrderFulfillmentSchedule({
      createdAt,
      status: "confirmed",
      shipDate,
    });
    expect(confirmed.currentStageLabel).toBe("Confirmed");
    expect(confirmed.stages.map((s) => `${s.label}:${s.status}`)).toEqual([
      "Order Placed:completed",
      "Confirmed:completed",
      "Processing:current",
      "Shipped:upcoming",
      "Delivered:upcoming",
    ]);

    const shipped = getOrderFulfillmentSchedule({
      createdAt,
      status: "shipped",
      shipDate,
      shippedAt: "2026-12-27T12:00:00.000Z",
    });
    expect(shipped.currentStageLabel).toBe("Shipped");
    expect(shipped.stages[3].status).toBe("completed");
    expect(shipped.stages[4].status).toBe("current");

    const delivered = getOrderFulfillmentSchedule({
      createdAt,
      status: "delivered",
      shipDate,
    });
    expect(delivered.currentStageLabel).toBe("Delivered");
    expect(delivered.stages.every((s) => s.status === "completed")).toBe(true);

    const cancelled = getOrderFulfillmentSchedule({
      createdAt,
      status: "cancelled",
      rejectionReason: "Out of delivery area",
      shipDate,
    });
    expect(cancelled.currentStageLabel).toBe("Cancelled");
    expect(cancelled.stages[1].status).toBe("rejected");
    expect(cancelled.stages[1].detail).toBe("Out of delivery area");
  });
});
