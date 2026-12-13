/* Payload admin route group — pass-through layout; the root layout owns html/body. */
import config from "@payload-config";
import "@payloadcms/next/css";
import { handleServerFunctions } from "@payloadcms/next/layouts";
import type { ServerFunctionClient } from "payload";
import React from "react";
import { importMap } from "./admin/importMap";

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

const Layout = ({ children }: Args) => <>{children}</>;

export default Layout;