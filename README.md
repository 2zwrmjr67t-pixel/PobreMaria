# Pobre Maria
### Gastronomia com Identidade

Receituário pessoal da Família Marques Silva. Sul do Brasil, influências gaúchas, argentinas e uruguaias.

Site: https://2zwrmjr67t-pixel.github.io/PobreMaria/

## Estrutura (v2 · nov/2026)

```
index.html      ← app: início com grade de fotos, busca, receita e modo de cozinhar
receitas.js     ← dados das receitas exibidas no site
fotos/          ← fotos das receitas (sem EXIF/GPS), <id>-1.jpg = capa
fotos/mini/     ← miniaturas das listas: mesma foto, 540 px de largura, mesmo nome
fontes/         ← Cormorant Garamond e Source Serif 4 (licença OFL)
sw.js           ← funcionamento sem internet
videos/         ← clipes curtos (H.264 720p, mudos) + quadro de capa .jpg
receitas/       ← cada receita em .md, padrão em receitas/_PADRAO.md
v1/             ← versão anterior do site, guardada como referência
```

Receitas são cadastradas e editadas pelo Claude, a pedido do João: o .md é revisado e o `receitas.js` atualizado junto.

## Princípios técnicos

- Tudo em gramas; líquidos 1:1.
- **Flor de sal como amplificador, nunca como competidor.** Dose mínima, ponto único.
- **Fermentação fria como estrutura, não adaptação.**
