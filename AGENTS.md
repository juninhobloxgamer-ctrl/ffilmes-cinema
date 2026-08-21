# Idioma do Antigravity / Diretrizes

Sempre responda, comunique-se e forneça explicações em **Português do Brasil (pt-BR)**.

# Regra: Publicação do APK no botão de download

Quando o usuário disser **"baixar o apk"** (ou algo equivalente, como "joga o apk no botão", "abaixar o apk", "publica o apk"):

1. Pegue o arquivo `.apk` que o usuário indicar (ou o mais recente em Downloads/Desktop do usuário, se ele não disser o caminho).
2. Copie o arquivo para `public/downloads/ffilmes.apk` (crie a pasta `public/downloads` se necessário).
3. Confirme que o botão "Baixar" do header (link para `/downloads/ffilmes.apk`) agora faz o download do arquivo.

# Regra: Hospedagem do site (deploy assistido)

Quando o usuário disser **"vamos hospedar"**, **"subir o site"**, **"hospedar agora"** (ou equivalente):

1. **Guie passo a passo**: antes de qualquer comando, explique o que será feito e **peça permissão explícita** ("Posso...?"). O usuário concede e você executa automaticamente.
2. Fluxo padrão do deploy (na ordem):
   - Verificar/revisar `render.yaml` (ou preparar Cloud Run, se o usuário preferir Google).
   - Pedir que o usuário entre na conta (Render/Google) e forneça o token/CLI (ou autorize o login).
   - Rodar os comandos de deploy automaticamente após cada permissão concedida.
   - Ao final, confirmar o link público do site e reportar como ficou.
3. Resumo para lembrar: o usuário usará a hospedagem **gratuita** (Render free tier por padrão, Cloud Run free tier se ele escolher Google) e **não pode gerar custos**; se qualquer passo implicar cobrança, parar e avisar antes.
