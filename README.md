# Pousada Alto da Maroca

Site institucional da pousada no bairro Paulas, em São Francisco do Sul. O site usa HTML, CSS e JavaScript, com fotografias e fontes locais. Não há dependências para instalar.

## Executar

Com Node.js 24, abra um terminal na pasta do projeto e execute:

```sh
node scripts/site.mjs serve
```

Acesse [a prévia local](http://127.0.0.1:4173). Também é possível abrir `index.html` diretamente para consultar a página estática.

## Verificar e gerar a versão final

```sh
node scripts/site.mjs check
node scripts/site.mjs build
node scripts/site.mjs preview
```

O comando `check` verifica a sintaxe do JavaScript e as referências locais. `build` reúne o HTML e os recursos em `dist/`. `preview` serve o conteúdo dessa pasta para conferência no navegador. As alternativas com npm são `npm run dev`, `npm run check`, `npm run build` e `npm run preview`.

## Vercel

Ao importar o repositório, use a raiz do projeto. O `vercel.json` executa o build, dispensa a instalação de dependências e indica `dist/` como a pasta a servir.

## Atualizar conteúdo

- `index.html` contém as seções, o endereço e os links de contato. Atualize as referências marcadas com `data-contact-source` para trocar o WhatsApp, o Instagram ou o Google Maps. O link do Instagram aponta para a página inicial do serviço até que o perfil oficial seja informado.
- `assets/js/site.js` reúne as mensagens de WhatsApp e as interações de navegação, galeria e contato.
- `assets/css/site.css` contém a paleta, a tipografia e a composição responsiva. Os arquivos de fontes e suas licenças estão em `assets/fonts/`.
- `assets/images/` contém os JPGs da página. A abertura seleciona `hero-mobile.jpg` até 767 px e `hero-desktop.jpg` em larguras maiores.
- `assets/brand/` contém o monograma, o favicon, as assinaturas vetoriais e a arte de compartilhamento com 1200 × 630 px. Quando houver um endereço definitivo, ajuste `og:image` para o URL absoluto dessa arte.
