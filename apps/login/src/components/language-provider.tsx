import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { headers } from "next/headers";
import { ReactNode } from "react";

type Messages = Awaited<ReturnType<typeof getMessages>>;

/**
 * Translation namespaces needed by the interactive (client) components of a
 * route. The full catalog is inlined into the document twice (SSR payload and
 * hydration data), so shipping only the namespaces the current route's client
 * components reference measurably shrinks the entry document.
 *
 * Routes not listed here fall back to the full catalog.
 */
const CLIENT_NAMESPACES_BY_ROUTE: Record<string, string[]> = {
  loginname: ["common", "loginname", "idp", "error", "zitadel"],
};

async function getRouteSegment(): Promise<string | undefined> {
  const _headers = await headers();
  const pathname = _headers.get("x-login-pathname");
  if (!pathname) return undefined;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const path = basePath && pathname.startsWith(basePath) ? pathname.slice(basePath.length) : pathname;
  return path.split("/").filter(Boolean)[0];
}

function pickMessages(messages: Messages, namespaces: string[]): Messages {
  const picked: Record<string, unknown> = {};
  for (const ns of namespaces) {
    if (ns in messages) {
      picked[ns] = messages[ns as keyof Messages];
    }
  }
  return picked as Messages;
}

export async function LanguageProvider({ children }: { children: ReactNode }) {
  const messages = await getMessages();
  const segment = await getRouteSegment();
  const namespaces = segment ? CLIENT_NAMESPACES_BY_ROUTE[segment] : undefined;
  const clientMessages = namespaces ? pickMessages(messages, namespaces) : messages;

  return <NextIntlClientProvider messages={clientMessages}>{children}</NextIntlClientProvider>;
}
