import { expect, it } from "vitest";

import { themes } from "@/constants/themes";

it("uses the GitHub Dark contribution palette", () => {
  expect(themes.dark.colors).toMatchObject({
    contributeEmpty: "#161B22",
    contributeL1: "#003820",
    contributeL2: "#00602D",
    contributeL3: "#10983D",
    contributeL4: "#27D545",
  });
});

it("uses the Dracula palette with a distinct backdrop for empty contribution cells", () => {
  expect(themes.dracula.colors).toMatchObject({
    background: "#181818",
    contributeEmpty: "#282A36",
    contributeL1: "#44475A",
    contributeL2: "#6272A4",
    contributeL3: "#BD93F9",
    contributeL4: "#FF79C6",
  });
});
