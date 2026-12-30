import { defaultWinterTheme, isWinterActive, validateWinterTheme } from "./winter-theme";

test("fills in defaults and limits values to the slider ranges", () => {
  expect(validateWinterTheme(undefined)).toEqual(defaultWinterTheme);
  expect(validateWinterTheme({ schedule: "nope", speed: 9999, wind: -500, amount: "lots", photoCap: false }))
    .toEqual({ ...defaultWinterTheme, speed: 300, wind: -60, photoCap: false });
});

test("runs from December to February unless always on or off", () => {
  const january = new Date(2027, 0, 10);
  const july = new Date(2027, 6, 10);
  expect(isWinterActive("winter", january)).toBe(true);
  expect(isWinterActive("winter", july)).toBe(false);
  expect(isWinterActive("always", july)).toBe(true);
  expect(isWinterActive("off", january)).toBe(false);
});
