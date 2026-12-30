# Manual de deploy e execução

Este guia instala Docker e Node.js (via NVM), configura PostgreSQL, Redis, Evolution API e o backend Fastify, cria uma instância do WhatsApp e mostra como acompanhar os logs.

## 1. Requisitos e diretórios

Os comandos abaixo consideram Ubuntu/Debian com acesso `sudo`. O Docker Compose v2 é usado como `docker compose`. O Compose principal, em `backend/docker-compose.yml`, sobe PostgreSQL, Redis e Evolution API. O arquivo `backend/docker-compose.dev.yml` sobe o backend; ambos compartilham a rede Docker `app-network`.

```bash
cd /caminho/para/Jonas-SLara/chatbot_evolution_api/backend
```

Em produção, use uma máquina Linux atualizada e exponha somente as portas necessárias por firewall/reverse proxy. No compose atual, as portas são publicadas em `127.0.0.1`, então só ficam acessíveis pela própria máquina. Para acesso externo, configure um proxy HTTPS e ajuste a publicação de portas de forma consciente.

## 2. Instalar Docker Engine e Compose

Se já houver uma instalação Docker em uso, confira antes com `docker --version` e `docker compose version`. Em Ubuntu/Debian, instale pelo repositório oficial do Docker:

```bash
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
```

Use o ID e o codinome da distribuição automaticamente (`ubuntu` ou `debian`):

```bash
. /etc/os-release
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/$ID $VERSION_CODENAME stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
sudo systemctl enable --now docker
```

Valide a instalação:

```bash
sudo docker run --rm hello-world
docker compose version
```

Para executar Docker sem `sudo`, adicione seu usuário ao grupo `docker` e entre novamente na sessão:

```bash
sudo usermod -aG docker "$USER"
```

O grupo `docker` permite privilégios equivalentes a administrador no host. Se preferir, mantenha `sudo` em todos os comandos Docker.

## 3. Instalar NVM e Node.js

NVM é necessário para desenvolvimento ou execução direta do backend no host. O backend em contêiner usa Node da imagem `node:24-alpine` e não depende do NVM instalado na máquina.

Instale o NVM pelo instalador publicado no projeto e carregue-o no shell:

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
nvm install 24
nvm use 24
node --version
npm --version
```

Abra um novo terminal se `nvm` não for encontrado. O guia assume Node 24, em linha com o Dockerfile do backend.

## 4. Configurar variáveis de ambiente

Na pasta `chatbot_evolution_api/backend`, crie o arquivo local `.env` a partir do exemplo:

```bash
cp .env.example .env
```

Edite `.env` e troque todas as senhas e chaves de exemplo. O arquivo contém valores inventados e não deve ser usado como conjunto de credenciais de produção. Não compartilhe nem versione o `.env`.



```bash
docker build -t . --name backend_meta_bot
docker compose -f docker-compose.prod.yml up -d
```
