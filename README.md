# TV de Aland

TV em HTML com estúdio local, tela independente e página pública de programação sincronizada.

## Arquivos

- `index.html` — início.
- `studio.html` — estúdio local com biblioteca e efeitos.
- `tv-de-aland.html` — tela separada que recebe o sinal do estúdio no mesmo navegador.
- `publico.html` — exibição da grade publicada.
- `grade.html` — editor de grade que baixa o JSON.
- `programacao.json` — horários, títulos, caminhos e duração dos programas.
- `midia/` — imagens e vídeos da programação.
- `publicar.js` — prepara o pacote de mídia no estúdio.
- `player-publico.js` — reproduz a programação publicada.

## Publicar

1. Coloque os arquivos na raiz do seu repositório GitHub, incluindo a pasta `midia`.
2. Em **Settings → Pages**, selecione **Deploy from a branch**, a branch publicada e a pasta `/` (root).
3. Compartilhe o endereço da página publicada seguido de `/publico.html`.

## Atualizar a programação

No **TV Studio**, importe uma imagem ou vídeo, coloque na tela e clique em
**Preparar TV pública**. O navegador baixa `programacao-tv.zip` com a mídia
selecionada e a programação. Extraia o ZIP e envie `programacao.json` para
a raiz e os arquivos de `midia/` para a pasta de mesmo nome no GitHub.
Após a publicação do Pages, os espectadores recebem a grade atualizada.
O botão **Prévia local** abre apenas uma janela no seu navegador.

O pacote inclui a seleção atual, com áudio opcional e ajustes básicos de imagem.
Para montar vários programas, use o editor de grade abaixo.

1. Adicione seus vídeos e imagens à pasta `midia` no repositório.
2. Abra `grade.html`, informe o início, os caminhos relativos (por exemplo, `midia/programa.mp4`) e as durações em segundos.
3. Baixe o JSON e substitua `programacao.json` no repositório. Publique as alterações.
4. A página pública consulta a grade a cada 30 segundos depois que a publicação estiver disponível.

A grade se repete e usa o relógio de cada aparelho para calcular a posição. Use a duração real de cada vídeo. O navegador pode exigir um clique para liberar o áudio. Para testar a grade localmente, sirva esta pasta por HTTP, pois a página pública carrega o JSON com fetch.

## Limites

GitHub Pages hospeda arquivos estáticos. Esta versão reproduz mídia já publicada em horários sincronizados. Ela não envia vídeo da câmera ou do estúdio ao público em tempo real. O estúdio local continua transmitindo para a janela local da TV. Para uma transmissão real, é necessário um servidor de vídeo acessível pela internet.

O GitHub Pages tem limites de tamanho e tráfego. Consulte a documentação oficial antes de incluir muitos vídeos.
