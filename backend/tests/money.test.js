import { test } from "node:test";
import assert from "node:assert/strict";
import { safeAdd, safeSum } from "../utils/money.js";

test("Adds two valid monetary amounts", () => {
  assert.equal(safeAdd(10000, 5000), 15000);
});

test("Supports negative monetary amounts", () => {
  assert.equal(safeAdd(10000, -3000), 7000);
});

test("Supports zero amounts", () => {
  assert.equal(safeAdd(10000, 0), 10000);
});

test("Supports negative balances", () => {
  assert.equal(safeAdd(-5000, -3000), -8000);
});

test("Calculates total account balance", () => {
  assert.equal(safeSum([10000, 20000, 30000]), 60000);
});

test("Returns zero for an empty array", () => {
  assert.equal(safeSum([]), 0);
});

test("Rejects fractional paise", () => {
  assert.throws(() => safeAdd(100, 12.5), /Invalid monetary amount/);
});

test("Rejects string amounts", () => {
  assert.throws(() => safeAdd(100, "200"), /Invalid monetary amount/);
});

test("Rejects NaN", () => {
  assert.throws(() => safeAdd(100, NaN), /Invalid monetary amount/);
});

test("Supports maximum safe integer", () => {
  assert.equal(safeAdd(Number.MAX_SAFE_INTEGER, 0), Number.MAX_SAFE_INTEGER);
});

test("Rejects positive integer overflow", () => {
  assert.throws(
    () => safeAdd(Number.MAX_SAFE_INTEGER, 1),
    /Financial total exceeds supported limit/,
  );
});

test("Rejects negative integer overflow", () => {
  assert.throws(
    () => safeAdd(Number.MIN_SAFE_INTEGER, -1),
    /Financial total exceeds supported limit/,
  );
});

test("Rejects intermediate precision loss", () => {
  assert.throws(
    () => safeSum([Number.MAX_SAFE_INTEGER, 2, -2]),
    /Financial total exceeds supported limit/,
  );
});

test("Calculates balances containing positive and negative amounts", () => {
  assert.equal(safeSum([10000, -5000, 20000]), 25000);
});
