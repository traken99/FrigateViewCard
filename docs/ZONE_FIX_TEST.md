# FrigateViewCard zone-aware alert media test

This branch contains a targeted fix for Frigate Reviews that contain multiple detections from different zones.

## Test bundle

The standalone test bundle is:

`dist/frigate-view-card-zonefix.js`

It registers a separate Lovelace card type:

`custom:frigate-view-card-zonefix`

It does not replace the HACS-installed `custom:frigate-view-card` element.

## Install alongside the existing card

1. Copy the bundle into Home Assistant's `/config/www/` directory as `frigate-view-card-zonefix.js`.
2. In Home Assistant, open **Settings → Dashboards → Resources** and add:
   - URL: `/local/frigate-view-card-zonefix.js`
   - Type: **JavaScript Module**
3. Duplicate the existing Lovelace card and change only its type to:
   `custom:frigate-view-card-zonefix`
4. Keep the original card unchanged for rollback/comparison.

## Expected behavior

When a Review has `data.zones: ["maison"]` and includes a car event with no zones plus a person event with `zones: ["maison"]`, the Alerts row should use the person's event ID, thumbnail, clip, start time and duration and should display the matching `Person` object label. The Clips / Events tab is not filtered or changed, so street detections remain available there.

When Frigate has not hydrated any individual event metadata for that Review, the card falls back to the existing selection and labels instead of hiding detections.

## Validation status

- The generated bundle parses as JavaScript after accounting for the bundle's `import.meta` usage in the validation harness.
- The exact reported API data was exercised against the bundled resolver and row-model logic: the person event was selected, the displayed label was `Person`, the thumbnail used the person's event ID, and the duration/start time came from that event.
- The regression tests are included in the repository.
- The complete `npm test` / browser compatibility suite has not run in GitHub Actions yet; Actions currently reports zero runs. Do not treat this as a full CI pass.
