import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cleanEventQuery, pastLimit } from "../src/lib/event-query";
import { typeLabel } from "../src/lib/event-types";
import { countdown, formatDate, fromDhakaInputs, hoursLabel, toDhakaInputs } from "../src/lib/format";
import { buildIcs } from "../src/lib/ics";
import { passwordRule } from "../src/lib/schemas";
import type { UthonEvent } from "../src/lib/types";

const HOUR = 3600e3;

describe("countdown", () => {
  const now = Date.parse("2026-12-20T04:00:00Z");

  it("counts minutes in the last hour", () => {
    assert.equal(countdown(new Date(now + 20 * 60e3), now), "In 20 min");
  });

  it("names today, tomorrow and the days after", () => {
    assert.equal(countdown(new Date(now + 5 * HOUR), now), "Today");
    assert.equal(countdown(new Date(now + 24 * HOUR), now), "Tomorrow");
    assert.equal(countdown(new Date(now + 3 * 24 * HOUR), now), "In 3 days");
    assert.equal(countdown(new Date(now + 10 * 24 * HOUR), now), "Next week");
    assert.equal(countdown(new Date(now + 21 * 24 * HOUR), now), "In 3 weeks");
  });

  it("says happening now while the event runs, then finished", () => {
    const start = new Date(now - HOUR);
    assert.equal(countdown(start, now, 3), "Happening now");
    assert.equal(countdown(start, now, 0.5), "Finished");
  });
});

describe("hours", () => {
  it("are written the way people say them", () => {
    assert.equal(hoursLabel(0.5), "30 min");
    assert.equal(hoursLabel(1), "1 hour");
    assert.equal(hoursLabel(2.5), "2.5 hours");
    assert.equal(hoursLabel(3), "3 hours");
  });
});

describe("Dhaka time", () => {
  it("shows dates in Dhaka, not in the computer's time zone", () => {
    assert.match(formatDate("2026-12-20T19:00:00Z"), /21 Dec 2026/);
  });

  it("turns form inputs into a moment and back", () => {
    const moment = fromDhakaInputs("2026-12-25", "09:30");
    assert.equal(moment.toISOString(), "2026-12-25T03:30:00.000Z");
    assert.deepEqual(toDhakaInputs(moment), { date: "2026-12-25", time: "09:30" });
  });
});

describe("event search filters", () => {
  it("keep known values and drop the rest", () => {
    const query = cleanEventQuery(
      { search: "  blankets ", type: "Cleanup", division: "Atlantis", sort: "random" },
      ["soonest", "latest", "newest"],
    );
    assert.equal(query.toString(), "search=blankets&type=Cleanup");
  });

  it("limit past events to between 24 and 120", () => {
    assert.equal(pastLimit(undefined), 24);
    assert.equal(pastLimit("10"), 24);
    assert.equal(pastLimit("48"), 48);
    assert.equal(pastLimit("500"), 120);
    assert.equal(pastLimit("abc"), 24);
  });
});

describe("passwords", () => {
  it("need 6 characters with an uppercase and a lowercase letter", () => {
    assert.ok(passwordRule.safeParse("Secret1").success);
    assert.ok(!passwordRule.safeParse("secret1").success);
    assert.ok(!passwordRule.safeParse("SECRET1").success);
    assert.ok(!passwordRule.safeParse("Ab1").success);
  });
});

describe("event types", () => {
  it("show the organiser's own name for Other", () => {
    assert.equal(typeLabel({ type: "Other", customType: "Animal Welfare" }), "Animal Welfare");
    assert.equal(typeLabel({ type: "Cleanup", customType: "ignored" }), "Cleanup");
  });
});

describe("calendar invites", () => {
  const event = {
    _id: "abc123",
    title: "Blankets, tea and talk",
    eventDate: "2026-12-25T03:30:00.000Z",
    durationHours: 2,
    location: { area: "Mirpur 10", district: "Dhaka" },
    organizer: { name: "Campus Care Club" },
    itemsToBring: ["Gloves"],
  } as unknown as UthonEvent;
  const ics = buildIcs(event, { meetingPoint: "Gate 2", plan: { travel: "Rickshaw", leaveAt: "08:30" }, url: "https://uthon.app/e/abc123" });

  it("use the event's start and end in UTC", () => {
    assert.match(ics, /DTSTART:20261225T033000Z/);
    assert.match(ics, /DTEND:20261225T053000Z/);
  });

  it("escape commas and include the meeting point", () => {
    assert.match(ics, /SUMMARY:Blankets\\, tea and talk/);
    assert.match(ics, /LOCATION:Gate 2\\, Mirpur 10\\, Dhaka/);
  });

  it("remind a day before and two hours before, with Windows line endings", () => {
    assert.equal(ics.match(/BEGIN:VALARM/g)?.length, 2);
    assert.match(ics, /TRIGGER:-P1D/);
    assert.match(ics, /TRIGGER:-PT2H/);
    assert.ok(ics.includes("\r\n"));
  });
});
