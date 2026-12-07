# Pandora

## Estrutura

```text
my-application/
├── frontend/
└── backend/
```

## Requisitos

- Node.js
- npm
- Expo CLI (utilizado via npx)

## Instalação

### Frontend (React Native)

```bash
cd frontend
npm install
npx expo install react-dom react-native-web
```

### Backend (Express)

```bash
cd backend
npm install
```

## Executar o projeto

### Frontend

Para testar no mobile, instale o Expo Go e execute:

```bash
cd frontend
npx expo start
```

Para executar no navegador:

```bash
npx expo start --web
```

### Backend

```bash
cd backend
npm run dev
```

### Database

### 1. Subir o container
Na raiz do projeto, inicie o banco de dados via Docker Compose:
```bash
docker compose up -d
```

### 2. Parâmetros de conexão

- Host: localhost
- Porta: 1521
- Database / Service Name: FREEPDB1
- Usuário: SYSTEM
- Senha: danco_de_babos

### 3. Criar o schema e as tabelas

Conectado ao FREEPDB1 como SYSTEM:

    Crie o usuário/schema pandora

```sql
CREATE USER pandora IDENTIFIED BY pandora123;
GRANT CONNECT, RESOURCE, UNLIMITED TABLESPACE TO pandora;
ALTER USER pandora QUOTA UNLIMITED ON USERS;
```
    
    Execute as queries em db/create_tables.sql

## Tecnologias

- React Native
- Expo
- React Native Web
- Express.js
- Oracle Database
