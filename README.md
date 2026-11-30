# Tiemi & Jean · 19.12.2026

Site do casamento: página inicial, **galeria pública** de fotos e vídeos, **envio de fotos e vídeos** identificado pelo nome e página de **presente via Pix** (QR Code e Pix copia e cola).

- **Frontend:** React 19 + TypeScript + Vite + React Router DOM + GSAP + CSS Modules
- **"Backend":** Google Apps Script publicado como Web App → arquivos no Google Drive dos noivos
- Sem servidor próprio, sem banco de dados, sem bibliotecas de componentes visuais

---

## Sumário

1. [Rodando localmente](#1-rodando-localmente)
2. [Variáveis de ambiente](#2-variáveis-de-ambiente)
3. [Arquitetura e decisões técnicas](#3-arquitetura-e-decisões-técnicas)
4. [Configuração do Google, passo a passo](#4-configuração-do-google-passo-a-passo)
5. [Segurança, privacidade e limites](#5-segurança-privacidade-e-limites)
6. [Operação no dia do casamento](#6-operação-no-dia-do-casamento)
7. [Publicação do site (para o QR Code)](#7-publicação-do-site-para-o-qr-code)
8. [Estrutura do projeto](#8-estrutura-do-projeto)
9. [Solução de problemas](#9-solução-de-problemas)

---

## 1. Rodando localmente

Requer **Node.js 20.19+** (ou 22.12+).

```bash
npm install
npm run dev
```

Abra http://localhost:5173. Para testar no celular na mesma rede Wi-Fi, use o endereço "Network" que o Vite mostra no terminal (ex.: `http://192.168.0.10:5173`).

| Comando             | O que faz                                     |
| ------------------- | --------------------------------------------- |
| `npm run dev`       | servidor de desenvolvimento                   |
| `npm run build`     | checagem de tipos + build de produção (`dist/`) |
| `npm run typecheck` | só a checagem de TypeScript                   |
| `npm run lint`      | ESLint                                        |
| `npm run preview`   | serve o build de produção localmente          |

> Enquanto `VITE_GOOGLE_APPS_SCRIPT_URL` estiver vazio, a galeria e o envio mostram um aviso claro de que o site ainda não foi conectado. **Não existe modo simulado.**

## 2. Variáveis de ambiente

Copie `.env.example` para `.env` (já existe um `.env` local, ignorado pelo Git):

```env
VITE_APP_NAME="Tiemi & Jean"
VITE_WEDDING_DATE="2026-12-19"
VITE_GOOGLE_APPS_SCRIPT_URL="https://script.google.com/macros/s/XXXX/exec"
VITE_MAX_FILE_SIZE_MB="50"
VITE_MAX_FILES_PER_UPLOAD="10"
```

- Tudo que começa com `VITE_` vai para o navegador e é **público**. A URL `/exec` é pública por natureza.
- **Nunca** coloque Client Secret, tokens, senhas ou chaves de Service Account aqui. O projeto não precisa de nenhum deles.
- O ID da pasta do Drive e os limites que valem de verdade ficam nas **Propriedades do script** do Apps Script (seção 4). Mantenha `VITE_MAX_FILE_SIZE_MB` igual a `MAX_FILE_SIZE_MB` do servidor.

## 3. Arquitetura e decisões técnicas

```
Celular / navegador (React)
  │  GET  .../exec?action=health | list
  │  POST .../exec   (Content-Type: text/plain, corpo JSON)
  │       uploadStart → uploadChunk (×N, pedaços de 4 MiB) → [uploadStatus após falha]
  ▼
Google Apps Script (Web App · Executar como: Eu · Acesso: Qualquer pessoa)
  │  valida nome, tipo, tamanho, assinatura do arquivo, limite/hora e espaço livre
  │  UrlFetchApp + token do dono → Drive API v3 (upload "resumable")
  ▼
Pasta PRIVADA no Drive dos noivos
  └── cada arquivo concluído: "Qualquer pessoa com o link → Leitor"
        ▲
        └── a galeria carrega <img>/<iframe> direto do Google (lh3.googleusercontent.com / drive.google.com)
```

### CORS: por que `text/plain`?

O Web App do Apps Script **não responde a requisições `OPTIONS`** (preflight). Por isso o frontend só faz "requisições simples":

- `GET` com parâmetros na URL;
- `POST` com `Content-Type: text/plain;charset=utf-8` e o JSON no corpo, sem headers customizados.

O Google responde com um redirecionamento 302 para `script.googleusercontent.com`, que devolve o JSON com `Access-Control-Allow-Origin: *`, e o `fetch` segue o redirecionamento sozinho. Pelo mesmo motivo **não** usamos `XMLHttpRequest.upload.onprogress`, que também força preflight. O progresso é medido a cada pedaço confirmado pelo Drive.

Alternativas avaliadas:

- **`google.script.run`**: só funciona dentro de uma página HTML servida pelo próprio Apps Script (HtmlService). O app React precisaria rodar num iframe do Google, sem React Router de verdade e com URLs feias. Descartado.
- **`ContentService`**: é o que usamos para responder em JSON.

Todo o código HTTP está em `src/services/googleAppsScript.ts`. Os componentes não fazem chamadas diretamente.

### Upload em pedaços (chunks) com retomada

- O `DriveApp.createFile` precisaria do arquivo inteiro na memória do Apps Script (limite prático de ~50 MB, já contando o base64). Em vez disso, o script abre uma **sessão de upload resumable** na Drive API e apenas **repassa** pedaços de 4 MiB (cerca de 5,6 MB em base64 por requisição).
- Se a conexão cair, o navegador espera (backoff de 1 s, 2 s, 4 s… e aguarda voltar a ficar online), pergunta ao servidor **quantos bytes o Drive já recebeu** (`uploadStatus`) e retoma dali, sem duplicar nem corromper o arquivo.
- A URL da sessão do Drive fica **só no servidor**, nas Propriedades do script. O navegador recebe apenas um `uploadId`.
- Os arquivos são enviados um de cada vez, o que é melhor para a banda do celular. A tela fica acesa (Wake Lock) e há aviso antes de fechar a aba.

### Nomes no Drive

`Ana_Julia_Souza_2026-12-19_001.jpg`: nome sem acentos, data de envio (horário de Brasília) e um número sequencial global reservado sob `LockService`. **Nunca há sobrescrita**, e cada arquivo também tem o ID único do Drive. O nome do convidado fica gravado nas propriedades do arquivo (`properties.author`) e na descrição.

### Remoção pelo próprio convidado

Quem enviou algo sem querer pode remover o arquivo sem login, mas **apenas os próprios envios**:

- No `uploadStart` o servidor gera um código aleatório de 64 caracteres (`deleteToken`) e o devolve só para quem está enviando.
- No Drive fica gravado apenas o **SHA-256** do código, em `appProperties`. Essas propriedades são privadas do script: não aparecem na galeria nem para outros apps.
- Para remover, o navegador envia `deleteMedia` com o ID do arquivo e o código. O servidor confere o hash (em tempo constante) e se o arquivo está na pasta do casamento. Só então retira o link público e move o arquivo para a **lixeira**, de onde os noivos ainda podem recuperá-lo por 30 dias.
- O código fica salvo no **localStorage** do navegador de quem enviou (exceção aprovada pelos noivos à regra de não usar LocalStorage). Assim o convidado pode remover os próprios envios a qualquer momento, desde que use o mesmo aparelho e o mesmo navegador. Se ele limpar os dados do navegador, usar uma aba anônima ou trocar de aparelho, só os noivos conseguem remover, direto no Drive.
- O localStorage guarda apenas `ID do arquivo → código`. Nenhuma foto, nome ou outro dado fica salvo. Quem tiver acesso ao aparelho consegue remover só o que foi enviado dele.
- Arquivos enviados antes desse recurso não têm código e só podem ser removidos pelos noivos.

### Visualização pública (decisão aprovada pelos noivos)

O Apps Script não consegue servir vídeos: não faz streaming, não atende range requests e tem limite de 6 min por execução. Por isso **cada arquivo concluído é compartilhado individualmente como "Qualquer pessoa com o link: Leitor"**. A **pasta continua privada** e ninguém recebe permissão de edição. Impactos na seção 5.

- Fotos: `https://lh3.googleusercontent.com/d/<ID>=w<largura>`, com fallback para `drive.google.com/thumbnail`. Arquivos HEIC aparecem convertidos pelo próprio Drive.
- Vídeos: player do Drive (`/file/d/<ID>/preview`) num iframe. Logo após o envio, o Drive leva alguns minutos para processar o vídeo.

## 4. Configuração do Google, passo a passo

> **Não é preciso criar projeto no Google Cloud, configurar OAuth nem gerar chaves.** O Apps Script usa um projeto padrão gerenciado automaticamente. O manifesto `appsscript.json` já ativa o serviço avançado "Drive API" nesse projeto.

> Os nomes de menus abaixo estão em português, com o nome em inglês entre parênteses. A interface do Google muda de vez em quando: se algum rótulo estiver um pouco diferente, procure o equivalente.

### Etapa A — Google Drive

1. **Escolha a conta proprietária.** Recomendação forte: uma **conta Gmail pessoal**, de preferência criada só para o casamento (ex.: um Gmail novo dos noivos).
   - Contas de empresa/Google Workspace costumam bloquear, por política do administrador, o compartilhamento "Qualquer pessoa" e o acesso anônimo a Web Apps. O projeto não funcionaria.
   - Uma conta dedicada isola cotas e armazenamento (15 GB grátis, compartilhados com Gmail e Fotos) e evita expor o nome/foto da conta pessoal na página do Drive.
2. Entre em https://drive.google.com com essa conta → **Novo** (New) → **Nova pasta** (New folder) → por exemplo `Casamento Tiemi & Jean`.
3. **Obtenha o ID da pasta:** abra a pasta. A URL fica assim:
   `https://drive.google.com/drive/folders/1AbCdEfGhIjKlMnOpQrStUvWxYz123456`
   O ID é o trecho depois de `/folders/` (sem `?usp=...`).
4. **Permissões:** **não compartilhe a pasta com ninguém.** Ela deve continuar como "Restrito". O script roda com a sua conta e compartilha apenas cada arquivo enviado, somente para leitura.

### Etapa B — Google Apps Script

1. Com a **mesma conta**, acesse https://script.google.com → **Novo projeto** (New project).
2. Clique em "Projeto sem título" (Untitled project), no topo, e renomeie, por exemplo `Casamento Tiemi & Jean – API`.
3. **Mostre o manifesto:** menu lateral → ⚙️ **Configurações do projeto** (Project Settings) → marque **Mostrar o arquivo de manifesto "appsscript.json" no editor** (Show "appsscript.json" manifest file in editor).
4. **Crie os arquivos.** Volte ao **Editor** (ícone `< >`):
   - Abra `appsscript.json` e substitua todo o conteúdo pelo de `google-apps-script/appsscript.json`.
   - Abra `Código.gs` / `Code.gs`, que já existe, e substitua o conteúdo pelo de `google-apps-script/Code.gs`.
   - Para cada arquivo restante, clique em **+** ao lado de "Arquivos" (Files) → **Script** e dê o nome **sem** `.gs` (o editor acrescenta sozinho): `Config`, `ValidationService`, `DriveService`, `UploadService`, `GalleryService`, `Setup`. Cole o conteúdo correspondente de `google-apps-script/`.
   - Salve (ícone de disquete ou Ctrl+S).
   - Confira em **Serviços** (Services), no menu do editor, se aparece **Drive**. Se não aparecer, clique em **+** → **Drive API** → **Adicionar** (Add).
5. **Configure as propriedades** (onde fica o ID da pasta): ⚙️ **Configurações do projeto** → seção **Propriedades do script** (Script Properties) → **Adicionar propriedade do script** (Add script property):

   | Propriedade            | Valor                     | Obrigatória |
   | ---------------------- | ------------------------- | ----------- |
   | `DRIVE_FOLDER_ID`      | o ID da Etapa A           | sim         |
   | `MAX_FILE_SIZE_MB`     | `50` (ou mais, ex.: `200`) | não         |
   | `MAX_UPLOADS_PER_HOUR` | `300`                     | não         |
   | `UPLOADS_ENABLED`      | `true`                    | não         |

   Clique em **Salvar propriedades do script** (Save script properties).
   > Não apague as propriedades `FILE_SEQUENCE` e `upload_...` que o script cria sozinho.
6. **Autorize o acesso ao Drive:** no editor, abra `Setup.gs`, escolha **`checkSetup`** no menu suspenso de funções (barra superior) → **Executar** (Run).
   - Aparece "Autorização necessária" (Authorization required) → **Revisar permissões** (Review permissions) → escolha a conta dos noivos.
   - Aparece "O Google não verificou este app" (Google hasn't verified this app). É esperado, porque o app é seu → **Avançado** (Advanced) → **Acessar "<nome do projeto>" (não seguro)** (Go to … (unsafe)).
   - Na tela de permissões, se houver caixas de seleção, marque todas (**Selecionar tudo** / Select all) → **Continuar/Permitir** (Continue/Allow).
   - Permissões pedidas: **Google Drive** (criar e compartilhar os arquivos na pasta) e **conectar a serviços externos** (o `UrlFetchApp` falar com a Drive API).
7. **Teste a execução:** o **Registro de execução** (Execution log) deve terminar com `Tudo certo!`. Em seguida, execute **`runSelfTest`**: ele faz um envio real de 1 pixel pelo mesmo fluxo do site, confere o compartilhamento e a listagem, testa a remoção (um código errado precisa ser recusado) e remove o arquivo de teste, que vai para a lixeira. Deve terminar com `Autoteste concluído com sucesso!`.

### Etapa C — Publicação como Web App

1. Botão azul **Implantar** (Deploy), no canto superior direito → **Nova implantação** (New deployment).
2. Ao lado de "Selecionar tipo" (Select type), clique na engrenagem ⚙️ → **App da Web** (Web app).
3. Preencha:
   - **Descrição:** `v1`
   - **Executar como** (Execute as): **Eu (seu e-mail)** (Me). O script roda com a permissão dos noivos, e é isso que permite gravar na pasta privada sem o convidado fazer login.
   - **Quem pode acessar** (Who has access): **Qualquer pessoa** (Anyone). *Não* escolha "Qualquer pessoa com Conta do Google", senão os convidados teriam de fazer login e o navegador bloquearia as chamadas.
4. **Implantar** (Deploy). Se pedir autorização de novo, repita o passo B.6.
5. Copie a **URL do app da Web** (Web app URL), que termina em **`/exec`**, e cole no `.env`:
   ```env
   VITE_GOOGLE_APPS_SCRIPT_URL="https://script.google.com/macros/s/AKfy.../exec"
   ```
   Reinicie o `npm run dev` (o Vite só lê o `.env` ao iniciar).
6. **Teste o endpoint** abrindo no navegador, numa janela anônima:
   - `https://script.google.com/macros/s/.../exec?action=health` → `{"ok":true,"data":{"status":"ok",...}}`
   - `https://script.google.com/macros/s/.../exec?action=list` → `{"ok":true,"data":{"items":[...]}}`

   Pelo terminal: `curl -L "https://script.google.com/macros/s/.../exec?action=health"` (o `-L` segue o redirecionamento).

**Quando o código `.gs` mudar:** **Implantar** → **Gerenciar implantações** (Manage deployments) → selecione a implantação → ícone de lápis ✏️ (Editar) → em **Versão** (Version) escolha **Nova versão** (New version) → **Implantar**. A **URL continua a mesma**. Se você criar uma "Nova implantação" em vez disso, a URL muda e o `.env` precisa ser atualizado.

> A opção "Implantações de teste" (Test deployments) gera uma URL `/dev` que só funciona logado como dono. Ela não serve para o site.

### Etapa D — Google Cloud

**Não é necessária.** `DriveApp`, `UrlFetchApp` e o projeto padrão do Apps Script são suficientes. A Drive API REST é usada apenas para o upload em pedaços (necessário para vídeos de celular, que passam facilmente de 50 MB) e é ativada pelo próprio manifesto, sem abrir o Console do Google Cloud.

## 5. Segurança, privacidade e limites

**Web App acessível a qualquer pessoa**

- Qualquer pessoa que descubra a URL `/exec` (ela está no código do site) consegue **enviar** arquivos e **listar** a galeria. Isso é inerente a "convidados enviam sem login". Uma "senha" no frontend seria pública e não protegeria nada.
- O Apps Script não expõe IP nem headers da requisição, então não dá para limitar por IP ou domínio.
- Mitigações implementadas:
  - validação de nome, tipo e tamanho;
  - verificação da assinatura binária do arquivo (impede enviar um `.exe` disfarçado de `.jpg`);
  - limite global por hora (`MAX_UPLOADS_PER_HOUR`);
  - checagem de espaço livre;
  - interruptor `UPLOADS_ENABLED=false` para encerrar os envios a qualquer momento;
  - moderação: mover um arquivo para a lixeira no Drive tira ele da galeria em até 60 s;
  - remoção pelo convidado exige o código secreto daquele envio, então ninguém apaga a foto de outra pessoa. Os arquivos removidos vão para a lixeira, não são apagados de vez.
- Nenhuma credencial sai do Google: o token OAuth é usado só dentro do script.

**Arquivos compartilhados por link (decisão aprovada)**

- Quem acessa o site vê todas as fotos e vídeos, que é o comportamento pedido.
- Os IDs dos arquivos aparecem no JSON da galeria, então alguém com o link direto do Drive consegue abrir *aquele* arquivo fora do site.
- A página do Drive (player de vídeo, link "Baixar") pode mostrar o nome e a foto da conta dona, mais um motivo para usar uma conta dedicada.
- A pasta não é compartilhada: ninguém consegue listar o conteúdo dela pelo Drive nem editar nada.

**Cotas do Apps Script (conta Gmail gratuita)**

| Item                                  | Limite aproximado      | Impacto                                                                 |
| ------------------------------------- | ---------------------- | ----------------------------------------------------------------------- |
| Tempo por execução                    | 6 min                  | cada pedaço leva de 1 a 3 s, sem risco                                   |
| Execuções simultâneas                 | 30                     | com "Executar como: Eu", todos os convidados somam. A galeria tem cache de 60 s |
| Chamadas `UrlFetchApp`                | 20.000/dia             | ~1 por pedaço de 4 MiB + 2 por arquivo                                  |
| Leituras/gravações de propriedades    | 50.000/dia             | ~2 a 6 por arquivo                                                      |
| Armazenamento Drive                   | 15 GB (grátis)         | vídeos enchem rápido. O script recusa envios quando não há espaço         |

Com 150 convidados enviando algumas dezenas de fotos e vídeos curtos, os números ficam bem abaixo dos limites. Se aparecer "Muitos envios ao mesmo tempo", o próprio site tenta de novo automaticamente.

## 6. Operação no dia do casamento

- **Antes:** rode `runSelfTest` e abra `?action=health`. Confira o armazenamento livre no Drive.
- **Moderação:** no Drive, mova o arquivo para a lixeira. Ele sai da galeria em até 1 minuto.
- **Encerrar envios:** Propriedades do script → `UPLOADS_ENABLED` = `false`. Vale na hora, sem reimplantar.
- **Fotos do fotógrafo ou dos noivos:** coloque os arquivos na pasta e execute `shareManuallyAddedFiles` em `Setup.gs`. Eles aparecem na galeria assinados como "Tiemi & Jean".
- **Logs:** menu **Execuções** (Executions) no Apps Script.

## 7. Publicação do site (para o QR Code)

O build (`npm run build`) gera arquivos estáticos em `dist/`, que podem ser hospedados em qualquer hospedagem estática gratuita (Vercel, Netlify, Cloudflare Pages, Firebase Hosting…). Dois cuidados:

1. Defina as variáveis `VITE_*` no painel da hospedagem **antes do build**, porque elas entram no build.
2. Configure o **fallback de SPA** (todas as rotas → `index.html`), para que `/galeria` e `/upload` funcionem ao abrir o link direto ou o QR Code.

## 8. Estrutura do projeto

```text
google-apps-script/        # código do Web App (copiar para script.google.com)
├── Code.gs                # doGet/doPost, roteamento, formato de resposta e erros
├── Config.gs              # constantes e leitura das Propriedades do script
├── ValidationService.gs   # nome, tipo, tamanho, pedaços, assinatura binária
├── DriveService.gs        # Drive API v3: sessão resumable, permissões, listagem
├── UploadService.gs       # fluxo uploadStart / uploadChunk / uploadStatus / deleteMedia
├── GalleryService.gs      # listagem paginada com cache
├── Setup.gs               # checkSetup, runSelfTest, shareManuallyAddedFiles
└── appsscript.json        # manifesto: escopos, Drive API, fuso, Web App

src/
├── animations/            # registro do GSAP + usePageAnimations (entrada e rolagem)
├── components/            # Header, Navigation, Footer, PageHeading, Gallery, MediaViewer, Upload, ConfirmButton
├── hooks/                 # useGallery, useUploadQueue, useOwnUploads, useWakeLock
├── pages/                 # Home (seções), Gallery, Upload, Pix, NotFound
├── routes/router.tsx      # rotas: /, /galeria, /upload, /pix
├── services/googleAppsScript.ts  # ÚNICO ponto de comunicação HTTP
├── styles/                # variables.css (tokens) + global.css
├── types/media.ts         # interfaces Media, GalleryPage, ServerHealth
├── utils/                 # formatação, validação de arquivos, Pix (BR Code) e cópia
└── config.ts              # leitura das variáveis VITE_*
```

**Animações:** os elementos são marcados com `data-animate="title" | "fade"` (entrada da página) e `data-reveal` (ao rolar), e o hook `usePageAnimations` cuida do resto. Com "reduzir movimento" ativo no sistema, nada é animado.

**Evoluindo a Home:** cada bloco é uma seção em `src/pages/Home/sections/`. Para publicar "Nossa história", por exemplo, crie `OurStory.tsx`, inclua em `HomePage.tsx` e remova o item correspondente de `Upcoming.tsx`.

**Pix:** a página `/pix` gera no próprio navegador o QR Code e o "Pix copia e cola" estático (BR Code do Banco Central, com CRC16), sem valor fixo: quem contribui escolhe o valor no app do banco. Os dados (chave, titular e cidade) ficam em `src/config.ts` e podem ser trocados pelas variáveis `VITE_PIX_KEY`, `VITE_PIX_HOLDER_NAME` e `VITE_PIX_CITY`. São dados públicos por natureza, porque aparecem no próprio QR Code. O gerador está em `src/utils/pix.ts`, e o QR Code é desenhado em SVG com a biblioteca `qrcode-generator`, sem dependências. Ao trocar a chave, teste com um Pix de valor baixo antes de divulgar.

## 9. Solução de problemas

| Sintoma                                                        | Causa provável / solução                                                                                     |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| "O site ainda não foi conectado ao Google Apps Script"         | `VITE_GOOGLE_APPS_SCRIPT_URL` vazio. Preencha e reinicie o `npm run dev`.                                       |
| "Não foi possível conectar ao servidor" com internet ok        | Implantação com acesso diferente de **Qualquer pessoa**, ou URL `/dev` em vez de `/exec`. Confira na Etapa C. |
| "Resposta inesperada do Google Apps Script"                    | URL errada ou implantação antiga. Abra `?action=health` no navegador para ver a resposta.                       |
| "O servidor ainda não foi configurado (DRIVE_FOLDER_ID…)"      | Propriedade ausente ou com espaços. Etapa B.5.                                                                  |
| "O servidor não tem permissão…" / `DRIVE_FORBIDDEN`            | Execute `checkSetup` de novo e reautorize. Confira se a pasta pertence à mesma conta.                           |
| Mudei o `.gs` e nada mudou                                     | Falta publicar **Nova versão** em Gerenciar implantações.                                                       |
| Vídeo mostra "processando" / sem miniatura                     | Normal nos primeiros minutos após o envio.                                                                      |
| Foto aparece como "Prévia indisponível"                        | Arquivo colocado manualmente sem compartilhamento. Execute `shareManuallyAddedFiles`.                           |
