# entre-paginas-telas

# Entre Páginas e Telas

Diário cultural para registrar, avaliar e acompanhar **livros, filmes e séries** em um só lugar.
Cada obra tem status de leitura/exibição, progresso, avaliação (nota e resenha) e um diário próprio com anotações, reflexões e frases favoritas.

Projeto pessoal do curso de Desenvolvimento de Sistemas, por Julia.

## Tecnologias

- **Front-End:** HTML5, CSS3 e JavaScript puro (Fetch API), responsivo
- **Back-End:** Node.js e Express 5
- **Validação:** Zod
- **Banco de dados:** MySQL (testado com MariaDB 10.4 do XAMPP)
- **ORM:** Prisma 6 (schema, migrations e seed)
- **Testes da API:** Thunder Client
- **Versionamento:** Git e GitHub (uma branch por funcionalidade, Pull Request para a `main`)

## Funcionalidades

- Cadastro, edição e listagem de obras, com gêneros
- Busca por título ou autor, filtros por tipo, gênero e status, e ordenação
- Acompanhamento: 5 status, datas automáticas e progresso (páginas, episódios ou minutos)
- Diário da obra: anotações, reflexões e frases (a frase exige referência)
- Avaliação com nota de 0 a 10 e resenha, só para obras concluídas
- Favoritas, independentes da avaliação
- Lixeira: restaurar ou excluir definitivamente; exclusão automática após 30 dias

## Telas

**Início:** totais por tipo e status e os registros mais recentes do diário.

![Início](docs/imagens/inicio.png)

**Biblioteca:** busca, filtros e ordenação.

![Biblioteca](docs/imagens/biblioteca.png)

**Obra:** acompanhamento, avaliação e diário da obra.

![Obra](docs/imagens/obra.png)

**No celular:** o layout se adapta a telas pequenas.

![Biblioteca no celular](docs/imagens/celular.png)

## Como rodar

**Pré-requisitos:** Node.js 18 ou superior e um MySQL/MariaDB ligado (no XAMPP, ligue o módulo MySQL).

```bash
# 1. Baixe o projeto e entre na pasta do servidor
git clone <https://github.com/juliaamarijodev/entre-paginas-telas.git>
cd <entre_paginas_telas>/backend

# 2. Instale as dependências
npm install

# 3. Crie o arquivo .env a partir do modelo
copy .env.example .env      # Windows
# cp .env.example .env      # Linux/Mac
# Se o seu MySQL tiver senha, ajuste a DATABASE_URL dentro do .env

# 4. Crie o banco e as tabelas (migrations do Prisma)
npm run migrate

# 5. Coloque os dados de exemplo
npm run seed

# 6. Inicie o servidor
npm run dev
```

Abra **http://localhost:3000** no navegador. O Express serve o Front-End (pasta `backend/public`) e a API (`/api`).

### Variáveis de ambiente (`backend/.env`)

| Variável | O que é | Exemplo |
|---|---|---|
| `PORT` | Porta do servidor | `3000` |
| `DATABASE_URL` | Conexão com o banco | `mysql://root:@localhost:3306/entre_paginas_telas` |

O arquivo `.env` **não vai para o GitHub** (está no `.gitignore`). O `.env.example` é só o modelo.

## Organização do projeto

```
backend/
├── prisma/
│   ├── schema.prisma     # modelagem do banco
│   ├── migrations/       # histórico das alterações do banco
│   └── seed.js           # dados de exemplo
├── public/               # Front-End (HTML, CSS e JS)
├── src/
│   ├── routes/           # endereços da API
│   ├── controllers/      # validação (Zod) e resposta HTTP
│   ├── models/           # acesso ao banco (Prisma)
│   ├── validators/       # regras de validação reutilizáveis
│   ├── middlewares/      # tratamento central de erros
│   ├── utils/            # datas, status e erros
│   └── config/prisma.js  # cliente único do Prisma
└── server.js
```

O fluxo de uma requisição é **rota → controller → model**. Só os models falam com o banco.

## Modelagem do banco (Prisma)

