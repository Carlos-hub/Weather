/// <reference types="vite/client" />

interface ImportMetaEnv {
    readonly VITE_APP_NAME?: string;
    readonly VITE_PORTFOLIO_DISPLAY_NAME?: string;
    readonly VITE_PORTFOLIO_HEADLINE?: string;
    readonly VITE_PORTFOLIO_BIO?: string;
    readonly VITE_PORTFOLIO_GITHUB_URL?: string;
    readonly VITE_PORTFOLIO_LINKEDIN_URL?: string;
    readonly VITE_PORTFOLIO_INSTAGRAM_URL?: string;
    readonly VITE_PORTFOLIO_EMAIL?: string;
    readonly VITE_PORTFOLIO_REPO_URL?: string;
    readonly VITE_PORTFOLIO_DOCS_URL?: string;
    readonly VITE_PORTFOLIO_PROJECT_2_URL?: string;
    readonly VITE_PORTFOLIO_PROJECT_3_URL?: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}
