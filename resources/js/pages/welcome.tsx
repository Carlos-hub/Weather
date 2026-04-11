import { Head, Link } from '@inertiajs/react';
import { Github, Instagram, Linkedin, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import type { PortfolioSocial } from '@/config/portfolio';
import {
    portfolioProfile,
    portfolioProjects,
    portfolioSocialLinks,
} from '@/config/portfolio';
import { cn } from '@/lib/utils';
import { home } from '@/routes';
import { index as servicosConsultas } from '@/routes/servicos/consultas';

function SocialIcon({ social }: { social: PortfolioSocial }) {
    const common = 'size-5 shrink-0';

    switch (social.icon) {
        case 'github':
            return <Github className={common} aria-hidden />;
        case 'linkedin':
            return <Linkedin className={common} aria-hidden />;
        case 'instagram':
            return <Instagram className={common} aria-hidden />;
        default:
            return <Mail className={common} aria-hidden />;
    }
}

export default function Welcome() {
    const socials = portfolioSocialLinks();

    return (
        <>
            <Head title="Portfólio" />
            <div className="mx-auto flex max-w-5xl flex-col gap-12 px-4 py-10 md:px-6 md:py-14">
                <header className="flex flex-col gap-6 border-b pb-10 md:flex-row md:items-end md:justify-between">
                    <div className="space-y-3">
                        <p className="text-muted-foreground text-sm font-medium tracking-wide uppercase">
                            Olá, sou o
                        </p>
                        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                            {portfolioProfile.displayName}
                        </h1>
                        <p className="text-muted-foreground max-w-xl text-lg">
                            {portfolioProfile.headline}
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <Button asChild size="lg">
                            <Link href={servicosConsultas()} prefetch>
                                Ir para consultas
                            </Link>
                        </Button>
                    </div>
                </header>

                <section className="space-y-4" aria-labelledby="sobre-heading">
                    <h2
                        id="sobre-heading"
                        className="text-lg font-semibold tracking-tight"
                    >
                        Sobre
                    </h2>
                    <p className="text-muted-foreground max-w-3xl leading-relaxed">
                        {portfolioProfile.bio}
                    </p>
                </section>

                <section className="space-y-6" aria-labelledby="projetos-heading">
                    <h2
                        id="projetos-heading"
                        className="text-lg font-semibold tracking-tight"
                    >
                        Projetos
                    </h2>
                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        {portfolioProjects.map((project) => {
                            const isInternal =
                                project.href?.startsWith('/') ?? false;

                            const cardInner = (
                                <>
                                    <CardHeader>
                                        <CardTitle className="text-base">
                                            {project.title}
                                        </CardTitle>
                                        <CardDescription className="text-sm leading-relaxed">
                                            {project.description}
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent className="pt-0">
                                        <ul className="flex flex-wrap gap-1.5">
                                            {project.stack.map((tag) => (
                                                <li
                                                    key={tag}
                                                    className="bg-muted text-muted-foreground rounded-md px-2 py-0.5 text-xs font-medium"
                                                >
                                                    {tag}
                                                </li>
                                            ))}
                                        </ul>
                                    </CardContent>
                                    {project.href ? (
                                        <CardFooter className="pt-0">
                                            <span
                                                className={cn(
                                                    'text-primary text-sm font-medium',
                                                    isInternal && 'inline-flex items-center',
                                                )}
                                            >
                                                {isInternal
                                                    ? 'Abrir na app'
                                                    : 'Ver projeto'}
                                                <span
                                                    className="ml-1"
                                                    aria-hidden
                                                >
                                                    →
                                                </span>
                                            </span>
                                        </CardFooter>
                                    ) : null}
                                </>
                            );

                            if (!project.href) {
                                return (
                                    <Card
                                        key={project.title}
                                        className="h-full border-dashed"
                                    >
                                        {cardInner}
                                    </Card>
                                );
                            }

                            if (isInternal) {
                                return (
                                    <Link
                                        key={project.title}
                                        href={project.href!}
                                        className="block h-full transition-opacity hover:opacity-90"
                                        prefetch
                                    >
                                        <Card className="h-full cursor-pointer py-6">
                                            {cardInner}
                                        </Card>
                                    </Link>
                                );
                            }

                            return (
                                <a
                                    key={project.title}
                                    href={project.href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="block h-full transition-opacity hover:opacity-90"
                                >
                                    <Card className="h-full cursor-pointer py-6">
                                        {cardInner}
                                    </Card>
                                </a>
                            );
                        })}
                    </div>
                </section>

                <section className="space-y-4" aria-labelledby="redes-heading">
                    <h2
                        id="redes-heading"
                        className="text-lg font-semibold tracking-tight"
                    >
                        Redes sociais
                    </h2>
                    {socials.length === 0 ? (
                        <p className="text-muted-foreground max-w-2xl text-sm leading-relaxed">
                            Para mostrar links aqui, define no ficheiro{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                .env
                            </code>{' '}
                            as variáveis{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                VITE_PORTFOLIO_GITHUB_URL
                            </code>
                            ,{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                VITE_PORTFOLIO_LINKEDIN_URL
                            </code>
                            ,{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                VITE_PORTFOLIO_INSTAGRAM_URL
                            </code>{' '}
                            ou{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                VITE_PORTFOLIO_EMAIL
                            </code>
                            , e corre{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                npm run build
                            </code>{' '}
                            /{' '}
                            <code className="bg-muted rounded px-1 py-0.5 text-xs">
                                dev
                            </code>{' '}
                            outra vez.
                        </p>
                    ) : (
                        <ul className="flex flex-wrap gap-3">
                            {socials.map((s) => (
                                <li key={s.label}>
                                    <a
                                        href={s.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="border-border bg-card text-card-foreground hover:bg-muted/60 inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium shadow-xs transition-colors"
                                    >
                                        <SocialIcon social={s} />
                                        {s.label}
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            </div>
        </>
    );
}

Welcome.layout = {
    breadcrumbs: [{ title: 'Portfólio', href: home() }],
};