```mermaid
erDiagram
    OBRAS ||--o{ OBRA_GENERO : "tem"
    GENEROS ||--o{ OBRA_GENERO : "classifica"
    OBRAS ||--|| ACOMPANHAMENTOS : "possui"
    ACOMPANHAMENTOS ||--o{ REGISTROS_DIARIO : "tem vários"
    ACOMPANHAMENTOS ||--o| AVALIACOES : "pode ter"

    OBRAS {
        int id_obra PK
        string titulo
        enum tipo
        datetime excluido_em
    }
    GENEROS {
        int id_genero PK
        string nome
    }
    OBRA_GENERO {
        int id_obra PK
        int id_genero PK
    }
    ACOMPANHAMENTOS {
        int id_acompanhamento PK
        int id_obra FK
        enum status
        boolean favorito
    }
    REGISTROS_DIARIO {
        int id_registro PK
        int id_acompanhamento FK
        enum tipo_registro
        text conteudo
    }
    AVALIACOES {
        int id_avaliacao PK
        int id_acompanhamento FK
        decimal nota
    }
```

**Relacionamentos 1:N:** um acompanhamento tem vários registros do diário; uma obra tem vários vínculos de gênero (`obra_genero`) e um gênero aparece em várias obras (N:N resolvido pela tabela de ligação). Apagar uma obra apaga em cascata o acompanhamento, o diário, a avaliação e os vínculos de gênero.

### Como o Prisma é usado

- **Migrations:** `prisma/migrations` guarda o histórico; `npm run migrate` cria o banco do zero.
- **`include`:** a busca da biblioteca traz a obra com o acompanhamento e a avaliação (`include: { acompanhamento: { include: { avaliacao: true } } }`); a página da obra traz o acompanhamento e os gêneros.
- **Nested create:** cadastrar uma obra cria a obra, os gêneros e o acompanhamento em uma única operação.
- **`$transaction`:** a edição da obra troca dados, progresso e gêneros em bloco (tudo ou nada).
- **Exclusão suave:** a lixeira usa a coluna `excluido_em`; uma rotina no `server.js` apaga o que passou de 30 dias.

## Rotas da API

| Método | Rota | O que faz |
|---|---|---|
| GET | `/api/obras` | Lista obras. Filtros: `busca`, `tipo`, `genero`, `status`, `favorito=true`, `avaliada=true`, `ordem` (`recentes`, `antigas`, `titulo`) |
| GET | `/api/obras/:id` | Detalhes da obra |
| POST | `/api/obras` | Cadastra obra |
| PUT | `/api/obras/:id` | Edita obra |
| DELETE | `/api/obras/:id` | Envia para a lixeira |
| PUT | `/api/obras/:id/acompanhamento` | Muda status, datas e progresso |
| PUT | `/api/obras/:id/favorito` | Marca ou desmarca favorita |
| GET / POST | `/api/obras/:id/registros` | Lista ou cria registros do diário |
| PUT / DELETE | `/api/registros/:id` | Edita ou exclui um registro |
| GET / PUT / DELETE | `/api/obras/:id/avaliacao` | Consulta, cria/edita ou exclui a avaliação |
| GET | `/api/generos` | Lista gêneros |
| GET | `/api/lixeira` | Lista obras na lixeira |
| PUT | `/api/lixeira/:id/restaurar` | Restaura uma obra |
| DELETE | `/api/lixeira/:id` | Exclui definitivamente |

Os erros seguem sempre o formato `{ "erro": "mensagem", "detalhes": [{ "campo": "...", "mensagem": "..." }] }`.

## Regras de negócio

- A avaliação só existe para obras com status **Concluído**; a nota vai de 0 a 10, com uma casa decimal.
- A **frase** do diário exige referência (página, capítulo, episódio ou momento).
- Ao concluir uma obra, a data de conclusão é preenchida sozinha; ao sair de Concluído, ela é apagada.
- O diário aparece do registro mais recente para o mais antigo.
- Obras na lixeira não aparecem em nenhuma lista e ficam 30 dias antes da exclusão definitiva.

## Segurança

- Credenciais ficam no `.env`, fora do GitHub.
- O Prisma usa consultas parametrizadas (sem concatenar texto em SQL).
- Todos os dados que chegam pela API são validados com Zod antes de ir ao banco.
- Erros internos não expõem detalhes ao usuário.

## Observação sobre o banco

O Prisma não cria *triggers* nem *CHECKs*; por isso as regras do banco (por exemplo, avaliar só obra concluída) são garantidas pelo código do back-end (Zod e models).