
import test from "node:test";
import assert from "node:assert/strict";
import {
  isValidEmail,
  isValidDocumentInput
} from "./validation.js";

test("accepts a valid email", () => {
  assert.equal(isValidEmail("test@example.com"), true);
});

test("rejects an invalid email", () => {
  assert.equal(isValidEmail("wrong-email"), false);
});

test("accepts valid document details", () => {
  assert.equal(
    isValidDocumentInput({
      title: "My Document",
      owner: "noor@example.com"
    }),
    true
  );
});

test("rejects an empty document title", () => {
  assert.equal(
    isValidDocumentInput({
      title: " ",
      owner: "noor@example.com"
    }),
    false
  );
});
