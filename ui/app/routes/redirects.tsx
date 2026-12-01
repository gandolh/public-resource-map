import { redirect } from "react-router";
import type { LoaderFunctionArgs } from "react-router";

export function mapRedirect({ request }: LoaderFunctionArgs) {
  return redirect(`/${new URL(request.url).search}`);
}

export function eventsRedirect() {
  return redirect("/whats-on");
}

export function resourceRedirect({ params }: LoaderFunctionArgs) {
  return redirect(params.id ? `/places/${params.id}` : "/");
}
