import { NextRequest, NextResponse } from "next/server";
import { parseSetCookie } from "cookie";

import { checkSession } from "@/lib/api/serverApi";

const privateRoutes = ["/notes", "/profile"];
const publicRoutes = ["/sign-in", "/sign-up"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const accessToken = request.cookies.get("accessToken")?.value;
  const refreshToken = request.cookies.get("refreshToken")?.value;

  let isAuthenticated = Boolean(accessToken);
  let renewedCookies: string[] = [];

  // Поновлюємо сесію, якщо accessToken відсутній,
  // але refreshToken присутній
  if (!accessToken && refreshToken) {
    try {
      const session = await checkSession(
        request.headers.get("cookie") ?? ""
      );

      isAuthenticated = session.data.success;

      const setCookie = session.headers["set-cookie"];

      renewedCookies = setCookie
        ? Array.isArray(setCookie)
          ? setCookie
          : [setCookie]
        : [];
    } catch {
      isAuthenticated = false;
    }
  }

  const isPrivateRoute = privateRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const isPublicRoute = publicRoutes.includes(pathname);

  let response: NextResponse;

  if (isPrivateRoute && !isAuthenticated) {
    response = NextResponse.redirect(new URL("/sign-in", request.url));
  } else if (isPublicRoute && isAuthenticated) {
    response = NextResponse.redirect(new URL("/profile", request.url));
  } else {
    response = NextResponse.next();
  }

  // Зберігаємо оновлені cookies у відповіді
  for (const cookieString of renewedCookies) {
    const parsed = parseSetCookie(cookieString);

    if (parsed.value) {
      response.cookies.set(parsed.name, parsed.value, parsed);
    }
  }

  return response;
}

export const config = {
  matcher: ["/notes/:path*", "/profile/:path*", "/sign-in", "/sign-up"],
};