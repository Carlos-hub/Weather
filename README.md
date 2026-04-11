# Weather — notas sobre a organização do projeto

Este documento explica **por que** este Laravel está organizado com pastas em `app/Services` e **por que** há várias pastas com arquivos menores em vez de poucos arquivos enormes.

---

## O problema que isso resolve

O problema é que isso **cola** o seu HTTP (Laravel, rotas, JSON da resposta) com **HTTP de terceiros** (ViaCEP, WeatherStack), com **regras de negócio** (formato de CEP, chave da API, retries) e com **detalhes de transporte** (timeouts, HTTPS, erro de rede). Na hora de testar sem rede, quando a API muda o JSON, quando precisa trocar a biblioteca HTTP ou quando o mesmo fluxo é usado em outro lugar (job, comando Artisan, outro controller), tudo fica acoplado e qualquer mudança vira um susto na aplicação.

A pasta `Services` (e a separação em várias pastas) é um jeito de dizer: **“Isso é um bloco com fronteira clara; o resto da app conversa com ele de forma estável.”**

---

## O que significa “Services” aqui

Aqui “service” não é um termo solto para “qualquer classe utilitária”. Está ligado a **integração externa** (ou a um domínio bem fechado):

- **ViaCEP** — consultar endereço por CEP.
- **WeatherStack** — clima atual por localização.

Cada um fica em `app/Services/<Nome>/` com o próprio “mini-mundo”: clientes, erros, DTOs, transporte HTTP. O Laravel continua sendo o “anfitrião” (rotas, Inertia, sessão, validação), mas **não precisa saber os detalhes** de como ViaCEP ou WeatherStack funcionam por dentro — só chama uma interface ou um container que já está montado.

Isso segue o que o ecossistema Laravel costuma fazer: lógica pesada ou integrações **fora** de controllers finos, **injetáveis** e **substituíveis** no container.

---

## Por que tantas pastas (Container, Client, Http, DTO, Contracts, Exceptions)

Parece burocracia no começo. A ideia é cada pasta ter **um motivo para mudar** (uma responsabilidade). Na prática:

### Container (`WeatherStackContainer`, `ViaCepContainer`)

É o **ponto de entrada** que o `AppServiceProvider` **registra**: lê config (`config/services.php` + `.env`), monta chave, `base_uri` e liga o transporte HTTP ao client. Quem usa a app não precisa saber como isso se encaixa — só pede o container ou o client ao Laravel.

Também serve para criar o client com **lazy loading** só quando precisar e para manter **um lugar** onde a composição acontece (injeção de dependência).

### Client (`WeatherStackClient`, `ViaCepClient`)

É onde mora a **regra em volta da API**: qual endpoint chamar, quais query params mandar, como interpretar `success: false`, retries (como o caso do idioma na WeatherStack), etc.

Isso não deveria ficar misturado com “como eu faço o HTTP” — senão atrapalha teste (mock), dificulta achar onde está o problema da API e, se precisar trocar ferramenta ou camada, você troca só o pedaço certo.

### Http / `ClientHttpTransport`

É a parte que **só fala HTTP**: URL, query string, timeout, `http_errors`, ler o body e fazer `json_decode`. Usa o facade `ClientHttp` (Guzzle) alinhado ao resto da app.

Separar isso do `Client` permite:

- testes unitários do client **sem** rede, injetando um transporte que devolve arrays fixos;
- mudar detalhe de rede (headers, SSL, retry de baixo nível) num lugar só.

### Contracts (interfaces)

`HttpTransportInterface`, `WeatherStackClientInterface`, etc. são o contrato: “preciso de algo que saiba fazer `get(path, query)` e devolver array”. O Laravel resolve a implementação concreta.

Isso evita acoplar o código a uma classe concreta e deixa claro **o que** cada mock/stub precisa implementar.

### DTOs (`CurrentWeather`, `CepAddress`, …)

Em vez de espalhar `array` com chaves mágicas vindas da API pelo resto da app, você mapeia uma vez para um **objeto tipado** (readonly, propriedades claras). Vantagens:

- IDE e análise estática ajudam mais;
- se a API mudar o nome de um campo, corrigir fica mais simples (`fromApiPayload` ou similar);
- o controller pode converter para JSON estável pro front sem medo de esquecer uma chave.

### Exceptions específicas

`ApiErrorException`, `CepNotFoundException`, `InvalidApiPayloadException`… permitem que o controller (ou o handler global) **reaja por tipo**: por exemplo 422 com mensagem amigável para erro da API, 404 para CEP inexistente, 502 para payload inválido, sem `if (isset($json['error']))` espalhado.

---

## O que isso facilita no dia a dia

1. **Testes** — unitários rápidos com transporte em memória; testes de feature no HTTP do Laravel sem depender da ViaCEP estar online.
2. **Leitura** — quem entra no projeto vê pastas com nome que diz o que fazem; não precisa ler 400 linhas de um controller só.
3. **Evolução** — trocar base URL, tratamento de HTTPS ou até o fornecedor (outra API de clima) atinge sobretudo `Services/WeatherStack`, não metade dos controllers.
4. **Configuração** — chaves e URLs ficam em `config/services.php` e `.env`; o container lê isso e o resto do código não fica sabendo segredo.

