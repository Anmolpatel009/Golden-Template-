import { NextResponse, type NextRequest } from "next/server";
import { hasSupabasePublicEnv } from "@/lib/supabase/env";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  // Let the login page render a useful setup message before .env.local exists.
  // Protected server code still fails closed if Supabase is not configured.
  if (!hasSupabasePublicEnv()) {
    return NextResponse.next({ request });
  }

  return updateSession(request);
}

export const config = {
  matcher: ["/admin/:path*", "/login"],
};
