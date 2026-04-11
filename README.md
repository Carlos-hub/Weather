# Weather — notas sobre a organização do projeto

Este documento explica **porque** este Laravel está organizado com pastas em `app/Services` e o motivo há várias pastas com pequenos arquivos em vez de poucos arquivos com muitas linhas.

---

## O problema que isto resolve

Quando uma aplicação começa, é tentador meter a lógica toda no controller: recebo o pedido, chamo a API com `Http::get`, trato erros, mapeio JSON para arrays, e devolvo a resposta. Funciona no dia um.

O problema é que isso **cola** o teu HTTP (Laravel, rotas, JSON da resposta) com **HTTP de terceiros** (ViaCEP, WeatherStack), com **regras de negócio** (formato de CEP, chave da API, retries), e com **detalhes de transporte** (timeouts, HTTPS, erros de rede). Ao testar sem rede, quando a API muda o JSON, quando for necessário trocar A biblioteca HTTP por outra, ou quando o mesmo serviço é usado em outro local(job, comando Artisan, outro controller), tudo está acoplado e qualquer mudança trará um grande impacto na aplicação.


A pasta `Services` (e a separação em várias pastas) é uma forma de dizer: **“Isto é um bloco com fronteira clara; o resto da app fala com ele de forma estável.”**

---

## O que significa Services aqui

No nosso caso Service não é sentido vago de qualquer serviço. O uso aqui está ligado a uma integração externa (ou um domínio bem delimitado):

- **ViaCEP** — consultar endereço por CEP.
- **WeatherStack** — clima atual por localização.

Cada um vive sob `app/Services/<Nome>/` com o seu próprio “mini-mundo”: clientes, erros, DTOs, transporte HTTP. O Laravel continua a ser o “anfitrião” (rotas, Inertia, sessão, validação), mas **não sabe os pormenores** de como a ViaCEP ou a WeatherStack funcionam por dentro — só chama uma interface ou um container que já está montado.

Isso alinha com o que o ecossistema Laravel costuma fazer: lógica pesada ou integrações **fora** dos controllers finos, **injectável** e **substituível** no container.

---

## Porque tantas pastas (Container, Client, Http, Dto, Contracts, Exceptions)

Parece burocracia no início. A ideia é cada pasta ter **uma razão para mudar** (uma responsabilidade). Na prática:

### Container (`WeatherStackContainer`, `ViaCepContainer`)

É o **ponto de entrada** que o `AppServiceProvider` regista: recebe config (`config/services.php` + `.env`), monta a chave, o `base_uri`, e liga o transporte HTTP ao client. Quem consome a app não precisa de saber como isso se encaixa — pede o container ou o client ao Laravel.

Serve também para **lazy** criar o client só quando precisas, e para manter **Instância** onde a composição acontece (Dependency Injection).

### Client (`WeatherStackClient`, `ViaCepClient`)

É onde vive a **regra em torno da API**: que endpoint chama, que query params manda, como interpreta `success: false`, retries (como o caso do idioma na WeatherStack), etc.

Isto não devia estar misturado com “como faço a requisição HTTP” — Pois pode atrapalhar testes(mock) e dificultar entender aonde está o problema da API, e em caso de problemas(seja de funcionalidade ou troca de ferramenta) é possível substituir só a camada especifica onde o problema se encontra.

### Http / `ClientHttpTransport`

É a peça que **só fala HTTP**: URL, query string, timeout, `http_errors`, ler o body e fazer `json_decode`. Usa o facade `ClientHttp` (Guzzle) para ficar alinhado com o resto da app.

Separar isto do `Client` permite:

- Testes unitários do client **sem** rede, injectando um transporte que devolve arrays fixos.
- Mudar detalhes de rede (headers, SSL, retries de baixo nível).

### Contracts (interfaces)

`HttpTransportInterface`, `WeatherStackClientInterface`, etc., são o contrato: “preciso de algo que saiba fazer `get(path, query)` e devolver array”. O Laravel resolve a implementação concreta.

Isto evita acoplar o código a uma classe concreta e torna óbvio **o que** cada teste duplo (mock/stub) tem de implementar.

### DTOs (`CurrentWeather`, `CepAddress`, …)

Em vez de espalhar `array` com chaves mágicas vindas da API pelo resto da app, mapeia uma vez para um **objeto tipado** (readonly, propriedades claras). Benefícios:

- O IDE e o PHPStan/PHP ajudam.
- Se a API mudar um nome de campo, corrigir se torna mais simples (`fromApiPayload` ou similar).
- O controller pode converter isso para JSON estável para o frontend, sem medo de esquecer uma chave.

### Exceptions específicas

`ApiErrorException`, `CepNotFoundException`, `InvalidApiPayloadException`… permitem ao controller (ou ao handler global) **reagir por tipo**: por exemplo devolver 422 com mensagem amigável para erro da API, 404 para CEP inexistente, 502 para payload inválido, sem `if (isset($json['error']))` espalhado.

---

## O que isso facilita no dia a dia?

1. **Testes** — unitários rápidos com transporte em memória; feature tests no HTTP do Laravel sem depender da ViaCEP estar online.
2. **Leitura** — alguém que entra no projeto vê pastas com nomes que dizem o que fazem; não precisa de ler 400 linhas dum controller.
3. **Evolução** — trocar base URL, tratamento de HTTPS, ou até fornecedor (outra API de clima) atinge sobretudo `Services/WeatherStack`, não metade dos controllers.
4. **Configuração** — chaves e URLs ficam em `config/services.php` e `.env`; o container lê isso e o resto do código não conhece segredos.

---

## O custo

Há mais pastas para navegar no explorador. Há mais namespaces (e o `composer.json` mapeia `App\Services\ViaCEP\` e `App\Services\WeatherStack\` para as pastas `src/`). Para um endpoint só e um protótipo de uma tarde, talvez fosse excesso.

Para um projeto que **já integra duas APIs externas**, com validação, histórico guardado, frontend Inertia/React, e onde quer que o próximo desenvolvedor consiga manter sem medo, cada mudança fica localizada e testável.

---