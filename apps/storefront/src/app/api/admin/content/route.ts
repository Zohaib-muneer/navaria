import { NextResponse } from "next/server";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminStore } from "@/lib/admin-store";
import { requestBackend } from "@/lib/backend-api";
import type { StoreLocation } from "@/lib/schemas";

const StorefrontSettingsSchema = z.object({
  announcement: z.string(),
  brandName: z.string(),
  tagline: z.string(),
  supportEmail: z.string(),
  supportPhone: z.string(),
  supportHours: z.string(),
  freeShippingThreshold: z.number().nonnegative(),
  freeSampleThreshold: z.number().nonnegative(),
  locations: z.array(
    z.object({
      id: z.string(),
      city: z.string(),
      name: z.string(),
      address: z.string(),
      hours: z.string(),
      phone: z.string(),
      services: z.array(z.string()),
      isFlagship: z.boolean(),
    })
  ),
  paymentMethods: z.array(
    z.object({
      id: z.enum(["bank_transfer", "cod"]),
      label: z.string(),
      subtitle: z.string(),
      badge: z.string().optional(),
      feeAmount: z.number().nonnegative(),
      maxOrderTotal: z.number().positive().optional(),
      enabled: z.boolean(),
    })
  ),
});

type StorefrontSettings = z.infer<typeof StorefrontSettingsSchema>;

function getDefaultSettings(): StorefrontSettings {
  const defaults = getAdminStore();
  return {
    ...defaults.content,
    locations: defaults.locations,
    paymentMethods: defaults.paymentMethods,
  };
}

async function getSettings(request: Request) {
  const upstream = await requestBackend(
    request,
    "/api/admin/storefront-settings"
  );
  const payload: unknown = await upstream.json();
  if (!upstream.ok) {
    return {
      response: NextResponse.json(payload, { status: upstream.status }),
      settings: null,
    };
  }
  const result = z.object({ settings: z.unknown().nullable() }).parse(payload);
  const defaults = getDefaultSettings();
  const saved = result.settings
    ? StorefrontSettingsSchema.parse(result.settings)
    : null;
  return {
    response: null,
    settings: saved
      ? {
          ...defaults,
          ...saved,
          locations: saved.locations,
          paymentMethods: saved.paymentMethods,
        }
      : defaults,
  };
}

async function saveSettings(request: Request, settings: StorefrontSettings) {
  return requestBackend(request, "/api/admin/storefront-settings", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ settings }),
  });
}

export async function GET(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;

  try {
    const result = await getSettings(request);
    if (result.response) return result.response;
    const { locations, paymentMethods, ...content } = result.settings!;
    return NextResponse.json({ content, locations, paymentMethods });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to load storefront content from the backend API.", details },
      { status: 503 }
    );
  }
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const body: unknown = await request.json().catch(() => null);
  const contentPatch = z
    .object({
      announcement: z.string().optional(),
      brandName: z.string().optional(),
      tagline: z.string().optional(),
      supportEmail: z.string().optional(),
      supportPhone: z.string().optional(),
      supportHours: z.string().optional(),
      freeShippingThreshold: z.number().nonnegative().optional(),
      freeSampleThreshold: z.number().nonnegative().optional(),
    })
    .safeParse(body);
  if (!contentPatch.success) {
    return NextResponse.json(
      { error: contentPatch.error.issues[0]?.message ?? "Invalid content update" },
      { status: 400 }
    );
  }

  try {
    const current = await getSettings(request);
    if (current.response) return current.response;
    const settings = StorefrontSettingsSchema.parse({
      ...current.settings,
      ...contentPatch.data,
    });
    const upstream = await saveSettings(request, settings);
    const payload: unknown = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });
    const content = {
      announcement: settings.announcement,
      brandName: settings.brandName,
      tagline: settings.tagline,
      supportEmail: settings.supportEmail,
      supportPhone: settings.supportPhone,
      supportHours: settings.supportHours,
      freeShippingThreshold: settings.freeShippingThreshold,
      freeSampleThreshold: settings.freeSampleThreshold,
    };
    return NextResponse.json({ content });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to save storefront content through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const body = z
    .discriminatedUnion("type", [
      z.object({
        type: z.literal("location"),
        location: z.object({
          id: z.string().optional(),
          city: z.string().min(1),
          name: z.string().min(1),
          address: z.string().min(1),
          hours: z.string(),
          phone: z.string(),
          services: z.array(z.string()).optional(),
          isFlagship: z.boolean().optional(),
        }),
      }),
      z.object({
        type: z.literal("payment"),
        paymentMethod: z.object({
          id: z.enum(["bank_transfer", "cod"]),
          enabled: z.boolean(),
          feeAmount: z.number().nonnegative(),
        }),
      }),
    ])
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "Invalid content operation" },
      { status: 400 }
    );
  }

  try {
    const operation = body.data;
    const current = await getSettings(request);
    if (current.response) return current.response;
    const settings = current.settings!;
    if (operation.type === "location") {
      const location: StoreLocation = {
        ...operation.location,
        id: operation.location.id ?? `location-${crypto.randomUUID().slice(0, 8)}`,
        services: operation.location.services ?? [],
        isFlagship: operation.location.isFlagship ?? false,
      };
      const locationIndex = settings.locations.findIndex(
        (savedLocation) => savedLocation.id === location.id
      );
      if (locationIndex >= 0) {
        settings.locations[locationIndex] = location;
      } else {
        settings.locations.push(location);
      }
      const upstream = await saveSettings(request, settings);
      const payload: unknown = await upstream.json();
      if (!upstream.ok) {
        return NextResponse.json(payload, { status: upstream.status });
      }
      return NextResponse.json(
        { location },
        { status: locationIndex >= 0 ? 200 : 201 }
      );
    }

    const payment = settings.paymentMethods.find(
      (method) => method.id === operation.paymentMethod.id
    );
    if (!payment) {
      return NextResponse.json({ error: "Payment method not found" }, { status: 404 });
    }
    payment.enabled = operation.paymentMethod.enabled;
    payment.feeAmount = operation.paymentMethod.feeAmount;
    const upstream = await saveSettings(request, settings);
    const payload: unknown = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });
    return NextResponse.json({ paymentMethod: payment }, { status: upstream.status });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to save storefront settings through the backend API.", details },
      { status: 503 }
    );
  }
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if (auth.response) return auth.response;
  const body = z
    .object({ type: z.literal("location"), locationId: z.string().min(1) })
    .safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return NextResponse.json(
      { error: body.error.issues[0]?.message ?? "locationId is required" },
      { status: 400 }
    );
  }

  try {
    const current = await getSettings(request);
    if (current.response) return current.response;
    const locations = current.settings!.locations;
    const index = locations.findIndex(
      (location) => location.id === body.data.locationId
    );
    if (index < 0) {
      return NextResponse.json({ error: "Location not found" }, { status: 404 });
    }
    locations.splice(index, 1);
    const upstream = await saveSettings(request, current.settings!);
    const payload: unknown = await upstream.json();
    if (!upstream.ok) return NextResponse.json(payload, { status: upstream.status });
    return NextResponse.json({ deleted: true }, { status: upstream.status });
  } catch (error) {
    const details =
      error instanceof Error ? error.message : "Unknown backend API error.";
    return NextResponse.json(
      { error: "Unable to remove location through the backend API.", details },
      { status: 503 }
    );
  }
}
