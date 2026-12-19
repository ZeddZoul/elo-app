// The photos the sample shop starts with, kept in /public/products. Sources and licences are in the README.
// Pictures the owner adds are saved with the rest of the shop (see AppState.pictures).
import type { Picture } from "./types.ts";

const FILES = ["rice", "noodles", "soft-drink", "water", "bread", "soap", "sugar", "milk", "slippers", "charger", "tomato", "eggs", "shirt", "biscuits"];

export const SAMPLE_PICTURES: Picture[] = FILES.map((id) => ({ id, src: `/products/${id}.jpg` }));

/** Used for a product with no picture. It shows a box icon. */
export const NO_PIC = "box";
