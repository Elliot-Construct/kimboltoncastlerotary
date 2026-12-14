/** Payload admin route group — pass-through layout; Payload's RootLayout owns html/body. */
import config from "@payload-config";
import "@payloadcms/next/css";
import "../globals.css";
import { RootLayout, handleServerFunctions } from "@payloadcms/next/layouts";
import type { ServerFunctionClient } from "payload";
import { Open_Sans } from "next/font/google";
import React from "react";
import { importMap } from "./admin/importMap";

const openSans = Open_Sans({
  variable: "--font-open-sans",
  subsets: ["latin"],
  display: "swap",
});

export const generateViewport = () => ({
  themeColor: "#2F4481",
});

export const serverFunction: ServerFunctionClient = async function (args) {
  "use server";
  return handleServerFunctions({
    ...args,
    config,
    importMap,
  });
};

type Args = {
  children: React.ReactNode;
};

const Layout = ({ children }: Args) => (
  <RootLayout
    config={config}
    importMap={importMap}
    serverFunction={serverFunction}
    htmlProps={{ className: openSans.variable }}
  >
    {children}
  </RootLayout>
);

export default Layout;