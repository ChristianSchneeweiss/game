import type { EncounterId } from "./encounter-presentation";

type Stone = {
  stone: string;
  alternate: string;
  light: string;
  rim: string;
  trim: string;
  accent: string;
};

export const arenaPalette = {
  court: {
    stone: "#778595",
    alternate: "#6d7889",
    light: "#ffcd80",
    rim: "#82cdff",
    trim: "#d99845",
    accent: "#a5233d",
  },
  forest: {
    stone: "#687f62",
    alternate: "#60765b",
    light: "#d7ff70",
    rim: "#74eabb",
    trim: "#c28f3b",
    accent: "#76ac29",
  },
  crypt: {
    stone: "#837e94",
    alternate: "#737287",
    light: "#62ffd5",
    rim: "#ba8fff",
    trim: "#bda783",
    accent: "#6c3aaa",
  },
  ashen: {
    stone: "#976656",
    alternate: "#855c51",
    light: "#ff6716",
    rim: "#ff9050",
    trim: "#eb8739",
    accent: "#e43a19",
  },
  storm: {
    stone: "#637ca0",
    alternate: "#52698e",
    light: "#9adfff",
    rim: "#9eacff",
    trim: "#e1ddc2",
    accent: "#6741d1",
  },
  tides: {
    stone: "#5c8a8b",
    alternate: "#4d777a",
    light: "#48ffe5",
    rim: "#54e4ff",
    trim: "#e7c56d",
    accent: "#ef6353",
  },
} satisfies Record<EncounterId, Stone>;
