# 📋 RotinaApp

Aplicativo mobile desenvolvido com **React Native + Expo** que resolve um problema do cotidiano: esquecer de realizar uma tarefa quando se está próximo do local onde ela deveria ser feita.

O usuário cria tarefas vinculadas a coordenadas geográficas. Quando o dispositivo detecta proximidade com um local cadastrado, o app exibe uma notificação lembrando das tarefas pendentes naquele ponto.

---

## 🚀 Funcionalidades

- ✅ Cadastro e login com e-mail e senha
- ✅ Logout e proteção de rotas autenticadas
- ✅ CRUD completo de tarefas
- ✅ Filtros por prioridade (alta, média, baixa) e status
- ✅ Marcar tarefa como concluída
- ✅ Vincular tarefa a um local no mapa (latitude e longitude)
- ✅ Visualizar tarefas no mapa com pins coloridos por prioridade
- ✅ Ver detalhes da tarefa ao clicar em um pin
- ✅ Centralizar mapa na localização atual do usuário
- 🔜 Notificações ao se aproximar de um local com tarefa pendente
- 🔜 Verificação periódica de proximidade em segundo plano

---

## 🛠️ Tecnologias

| Tecnologia | Uso |
|---|---|
| [React Native](https://reactnative.dev/) | Framework mobile |
| [Expo](https://expo.dev/) | Plataforma de desenvolvimento |
| [Supabase](https://supabase.com/) | Backend (Auth + Banco de dados) |
| [React Navigation](https://reactnavigation.org/) | Navegação entre telas |
| [Leaflet.js](https://leafletjs.com/) | Mapa interativo via WebView |
| [expo-location](https://docs.expo.dev/versions/latest/sdk/location/) | Localização do dispositivo |

---

## 📦 Instalação

### Pré-requisitos

- Node.js instalado
- Expo CLI (`npm install -g expo-cli`)
- Conta no [Supabase](https://supabase.com/)

### Passos

**1. Clone o repositório:**
```bash
git clone https://github.com/CaetanoSouto/RotinaApp.git
cd RotinaApp
```

**2. Instale as dependências:**
```bash
npm install
```

**3. Configure as variáveis de ambiente:**

Crie um arquivo `.env` na raiz do projeto:
```
EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=SUA_CHAVE_ANON
```

> Encontre esses valores em: Supabase Dashboard → Project Settings → API

**4. Configure o banco de dados no Supabase:**

Acesse o **SQL Editor** do seu projeto Supabase e execute:

```sql
CREATE TABLE tarefas (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  titulo      TEXT NOT NULL,
  descricao   TEXT,
  prioridade  TEXT NOT NULL CHECK (prioridade IN ('alta', 'media', 'baixa')),
  status      TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'concluida')),
  data_limite DATE,
  latitude    DOUBLE PRECISION,
  longitude   DOUBLE PRECISION,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE tarefas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuário lê suas tarefas" ON tarefas FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Usuário cria suas tarefas" ON tarefas FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Usuário edita suas tarefas" ON tarefas FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Usuário exclui suas tarefas" ON tarefas FOR DELETE USING (auth.uid() = user_id);
```

**5. Rode o projeto:**
```bash
npx expo start
```

---

## 📁 Estrutura do projeto

```
RotinaApp/
├── App.js                          # Ponto de entrada
├── .env.example                    # Modelo de variáveis de ambiente
└── src/
    ├── theme.js                    # Paleta de cores e espaçamentos
    ├── lib/
    │   ├── supabase.js             # Cliente Supabase
    │   ├── tarefasService.js       # CRUD de tarefas
    │   └── useLocalizacao.js       # Hook de localização GPS
    ├── contexts/
    │   └── AuthContext.js          # Gerenciamento de sessão
    ├── navigation/
    │   ├── RootNavigator.js        # Proteção de rotas
    │   ├── AuthStack.js            # Pilha de autenticação
    │   └── AppTabs.js              # Abas do app autenticado
    ├── components/
    │   ├── MapaLeaflet.js          # Mapa Leaflet via WebView
    │   └── DetalheTarefaModal.js   # Modal de detalhe do pin
    └── screens/
        ├── LoginScreen.js
        ├── CadastroScreen.js
        ├── TarefasScreen.js        # Lista com filtros e CRUD
        ├── TarefaModal.js          # Formulário de criação/edição
        └── MapaScreen.js           # Mapa com pins das tarefas
```

---

## 🗺️ Como funciona o mapa

O mapa é renderizado com **Leaflet.js** dentro de um componente WebView, o que garante compatibilidade tanto no **navegador web** quanto no **Expo Go** (Android/iOS).

- Pins **vermelhos** → prioridade alta
- Pins **amarelos** → prioridade média
- Pins **verdes** → prioridade baixa
- Pins com **opacidade reduzida** → tarefas concluídas

Ao criar ou editar uma tarefa, é possível escolher o local diretamente no mapa — basta clicar ou arrastar o pin azul.

---

## 🔐 Autenticação e segurança

- Autenticação via **Supabase Auth** (e-mail e senha)
- Sessão persistida com **AsyncStorage**
- Rotas protegidas — redirecionamento automático para login quando não autenticado
- **Row Level Security (RLS)** no banco de dados — cada usuário acessa apenas suas próprias tarefas

---

## 📅 Cronograma de desenvolvimento

| Semana | Período | Status |
|---|---|---|
| Semana 1 | 08/06 – 15/06 | ✅ Concluída |
| Semana 2 | 15/06 – 22/06 | ✅ Concluída |
| Semana 3 | 22/06 – 29/06 | ✅ Concluída |
| Semana 4 | 29/06 – 06/07 | 🔜 Em andamento |

---

## 👨‍💻 Autor

**Caetano Souto**  
[github.com/CaetanoSouto](https://github.com/CaetanoSouto)
