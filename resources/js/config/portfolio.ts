import { BookOpen, FolderGit2 } from 'lucide-react';
import { index as servicosConsultasIndex } from '@/routes/servicos/consultas';
import type { NavItem } from '@/types';

function envString(key: string): string | undefined {
    const v = import.meta.env[key];

    return typeof v === 'string' && v.trim() !== '' ? v.trim() : undefined;
}

/** Nome e texto do portfólio (edite aqui ou use variáveis VITE_* abaixo). */
export const portfolioProfile = {
    displayName:
        import.meta.env.VITE_PORTFOLIO_DISPLAY_NAME ?? 'Carlos',
    headline:
        import.meta.env.VITE_PORTFOLIO_HEADLINE ??
        'Desenvolvimento Full Stack',
    bio:
        import.meta.env.VITE_PORTFOLIO_BIO ??
        'Construo aplicações web com foco em APIs, UX e código sustentável. Este site reúne o meu trabalho e ferramentas que uso no dia a dia.',
};

export type PortfolioProject = {
    title: string;
    description: string;
    stack: string[];
    href?: string;
};

export const portfolioProjects: PortfolioProject[] = [
    {
        title: 'Consultas ViaCEP & clima',
        description:
            'Pesquisa de endereços por CEP, clima atual (WeatherStack) e histórico de consultas guardadas numa grelha com comparação.',
        stack: ['Laravel', 'Inertia', 'React', 'TypeScript', 'Tailwind'],
        href: servicosConsultasIndex.url(),
    },
    {
        title: 'Ignite Lab Event Platform',
        description:
            'Plataforma de eventos para a comunidade Ignite Lab.',
        stack: ['React', 'TypeScript', 'Tailwind', 'ReactJS', 'Typescript', 'GraphQL'],
        href: 'https://github.com/Carlos-hub/ignite-lab-eventPlatform',
    },
    {
        title: 'Serveless Pouca Carne',
        description:
            'TCC do curso de Análise e Desenvolvimento de Sistemas, sobre uma humburgeria Vegana.',
        stack: ['Open source', 'Prisma', 'Tailwind', 'React', 'TypeScript', 'ReactJS', 'Typescript'],
        href: "https://github.com/Carlos-hub/serveless-pouca-carne",
    },
	{
		title: 'Front-end Pouca Carne',
		description: 'Front-end do projeto Serveless Pouca Carne, com integração com o backend.',
		stack: ['Axios', 'TypeScript', 'Tailwind', 'ReactJS', 'Typescript', 'Vite', 'PostCSS'],
		href: 'https://github.com/Carlos-hub/Pouca-carne',
	}
];

export type PortfolioSocial = {
    label: string;
    href: string;
    /** Nome do ícone Lucide (simples, sem import dinâmico). */
    icon: 'github' | 'linkedin' | 'mail' | 'instagram';
};

export function portfolioSocialLinks(): PortfolioSocial[] {
    const out: PortfolioSocial[] = [];

    const gh = envString('VITE_PORTFOLIO_GITHUB_URL');

    if (gh) {
        out.push({ label: 'GitHub', href: gh, icon: 'github' });
    }

    const li = envString('VITE_PORTFOLIO_LINKEDIN_URL');

    if (li) {
        out.push({ label: 'LinkedIn', href: li, icon: 'linkedin' });
    }

    const ig = envString('VITE_PORTFOLIO_INSTAGRAM_URL');

    if (ig) {
        out.push({ label: 'Instagram', href: ig, icon: 'instagram' });
    }

    const mail = envString('VITE_PORTFOLIO_EMAIL');

    if (mail) {
        const href = mail.startsWith('mailto:') ? mail : `mailto:${mail}`;
        out.push({ label: 'E-mail', href, icon: 'mail' });
    }

    return out;
}

/** Links opcionais no rodapé da sidebar (repositório, documentação, etc.). */
export function sidebarFooterLinks(): NavItem[] {
    const links: NavItem[] = [];

    const repo = envString('VITE_PORTFOLIO_REPO_URL');

    if (repo) {
        links.push({
            title: 'Código fonte (site)',
            href: repo,
            icon: FolderGit2,
        });
    }

    const docs = envString('VITE_PORTFOLIO_DOCS_URL');

    if (docs) {
        links.push({
            title: 'Documentação',
            href: docs,
            icon: BookOpen,
        });
    }

    return links;
}
