import test from "node:test";
import assert from "node:assert/strict";

import { buildReviewListItemModel } from "../src/data/review-list.model.js";

const carId = "1797934073.915023-ytld8e";
const personId = "1797934089.654585-e36me9";
const car = {
  id: carId,
  camera: "camera",
  label: "car",
  start_time: 1797934073.915023,
  end_time: 1797934075.511138,
  zones: [],
  has_clip: true,
  has_snapshot: true,
};
const person = {
  id: personId,
  camera: "camera",
  label: "person",
  start_time: 1797934089.654585,
  end_time: 1797934092.929708,
  zones: ["maison"],
  has_clip: true,
  has_snapshot: true,
};
const events = new Map([
  [carId, car],
  [personId, person],
]);

const buildModel = (review) =>
  buildReviewListItemModel(review, {
    cap: (value) => String(value).replace(/^./, (letter) => letter.toUpperCase()),
    icons: { star: "*", starO: "☆", download: "↓", snapshot: "▣", clock: "◷", calendar: "▦", pin: "⌖" },
    labelColor: () => "blue",
    resolveSourceEvent: () => person,
    resolveSourceEventId: () => personId,
    findEventById: (id) => events.get(id) || null,
    media: (id, file) => `/api/events/${id}/${file}`,
    durationLabel: (event) => Math.round(event.end_time - event.start_time),
    formatTime: (timestamp) => String(timestamp),
    formatDay: (timestamp) => `day:${timestamp}`,
    showDownloadButtons: false,
    showFavoriteButton: false,
    t: (key) => key,
  });

test("alert review row presents only objects inside the Review alert zone and uses that event media", () => {
  const model = buildModel({
    id: "review-11-07",
    camera: "camera",
    severity: "alert",
    start_time: 1797934074.114637,
    end_time: 1797934091.104729,
    data: {
      zones: ["maison"],
      objects: ["car", "person"],
      detections: [carId, personId],
    },
  });

  assert.deepEqual(model.objectTags.map((tag) => tag.text), ["Person"]);
  assert.equal(model.firstDet, personId);
  assert.equal(model.thumbSrc, `/api/events/${personId}/thumbnail.jpg`);
  assert.equal(model.duration, 3);
  assert.equal(model.startTime, person.start_time);
  assert.equal(model.zone, "maison");
});

test("alert review row preserves all Review objects when no hydrated zone match exists", () => {
  const model = buildModel({
    id: "review-no-hydrated-zone-match",
    camera: "camera",
    severity: "alert",
    start_time: 20000,
    end_time: 20020,
    data: {
      zones: ["maison"],
      objects: ["car", "person"],
      detections: ["20005.250-unhydrated"],
    },
  });

  assert.deepEqual(model.objectTags.map((tag) => tag.text), ["Car", "Person"]);
});
