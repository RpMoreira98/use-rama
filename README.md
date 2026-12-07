# USERAMA — Moda Feminina

Loja virtual minimalista de moda feminina desenvolvida em React, TypeScript, Tailwind CSS e Node.js + Express, com catálogo dinâmico, carrinho persistente em `localStorage` e finalização de pedidos diretamente pelo WhatsApp.

## Identidade Visual

- **Fundo principal (`userama-bg`)**: `#9A8B84`
- **Texto principal (`userama-text`)**: `#F1D8DF`
- **Variações derivadas**: tokens de superfície escura (`#594B45` / `#3A302C`) e superfície clara (`#F7EAEE`) com tinta escura (`#2E2420`) para garantir leitura confortável e contraste AA/AAA.
- **Tipografia**: Poppins (Google Fonts).

## Estrutura de Pastas

```text
├── server.ts                          # Servidor Express + integração Vite (dev) e dist (prod)
├── tailwind.config.ts                 # Tokens de cores e tipografia da USERAMA
├── index.html                         # SEO, Open Graph e fonte Poppins
├── .env.example                       # Variáveis de ambiente modelo
├── src/
│   ├── App.tsx                        # Rotas React Router e layout global
│   ├── main.tsx                       # Entrada React
│   ├── index.css                      # Tailwind CSS e regras de acessibilidade
│   ├── types/ecommerce.ts             # Tipagem estrita do front-end
│   ├── utils/formatters.ts            # Formatação BRL e gerador de link wa.me
│   ├── services/api.ts                # Cliente HTTP tipado para a API REST
│   ├── context/CartContext.tsx        # Estado global do carrinho com localStorage
│   ├── hooks/
│   │   ├── useCart.ts
│   │   └── useProducts.ts
│   ├── components/
│   │   ├── Logo.tsx                   # Marca tipográfica reutilizável <Logo />
│   │   ├── Navbar.tsx                 # Cabeçalho responsivo com menu mobile
│   │   ├── Footer.tsx                 # Rodapé com redes sociais e informações
│   │   ├── ProductCard.tsx            # Card editorial 3:4 de produto
│   │   ├── ProductImage.tsx           # Imagem com lazy loading e fallback seguro
│   │   ├── CartDrawer.tsx             # Gaveta lateral do carrinho e checkout WhatsApp
│   │   └── Toast.tsx                  # Feedback visual ao adicionar itens
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── CatalogPage.tsx
│   │   ├── ProductDetailPage.tsx
│   │   ├── AboutPage.tsx
│   │   ├── ContactPage.tsx
│   │   ├── ExchangePolicyPage.tsx
│   │   └── NotFoundPage.tsx
│   └── server/
│       ├── types/product.types.ts     # Tipagem da API REST
│       ├── data/
│       │   ├── categories.json        # 6 categorias da loja
│       │   └── products.json          # 12 produtos iniciais
│       ├── services/product.service.ts
│       ├── controllers/product.controller.ts
│       ├── routes/product.routes.ts
│       └── middleware/errorHandler.ts
```

## Configuração de Ambiente (.env)

1. Copie `.env.example` para `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure o número do WhatsApp da loja no formato internacional **sem símbolos** (`DDI + DDD + Número`):
   ```env
   VITE_WHATSAPP_NUMBER="5588999999999"
   PORT="3000"
   ```

## Instalação e Execução

```bash
# Instalar dependências
npm install

# Rodar ambiente de desenvolvimento (Express + Vite na porta 3000)
npm run dev

# Verificar tipagem TypeScript
npm run lint

# Gerar build de produção
npm run build

# Executar em produção
NODE_ENV=production npm start
```

## Endpoints da API REST

- `GET /api/products`: Lista todos os produtos. Aceita query params `category`, `search`, `sort` (`newest`, `price-asc`, `price-desc`) e `featured=true`.
- `GET /api/products/:id`: Retorna um produto por `id` ou `slug`.
- `GET /api/categories`: Lista todas as categorias disponíveis.

## Como Adicionar Novos Produtos

Edite o arquivo `src/server/data/products.json` adicionando um novo objeto seguindo o mesmo contrato (`id`, `slug`, `name`, `category`, `categoryLabel`, `price`, `description`, `composition`, `care`, `images`, `sizes`, `colors`, `featured`, `isNew`, `stock`, `createdAt`).

Para migrar para PostgreSQL ou MongoDB no futuro, basta substituir a leitura de arquivos em `src/server/services/product.service.ts` mantendo a mesma interface assíncrona.

## Sugestões de Melhorias Futuras

1. **Banco de Dados Persistente**: Migrar `products.json` e `categories.json` para PostgreSQL (com Drizzle ou Prisma) ou MongoDB.
2. **Painel Administrativo**: Criar área autenticada para cadastrar produtos, gerenciar estoque e atualizar preços sem editar arquivos manualmente.
3. **Cupons de Desconto**: Suporte a códigos promocionais aplicados no resumo da sacola e incluídos na mensagem do WhatsApp.
4. **Cálculo de Frete**: Integração com API dos Correios ou Melhor Envio via CEP para exibir prazo e valor estimado antes do envio do pedido.
