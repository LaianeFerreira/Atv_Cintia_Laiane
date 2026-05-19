# GoldenWear Boutique 👕

Aplicativo mobile de e-commerce de roupas premium com sistema integrado de fidelidade (gamificação) desenvolvido para a disciplina de **Desenvolvimento de Aplicativos Mobile**.

**Integrantes da Dupla:**
- **CINTIA**
- **LAIANE**

**Tema Escolhido:** Loja de Roupas
**Cor Principal:** `#F7DC6F` (Amarelo Ouro)

---

## 🚀 Como Executar o Projeto

Este projeto foi construído utilizando **Expo SDK 51** e **React Native**, estruturado de forma limpa e modular para garantir total compatibilidade com simuladores físicos, emuladores e especialmente com a **opção Web do Expo Snack** (sem erros de compilação ou telas vermelhas).

### Rodando Localmente
1. Certifique-se de ter o **Node.js** instalado em sua máquina.
2. Navegue até a pasta do projeto:
   ```bash
   cd goldenwear-app
   ```
3. Instale as dependências necessárias:
   ```bash
   npm install
   ```
4. Inicie o servidor do Expo:
   ```bash
   npx expo start
   ```
5. Escaneie o QR Code com o aplicativo **Expo Go** (Android/iOS) ou pressione `w` para abrir na versão Web.

---

## 🛠️ Justificativas Teóricas (Exigências da Atividade)

### 1. Tipo de Navegação Utilizada e Motivo da Escolha
Adotamos uma abordagem de **Navegação Híbrida**:
- **Abas Inferiores (Bottom Tab Navigation)**: Para gerenciar o acesso direto às 4 seções principais da aplicação (`Início`, `Carrinho`, `Pedidos` e `Perfil`).
- **Pilha (Stack Navigation)**: Para gerenciar fluxos sequenciais e detalhados como a autenticação (`Login`, `Cadastro` e `Recuperar Senha`), o processo de finalização de compras (`Endereço`, `Pagamento` e `Confirmação de Pedido`) e telas internas (`Detalhe do Produto`, `Avaliações`, `Rastreamento`, `Devolução` e telas de gamificação).

**Motivo da Escolha**:
A navegação por abas inferiores (Bottom Tab) é o padrão de usabilidade consolidado para aplicativos de e-commerce (como Amazon, Mercado Livre e Zara). Ela coloca os destinos principais ao alcance do polegar do usuário com um único clique, otimizando a taxa de conversão. A navegação em pilha (Stack) entra como complemento perfeito para gerenciar as rotas ramificadas e lineares, fornecendo botões de retorno automáticos e preservando o histórico sem poluir a barra de navegação global.

### 2. Estratégia de Gamificação e Motivo da Escolha
**Nome da Estratégia**: *Golden Club Loyalty* (Clube de Fidelidade Golden)
- **Acúmulo de Pontos**:
  - Cada pedido finalizado concede **+150 pontos**.
  - Cada avaliação com comentário de produto comprado concede **+50 pontos**.
  - Conclusão de Desafios Ativos (Ex: "Compre 3x este mês" concede **+200 pontos**).
- **Subida de Nível**:
  - **Nível Bronze** (0 - 300 pts): Nível inicial de adesão.
  - **Nível Prata** (301 - 1000 pts): Desbloqueia 5% de cashback simulado nas compras e 1 cupom de frete grátis mensal.
  - **Nível Ouro** (1001+ pts): Desbloqueia 10% de cashback simulado, frete grátis ilimitado nas compras e atendimento prioritário.
- **Resgate de Recompensas**:
  - Na tela de conquistas, o usuário pode trocar seus pontos acumulados por cupons de desconto aplicáveis no carrinho (Ex: Cupom de R$ 10 por 200 pts, Cupom de R$ 25 por 500 pts).

**Motivo da Escolha**:
A gamificação baseada em acúmulo de pontos e progressão de níveis gera o fenômeno psicológico do *Endowed Progress Effect* (Efeito do Progresso Herdado), estimulando o usuário a continuar consumindo no app para não perder o status alcançado (retenção). Os desafios mensais criam recorrência e as recompensas por avaliações nutrem a plataforma com reviews reais, aumentando o valor social dos produtos à venda.

---

## 🎨 Identidade Visual e Estilo

- **Paleta de Cores**: Baseada na cor principal solicitada **#F7DC6F** (amarelo dourado), combinada com tons neutros escuros (`#1C1C1E` - preto fosco premium) e superfícies limpas (`#FFFFFF`), criando um contraste de luxo semelhante a grandes marcas de joias e boutiques de vestuário.
- **Logotipo**: Um ícone de bolsa e cabide estilizado com o monograma **GW (GoldenWear)**, integrado com a marca de autoria **"GW by Cintia & Laiane"** presente no cabeçalho de todas as telas.
- **Padrão Visual**: Bordas arredondadas (12dp), sombras suaves e feedbacks visuais em tempo real para campos validados (verde para sucesso, vermelho para erros).

---

## 📋 Funcionalidades e Validações Implementadas

1. **Validação Rigorosa em Tempo Real**:
   - Campos nulos ou vazios geram alertas e feedbacks sob o input.
   - **E-mail**: Validação de formato regex.
   - **CPF**: Validação matemática dos dígitos verificadores (calculando os 2 dígitos).
   - **Telefone**: Máscara automática `(XX) XXXXX-XXXX` ou `(XX) XXXX-XXXX` e tamanho mínimo de dígitos.
   - **Data de Nascimento**: Formato `DD/MM/AAAA` e restrição de idade (mínimo 16 anos).
   - **Senha**: Requisito de comprimento mínimo (6 caracteres) e confirmação de igualdade.
   - **Cartão de Crédito**: Validação de 16 dígitos, formato de validade `MM/AA` e código CVV.
2. **Integração AsyncStorage**:
   - Persistência dos dados de produtos (seed automático de 20 itens).
   - Cadastro e login persistentes (com suporte para contas locais).
   - Salvamento automático de pedidos realizados e favoritos.
   - Histórico de gamificação (pontos, níveis, conquistas).
3. **Autenticação DummyJSON Auth API**:
   - Integração ativa via POST em `https://dummyjson.com/auth/login`. Permite autenticar diretamente com usuários fictícios da API (Ex: usuário: `emilys` / senha: `emilyspass`) com fallback local caso queira criar sua própria conta e vê-la gravada no AsyncStorage.
4. **Carrinho Inteligente**:
   - Cálculo automático de quantidade de itens e somatórios.
   - Frete grátis automático aplicado caso o usuário atinja o Nível Ouro da gamificação.
   - Aplicação de cupons de descontos (cupons padrão da loja: `GOLDEN10`, `BOASVINDAS`, e cupons gerados pelo resgate de pontos).
