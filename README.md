# RotinaApp

Aplicativo mobile para não esquecer tarefas quando você está perto do
local onde elas devem ser feitas (mercado, banco, retirar documento, etc).

Feito com **Expo (React Native)** + **Supabase** (autenticação e banco de
dados) + **react-native-maps** + **expo-location** + **expo-notifications**.

---

## 1. Pré-requisitos

- Node.js 18+ instalado no computador
- Conta gratuita no [Supabase](https://supabase.com)
- App **Expo Go** instalado no celular ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Celular e computador na **mesma rede Wi-Fi**

---

## 2. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (gratuito).
2. No painel do projeto, vá em **SQL Editor** → **New query**, cole o
   conteúdo do arquivo `supabase/schema.sql` (deste projeto) e clique em
   **Run**. Isso cria a tabela `tarefas` já com RLS configurado, para que
   cada usuário só veja suas próprias tarefas.
3. Vá em **Settings → API** e copie:
   - **Project URL**
   - **anon public key**
4. (Opcional, recomendado para testes rápidos) Em **Authentication →
   Providers → Email**, você pode desativar a exigência de confirmação de
   e-mail (**"Confirm email"**) para conseguir logar imediatamente após o
   cadastro, sem precisar clicar em um link no e-mail.

---

## 3. Configurar o projeto localmente

Na raiz do projeto:

```bash
# 1. Instale as dependências
npm install

# 2. Copie o arquivo de variáveis de ambiente
cp .env.example .env
```

Abra o arquivo `.env` e preencha com os dados do seu projeto Supabase:

```
EXPO_PUBLIC_SUPABASE_URL=https://SEU-PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua-anon-key-aqui
```

---

## 4. Rodar no celular com Expo Go

```bash
npx expo start
```

Isso abre um QR Code no terminal (e no navegador). Com o app **Expo Go**
aberto no celular:

- **Android**: use a opção "Scan QR code" dentro do app Expo Go.
- **iOS**: use a câmera nativa do iPhone para escanear o QR Code — ela vai
  oferecer para abrir no Expo Go.

O app deve carregar automaticamente no celular.

> Se o celular não conseguir conectar, tente rodar `npx expo start --tunnel`
> (mais lento, mas funciona mesmo em redes diferentes/restritas).

---

## 5. Primeiro uso

1. Na tela inicial, toque em **"Cadastre-se"**, crie uma conta com e-mail e
   senha.
2. Faça login.
3. Toque no botão **+** para criar sua primeira tarefa: dê um título,
   escolha a prioridade e toque no mapa para marcar o local (ex.: o
   mercado onde você precisa passar).
4. Salve. A tarefa aparecerá na lista e como um pin colorido na aba
   **Mapa** (vermelho = alta, amarelo = média, verde = baixa).
5. Vá em **Configurações** para ativar as permissões de notificação e
   localização, e ajustar o raio de alerta (distância em metros para
   considerar que você "chegou perto" do local).

---

## 6. Sobre a verificação de proximidade (IMPORTANTE)

O app verifica sua distância até as tarefas pendentes com local cadastrado
e dispara uma notificação quando você entra no raio configurado.

- **Dentro do Expo Go**: essa verificação funciona em **primeiro plano**,
  ou seja, enquanto o app está aberto (mesmo em segundo plano do sistema,
  por um tempo limitado). O app checa sua localização a cada 30 segundos.
  Isso é suficiente para testar e demonstrar a funcionalidade.
- **Monitoramento contínuo em segundo plano** (com o app completamente
  fechado) depende de `expo-location` + `expo-task-manager` rodando em
  segundo plano. Isso **não é suportado dentro do Expo Go** (limitação do
  próprio Expo, tanto no Android quanto no iOS) — é necessário gerar um
  **development build** próprio do app. O código já está preparado para
  isso em `src/services/backgroundLocationTask.js`. Para gerar esse build:

```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --profile development --platform android
```

Depois de instalar esse build de desenvolvimento no celular (em vez do
Expo Go), o monitoramento em segundo plano passa a funcionar
automaticamente.

---

## 7. Estrutura do projeto

```
rotinaapp/
├── App.js                        # Ponto de entrada, providers e verificação periódica
├── app.json                      # Configuração do Expo (permissões, plugins)
├── supabase/schema.sql           # Script de criação da tabela + RLS
└── src/
    ├── lib/supabase.js           # Cliente Supabase
    ├── contexts/AuthContext.js   # Sessão, login, cadastro, logout
    ├── navigation/               # Stack de auth + Tabs (Tarefas, Mapa, Config)
    ├── screens/
    │   ├── Auth/                 # Login e Cadastro
    │   ├── Tasks/                # Lista, formulário e detalhe de tarefas
    │   ├── Map/                  # Mapa com pins coloridos por prioridade
    │   └── Settings/             # Raio de alerta e permissões
    ├── services/
    │   ├── taskService.js        # CRUD de tarefas no Supabase
    │   ├── locationService.js    # Permissões, distância e verificação de proximidade
    │   ├── notificationService.js# Notificações locais
    │   └── backgroundLocationTask.js # Tarefa de localização em segundo plano
    ├── components/                # TaskItem, PriorityBadge, FilterBar, LoadingOverlay
    └── utils/                     # constants.js, distance.js
```

---

## 8. Problemas comuns

- **"Invalid API key" ou tela branca**: confira se preencheu corretamente
  o `.env` e reinicie o `npx expo start` (variáveis de ambiente só são
  lidas ao iniciar o servidor).
- **Mapa não aparece**: no Expo Go, o mapa usa Apple Maps (iOS) ou Google
  Maps (Android) sem necessidade de chave de API — funciona
  imediatamente. Se aparecer em branco no Android, verifique sua conexão
  com a internet no celular.
- **Notificação não chega**: verifique se concedeu a permissão de
  notificações em Configurações → Ativar notificações, e se o app está
  aberto (ver seção 6 sobre limitações do Expo Go).
