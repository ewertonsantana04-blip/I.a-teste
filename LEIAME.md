# Helena - Assistente virtual (APK)

## Como gerar o APK
1. No GitHub, crie um repositorio novo (pode ser privado).
2. Envie TODOS os arquivos desta pasta (inclusive a pasta oculta `.github`).
3. Abra a aba **Actions**. O fluxo "Gerar APK" roda sozinho (leva uns 5 a 8 minutos).
   Se nao rodar, clique em "Gerar APK" > "Run workflow".
4. Quando terminar, abra a execucao e baixe **Helena-APK** (em "Artifacts").
5. Descompacte, passe o `app-debug.apk` para o celular e instale
   (permita "instalar apps de fontes desconhecidas").

## Para mudar a Helena
Edite `www/index.html`, envie ao GitHub e baixe o novo APK.
Nome e personalidade tambem podem ser mudados dentro do app, na engrenagem.

## Observacoes
- O botao de microfone pode nao funcionar dentro do APK (limitacao do WebView do Android). Voz de saida e chat funcionam.
- Chat e imagens usam um servico gratuito que precisa de internet.
