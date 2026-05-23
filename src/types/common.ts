type HeaderVariant = "public" | "private";
import type {JSX} from "react";

export interface JSXChildrenProps {
    children: JSX.Element;
}

export interface UseDashboardParams {
    userId?: string;
}

export interface HeaderProps {
    variant?: HeaderVariant;
}

export interface AuthLayoutProps {
    children: React.ReactNode;
    title: string;
}
