import { expect, it } from "vitest"
import cases from "../../../engine/tests/part_names.json"
import { partInside, partWords, sizeName } from "./partNames"

it("says a part's file name in plain words", () => {
  expect(Object.fromEntries(Object.keys(cases).map((name) => [name, partWords(name)]))).toEqual(cases)
  expect(["holder_calipers", "usb_hub_mount", "wifi_box"].map(partInside)).toEqual(["holder calipers", "USB hub mount", "Wi-Fi box"])
  expect(["hook_utility", "Tall, 2 mm", "tall"].map(sizeName)).toEqual(["Hook utility", "Tall, 2 mm", "tall"])
})
