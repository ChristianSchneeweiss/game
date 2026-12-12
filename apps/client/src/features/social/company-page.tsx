import { Link } from "@tanstack/react-router";
import { Mail, Users } from "lucide-react";
import type { ReactNode } from "react";
import { RpgPage } from "@/components/rpg-ui";
import "./company.css";

export function CompanyPage({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <RpgPage className="company-page">
      <div className="company-journal">
        <nav aria-label="Company">
          <Link to="/friends" activeProps={{ "aria-current": "page" }}>
            <Users size={18} />
            Friends
          </Link>
          <Link to="/invitations" activeProps={{ "aria-current": "page" }}>
            <Mail size={18} />
            Invitations
          </Link>
        </nav>
        <h1>{title}</h1>
        {children}
      </div>
    </RpgPage>
  );
}
