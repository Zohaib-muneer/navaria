"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { z } from "zod";
import { STORE_INFO, STORE_LOCATIONS } from "@/data/products";
import { StoreLocationSchema, type StoreLocation } from "@/lib/schemas";

export interface PublicStorefrontConfig {
  brandName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  supportHours: string;
  locations: StoreLocation[];
}

const defaultConfig: PublicStorefrontConfig = {
  brandName: STORE_INFO.brandName,
  tagline: STORE_INFO.tagline,
  supportEmail: STORE_INFO.email,
  supportPhone: STORE_INFO.whatsapp,
  supportHours: STORE_INFO.supportHours,
  locations: STORE_LOCATIONS,
};

const StorefrontConfigContext = createContext(defaultConfig);
const PublicConfigResponseSchema = z.object({
  settings: z
    .object({
      brandName: z.string(),
      tagline: z.string(),
      supportEmail: z.string(),
      supportPhone: z.string(),
      supportHours: z.string(),
      locations: z.array(StoreLocationSchema),
    })
    .nullable(),
});

export function StorefrontConfigProvider({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [config, setConfig] = useState(defaultConfig);

  useEffect(() => {
    let active = true;

    async function loadConfig() {
      try {
        const response = await fetch("/api/storefront/config");
        if (!response.ok) {
          throw new Error(`Storefront config request failed (${response.status}).`);
        }
        const { settings } = PublicConfigResponseSchema.parse(await response.json());
        if (!settings) return;

        if (active) {
          setConfig({
            brandName: settings.brandName,
            tagline: settings.tagline,
            supportEmail: settings.supportEmail,
            supportPhone: settings.supportPhone,
            supportHours: settings.supportHours,
            locations: settings.locations,
          });
        }
      } catch (error) {
        console.error("Unable to load public storefront settings.", error);
      }
    }

    void loadConfig();
    const refresh = () => void loadConfig();
    window.addEventListener("navaria:storefront-config-updated", refresh);
    return () => {
      active = false;
      window.removeEventListener("navaria:storefront-config-updated", refresh);
    };
  }, []);

  return (
    <StorefrontConfigContext.Provider value={config}>
      {children}
    </StorefrontConfigContext.Provider>
  );
}

export function useStorefrontConfig() {
  return useContext(StorefrontConfigContext);
}
