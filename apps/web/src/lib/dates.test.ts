import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addDays, ageOn, dayOf, longDay, timeOf } from './dates.ts';

test('times are shown in the clinic\'s time zone, in winter and summer', () => {
  assert.equal(timeOf('2027-01-07T10:20:00Z', 'Europe/London'), '10:20');
  assert.equal(timeOf('2027-07-07T09:20:00Z', 'Europe/London'), '10:20');
});

test('an instant late in the UTC day belongs to the next day in British Summer Time', () => {
  assert.equal(dayOf('2027-07-06T23:30:00Z', 'Europe/London'), '2027-07-07');
});

test('days are named and moved without drifting', () => {
  assert.equal(longDay('2027-01-07'), 'Thursday 7 January');
  assert.equal(addDays('2027-03-27', 2), '2027-03-29');
  assert.equal(addDays('2027-01-01', -1), '2026-12-31');
});

test('age changes on the birthday, not before', () => {
  assert.equal(ageOn('2027-03-11', '1992-03-12'), 34);
  assert.equal(ageOn('2027-03-12', '1992-03-12'), 35);
});
