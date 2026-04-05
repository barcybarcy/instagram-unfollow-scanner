import type { RuntimeRequest, RuntimeResponse } from "@wholeft/shared-types";

export async function sendRuntimeMessage<T>(message: RuntimeRequest): Promise<T> {
  const response = (await chrome.runtime.sendMessage(message)) as RuntimeResponse;

  if (!response?.ok) {
    throw new Error(response?.error ?? "Unknown extension error");
  }

  return response.data as T;
}
