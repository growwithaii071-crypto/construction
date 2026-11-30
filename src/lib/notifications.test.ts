import { describe, expect, it } from "vitest";
import { collapseDuplicateNotifications } from "@/lib/notifications";

describe("collapseDuplicateNotifications (TC-033 / NOT-001)", () => {
  it("keeps one card per eventKey", () => {
    const items = [
      {
        id: "1",
        title: "Request accepted — pay to start",
        link: "/customer/requests/a/pay",
        eventKey: "service_request:a:ACCEPTED",
        createdAt: "2026-11-26T17:59:15Z",
        isRead: false,
      },
      {
        id: "2",
        title: "Request accepted — pay to start",
        link: "/customer/requests/a/pay",
        eventKey: "service_request:a:ACCEPTED",
        createdAt: "2026-11-26T17:57:17Z",
        isRead: false,
      },
    ];
    expect(collapseDuplicateNotifications(items)).toHaveLength(1);
    expect(collapseDuplicateNotifications(items)[0]?.id).toBe("1");
  });

  it("collapses legacy rows by title+link when eventKey missing", () => {
    const items = [
      {
        id: "n1",
        title: "Request accepted — pay to start",
        link: "/pay",
        eventKey: null,
        createdAt: new Date(),
        isRead: true,
      },
      {
        id: "n2",
        title: "Request accepted — pay to start",
        link: "/pay",
        eventKey: null,
        createdAt: new Date(),
        isRead: false,
      },
      {
        id: "n3",
        title: "New message",
        link: "/messages/1",
        eventKey: null,
        createdAt: new Date(),
        isRead: false,
      },
    ];
    const out = collapseDuplicateNotifications(items);
    expect(out.map((i) => i.id)).toEqual(["n1", "n3"]);
  });
});
