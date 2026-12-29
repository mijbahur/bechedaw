import "server-only"
import { apiPaths, getApiUrl } from "@/lib/config/api"
import { authFetch, readApiJson } from "@/lib/core/server"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function readErrorMessage(value: unknown, fallback: string) {
  if (
    isRecord(value) &&
    isRecord(value.error) &&
    typeof value.error.message === "string"
  ) {
    return value.error.message
  }
  return fallback
}

export async function beginBuyerPayment(orderId: string): Promise<string> {
  const response = await authFetch(getApiUrl(`${apiPaths.payments}/checkout`), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ orderId }),
    cache: "no-store",
  })
  const result: unknown = await readApiJson(response)
  if (!response.ok) {
    throw new Error(readErrorMessage(result, "Could not start payment."))
  }
  if (
    !isRecord(result) ||
    !isRecord(result.data) ||
    typeof result.data.url !== "string"
  ) {
    throw new Error("The payment response was not valid.")
  }

  const url = new URL(result.data.url)
  if (url.protocol !== "https:") {
    throw new Error("The payment gateway returned an invalid checkout URL.")
  }
  return url.toString()
}
