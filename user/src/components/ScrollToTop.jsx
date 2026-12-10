import { useEffect } from "react";
import { useLocation } from "react-router";

export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const routeTitles = {
      "/": "Explore Pakistan | Tours and travel",
      "/about": "About us | Explore Pakistan",
      "/tours": "Pakistan tours | Explore Pakistan",
      "/contact": "Contact us | Explore Pakistan",
      "/faq": "Frequently asked questions | Explore Pakistan",
      "/login": "Sign in | Explore Pakistan",
      "/signup": "Create an account | Explore Pakistan",
      "/forgot-password": "Reset password | Explore Pakistan",
      "/booking": "My bookings | Explore Pakistan",
      "/profile": "My profile | Explore Pakistan",
    };
    const title = routeTitles[pathname] ||
      (pathname.startsWith("/tours/") ? "Tour details | Explore Pakistan" : "Explore Pakistan");
    document.title = title;

    if (hash) {
      const id = hash.replace(/^#/, "");
      const target = document.getElementById(id) || document.querySelector(`[name="${CSS.escape(id)}"]`);

      if (target) {
        const top = target.getBoundingClientRect().top + window.scrollY - 96;
        window.scrollTo({ top, left: 0, behavior: "auto" });
        return;
      }
    }

    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, hash]);

  return null;
}
