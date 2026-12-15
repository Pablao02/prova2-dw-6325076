# Plataforma Acadêmica — Prova 2

Projeto individual desenvolvido para a Prova 2 de Desenvolvimento Web — UniFAAT.

**Repositório:** https://github.com/Pablao02/prova2-dw-6325076

## 1. Tecnologias

- Node.js 24 e Express
- React, TypeScript e Vite
- PostgreSQL 18
- Redis 7
- RabbitMQ 4
- Elasticsearch 8
- Docker Compose
- Nginx
- Prometheus e Grafana
- WebSocket com Socket.IO
- Model Context Protocol (MCP)

## 2. Arquitetura

A aplicação utiliza serviços separados em containers Docker.

- **API Web:** recebe requisições HTTP e disponibiliza os recursos da aplicação.
- **PostgreSQL:** persistência dos dados relacionais.
- **Redis:** cache de consultas.
- **RabbitMQ:** comunicação assíncrona por filas.
- **Workers:** processamento de mensagens e sincronização com Elasticsearch.
- **Elasticsearch:** indexação e consulta de dados.
- **WebSocket:** comunicação em tempo real.
- **MCP:** disponibiliza ferramentas de integração.
- **Prometheus:** coleta métricas.
- **Grafana:** visualização de métricas.
- **Nginx:** disponibiliza os arquivos estáticos do frontend.

As redes Docker são separadas em `edge-network` e `data-network`.

## 3. Pré-requisitos

- Git
- Docker Desktop com Docker Compose
- Acesso à internet para baixar imagens e dependências

## 4. Instalação e execução

Clone o repositório:

```bash
git clone https://github.com/Pablao02/prova2-dw-6325076.git
cd prova2-dw-6325076
```

Crie o arquivo de ambiente:

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Linux/macOS:

```bash
cp .env.example .env
```

Edite o `.env` e configure, no mínimo:

- `POSTGRES_USER`
- `POSTGRES_PASSWORD`
- `POSTGRES_DB`
- `JWT_SECRET`

Use valores próprios e seguros para a senha e o segredo JWT.

O arquivo `.env.docker` contém a configuração `IS_DOCKER=true`.

Suba a aplicação:

```bash
docker compose up -d --build
```

O Compose constrói a aplicação, executa o build do Vite e inicia os serviços.

Consulte os containers:

```bash
docker compose ps
```

Consulte os logs:

```bash
docker compose logs -f
```

Para encerrar os serviços sem apagar os volumes:

```bash
docker compose down
```

## 5. Endereços de acesso

| Serviço | Endereço |
|---|---|
| Frontend (Nginx) | http://localhost:8081 |
| WebSocket | http://localhost:3001 |
| Health check WebSocket | http://localhost:3001/health |
| Grafana | http://localhost:3002 |

Grafana utiliza inicialmente o usuário `admin` e a senha `admin`, definidos no Compose. Altere essas credenciais em ambientes de uso real.

PostgreSQL, Redis, RabbitMQ, Elasticsearch e Prometheus não possuem portas publicadas no host: são acessados pelos serviços na rede interna do Docker.

## 6. API REST

A API Node.js escuta internamente na porta `3000`.

### Usuários e autenticação

Prefixo: `/users`

| Método | Rota | Descrição |
|---|---|---|
| POST | `/users` | Cadastro de usuário |
| POST | `/users/login` | Login |
| POST | `/users/logout` | Logout autenticado |
| GET | `/users/me` | Dados do usuário autenticado |
| GET | `/users` | Listagem autenticada |
| GET | `/users/:id` | Consulta de usuário |
| PUT | `/users/:id` | Atualização |
| DELETE | `/users/:id` | Exclusão |
| POST | `/users/me/photo` | Envio de foto |
| GET | `/users/me/photo` | Consulta de foto |

### Endereços

Prefixo: `/addresses`. As rotas exigem autenticação.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/addresses` | Listagem |
| GET | `/addresses/:id` | Consulta |
| POST | `/addresses` | Cadastro |
| PUT | `/addresses/:id` | Atualização |
| DELETE | `/addresses/:id` | Exclusão |

### Cursos e matrículas

Prefixo: `/courses`. As rotas exigem autenticação.

| Método | Rota | Descrição |
|---|---|---|
| GET | `/courses` | Listagem |
| GET | `/courses/:id` | Consulta |
| POST | `/courses` | Cadastro |
| PUT | `/courses/:id` | Atualização |
| DELETE | `/courses/:id` | Exclusão |
| GET | `/courses/my/enrollments` | Matrículas do usuário |
| POST | `/courses/:id/enroll` | Matrícula em curso |
| DELETE | `/courses/:id/enroll` | Cancelamento de matrícula |

### Monitoramento da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/metrics` | Métricas no formato Prometheus |

A API também possui as rotas `/arquivo`, `/` e `/ambiente`.

## 7. Comunicação em tempo real

O serviço WebSocket utiliza Socket.IO e executa na porta `3001`.

Eventos implementados:

- `chat:join`
- `chat:message`
- `chat:typing`

A autenticação utiliza o cookie JWT `auth_token`.

Health check:

```bash
curl http://localhost:3001/health
```

## 8. Processamento assíncrono

O RabbitMQ é utilizado para comunicação entre a aplicação e os workers.

Os processos incluem:

- `SaveMessageJob`: persistência de mensagens.
- `SyncElasticJob`: sincronização com Elasticsearch.

Os workers são executados em containers separados.

## 9. Ferramentas MCP

O servidor MCP é inicializado por `_mcp.js` e utiliza transporte STDIO.

Ferramentas registradas:

- `list_courses`: lista cursos com paginação.
- `get_course`: consulta um curso pelo identificador.
- `create_course`: cria um curso.

O container MCP executa o servidor para integração com clientes compatíveis via STDIO; ele não disponibiliza uma API HTTP pública.

## 10. Monitoramento

O Prometheus coleta métricas da API pelo endpoint `/metrics`.

Métricas implementadas incluem:

- Total de requisições HTTP.
- Duração das requisições.
- Cache hits e cache misses.
- Jobs enviados às filas.
- Métricas padrão do processo Node.js.

O Grafana utiliza o Prometheus como fonte de dados e disponibiliza dashboards.

## 11. Estrutura do projeto

```text
app/
  Controllers/
  Events/
  Http/
  Jobs/
  Monitoring/
  Queues/
  Services/
  Workers/

bootstrap/
  factories/
  loaders/

database/
  connections/
  migrations/

docker/
  nginx/
  node-web/
  postgres/

frontend/
routes/
  apis/

grafana/
  dashboards/
  provisioning/

prometheus/
storage/

_web.js
_websocket.js
_worker.js
_command.js
_mcp.js
docker-compose.yml
```

## 12. Scripts disponíveis

```bash
npm run build
npm run typecheck
npm start
npm run dev
npm run websocket
npm run mcp
npm run worker:messages
npm run worker:elastic
npm run worker:queue
```

## 13. Observações

- Os serviços são orquestrados pelo Docker Compose.
- Os dados persistentes utilizam volumes Docker.
- As variáveis sensíveis devem permanecer no `.env`, que não deve ser publicado.
- O arquivo `.env.example` serve como referência para configuração.
- O servidor MCP utiliza STDIO, não uma rota HTTP.
- A execução e os recursos disponíveis devem ser conferidos no ambiente após a configuração.
