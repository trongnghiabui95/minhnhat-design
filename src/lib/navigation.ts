export interface NavItem {
  href: string;
  labelKey: "projects" | "styles" | "services" | "about" | "contact";
}

export const mainNav: NavItem[] = [
  { href: "/du-an", labelKey: "projects" },
  { href: "/phong-cach", labelKey: "styles" },
  { href: "/dich-vu", labelKey: "services" },
  { href: "/ve-chung-toi", labelKey: "about" },
  { href: "/lien-he", labelKey: "contact" },
];

export const ctaHref = "/lien-he";
