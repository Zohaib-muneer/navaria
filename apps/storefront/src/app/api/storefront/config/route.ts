import { proxyBackendRequest } from "@/lib/backend-api";

export async function GET(request: Request) {
  return proxyBackendRequest(request, "/api/storefront/config");
}