---

## O custo

Tem mais pasta pra navegar no explorador de arquivos. Tem mais namespace (e o `composer.json` mapeia `App\Services\ViaCEP\` e `App\Services\WeatherStack\` pras pastas `src/`). Pra um endpoint só e um protótipo de uma tarde, talvez seja exagero.

Pra um projeto que **já integra duas APIs externas**, com validação, histórico salvo, front Inertia/React e onde você quer que o próximo dev consiga manter sem medo, cada mudança fica localizada e testável.

---

## Como rodar o projeto (sequencial)

É a ordem que eu costumo seguir na cabeça: primeiro o que a app **precisa** pra existir, depois o que **serve** o JavaScript no navegador.

### O que você está subindo

- **Laravel** (`php artisan serve` ou Sail) — responde pelas rotas da aplicação: páginas Inertia, JSON tipo `/servicos/viacep/{cep}`, `/servicos/clima`, gravação de consultas, etc. É o “motor” e as **APIs expostas pelo seu servidor**.
- **Vite** (`npm run dev`) — compila e entrega o **front-end** em `resources/js` (React), com hot reload. Em desenvolvimento, o Laravel aponta pro servidor do Vite.
- **APIs de terceiros** (ViaCEP, WeatherStack) — você não “sobe” isso: o Laravel chama quando alguém usa CEP ou clima. Só precisa de rede e de chave/config certas no `.env`.

### Primeira vez nessa máquina (setup)

1. Entre na pasta do projeto (raiz onde está o `composer.json`).
2. **`.env`:** `cp .env.example .env` (no Windows, equivalente) e edite o que precisar:
   - `APP_URL` batendo com onde você vai abrir o site (ex.: `http://127.0.0.1:8000` se usar `artisan serve` na porta padrão).
   - Banco (`DB_*` ou SQLite — se for o caso, garanta o arquivo, por exemplo `database/database.sqlite`).
   - `WEATHERSTACK_ACCESS_KEY` pra consulta de clima; leia os comentários no `.env.example` sobre `WEATHERSTACK_BASE_URI` (plano grátis vs HTTPS).
   - Textos do portfólio (`VITE_PORTFOLIO_*`): valores com **espaço** têm que ir entre **aspas duplas** no `.env`.
3. **`composer install`** — dependências PHP respeitando o `composer.lock`.
4. **`php artisan key:generate`** — preenche `APP_KEY` se ainda estiver vazio.
5. **`php artisan migrate`** — cria/atualiza tabelas (ajuste se no seu fluxo usa refresh/seed).
6. **`npm install`** — dependências do front (gera/atualiza `node_modules`).
7. **Wayfinder (rotas TS):** se o seu fluxo de build exigir, rode `php artisan wayfinder:generate` (alguns setups já disparam isso no `npm run dev` / build; se der erro de rota, rode na mão).

### Subir back-end e front-end no dia a dia (ordem lógica)

**Opção A — dois terminais (mais explícito)**  
1. Terminal 1: `php artisan serve` — Laravel em `http://127.0.0.1:8000` (ou outra porta com `--port=…`).  
2. Terminal 2: `npm run dev` — Vite sobe (porta típica `5173`; veja a linha que o comando imprime).  
3. Abra no **navegador** o URL do **Laravel** (o do `serve`), não só o do Vite: as páginas Inertia vêm do PHP e puxam os assets do Vite em modo dev.

**Opção B — um comando só**  
`composer run dev` — na raiz do projeto sobe em paralelo servidor PHP, Vite, fila e Pail. Espere todos iniciarem; use o mesmo host/porta que o `artisan serve` mostrar.

**Opção C — Laravel Sail (Docker)**  
1. Configure o `.env` pro Sail (`DB_HOST=mysql`, `redis`, etc., conforme a documentação oficial do Sail).  
2. `./vendor/bin/sail up` ou `docker compose up -d`, conforme o seu fluxo.  
3. Se o `docker-compose.yml` tiver o serviço `vite-build`, no `up` pode rodar `npm ci` (só se não existir `node_modules`) e `npm run build` **antes** do PHP subir — útil pra CI ou imagem “já compilada”; pra trabalhar com **hot reload**, normalmente você também quer `npm run dev` (ex.: `./vendor/bin/sail npm run dev` em outro terminal, ou ajuste o compose ao seu hábito).  
4. Só pra compilar assets dentro do container: `docker compose exec laravel.test npm run build` (ou `./vendor/bin/sail npm run build`).

### Só assets pra produção / sem Vite rodando

`npm run build` gera `public/build`. Depois basta servir a app com PHP (e `composer install --no-dev` no servidor, etc.) — em produção você não precisa do `npm run dev`.

### Se algo falhar

- **Composer reclamando de versão PHP / Symfony:** o projeto fixa plataforma PHP 8.3 no `composer.json`; o ambiente tem que ser compatível com o `composer.lock` ou você alinha as versões.  
- **Erro ao ler `.env`:** string com espaço sem aspas duplas invalida o arquivo.  
- **Clima / plano WeatherStack:** veja `config/services.php` e os comentários no `.env.example`.

---
