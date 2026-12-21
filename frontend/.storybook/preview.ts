import type { Preview } from "@storybook/nextjs";
import { Geist, Geist_Mono } from "next/font/google";
import React from "react";
import "../src/app/globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

const preview: Preview = {
  parameters: {
    backgrounds: {
      default: "verdigris",
      values: [{ name: "verdigris", value: "#11131a" }],
    },
    layout: "padded",
    a11y: { test: "todo" },
  },
  decorators: [
    (Story) =>
      React.createElement(
        "div",
        {
          className: `${geistSans.variable} ${geistMono.variable} bg-background text-foreground font-sans min-h-[200px] p-4`,
        },
        React.createElement(Story)
      ),
  ],
};

export default preview;
