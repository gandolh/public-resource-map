import { type RouteConfig, route, layout } from "@react-router/dev/routes";

export default [
  layout("./components/Layout.tsx", [
    route("/", "routes/map.tsx", [route("places/:id", "routes/place.tsx")]),
    route("whats-on", "routes/whats-on.tsx"),
    route("archive", "routes/archive.tsx"),
    route("about-data", "routes/about-data.tsx"),
    route("login", "routes/login.tsx"),
    route("register", "routes/register.tsx"),
    route("settings", "routes/settings.tsx"),

    route("map", "routes/legacy.map.tsx"),
    route("events", "routes/legacy.events.tsx"),
    route("resources/:id", "routes/legacy.resource.tsx"),
  ]),
  layout("./routes/admin/AdminLayout.tsx", [
    route("admin", "routes/admin/review.tsx"),
    route("admin/sources", "routes/admin/sources.tsx"),
  ]),
] satisfies RouteConfig;
