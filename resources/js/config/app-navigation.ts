import { CloudSun, Home } from 'lucide-react';
import { sidebarFooterLinks } from '@/config/portfolio';
import { home } from '@/routes';
import { index as servicosConsultasIndex } from '@/routes/servicos/consultas';
import type { NavItem } from '@/types';

export const primaryNavItems: NavItem[] = [
    {
        title: 'Portfólio',
        href: home(),
        icon: Home,
    },
    {
        title: 'Consultas (CEP / clima)',
        href: servicosConsultasIndex(),
        icon: CloudSun,
    },
];

export const externalResourceNavItems: NavItem[] = sidebarFooterLinks();
