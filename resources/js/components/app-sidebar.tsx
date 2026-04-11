import { Link } from '@inertiajs/react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import {
    externalResourceNavItems,
    primaryNavItems,
} from '@/config/app-navigation';
import { home } from '@/routes';

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href={home()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent>
                <NavMain items={primaryNavItems} />
            </SidebarContent>

            {externalResourceNavItems.length > 0 ? (
                <SidebarFooter>
                    <NavFooter
                        items={externalResourceNavItems}
                        className="mt-auto"
                    />
                </SidebarFooter>
            ) : null}
        </Sidebar>
    );
}
