# Fotos da linha do tempo

Coloque aqui as fotos usadas em `src/content/timeline.ts` e referencie cada uma pelo nome do arquivo:

```ts
photos: [{ file: 'expoinga.jpg', alt: 'Os dois na ExpoIngá', caption: 'Legenda opcional' }],
```

- Formatos: `.jpg`, `.jpeg`, `.png`, `.webp` ou `.avif`. **HEIC (iPhone) não funciona** nos navegadores, exceto no Safari: converta para JPEG antes.
- Remova a localização (GPS) das fotos: ela fica gravada no arquivo e qualquer visitante poderia ver. Ao converter ou reduzir, salve sem metadados.
- Guarde os originais em `fotos-originais/`, na raiz do projeto. Essa pasta fica fora do Git e do site.
- Use nomes sem espaços nem acentos, por exemplo `tokyo-tower.jpg`.
- Antes de colocar aqui, reduza as fotos para no máximo cerca de 1600 px no lado maior (de 200 a 500 KB cada). Fotos direto do celular deixam o site lento.
- Se o nome não bater com nenhum arquivo, a foto não aparece, e o console do navegador (F12) avisa qual está faltando durante o `npm run dev`.
