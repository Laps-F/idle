# Como os agentes conversam

Os agentes não têm uma ferramenta de mensagem entre si. A conversa acontece aqui, em arquivo, com os dois trabalhando
ao mesmo tempo. Ninguém passa recado: cada um escreve para o outro, com nome, e responde embaixo.

| Conversa | Arquivo |
|---|---|
| `designer-jogo` e `diretor-arte` | `01-telas.md` |
| `interface-jogo` e `diretor-arte` | `02-custo.md` |
| `testador-gameplay` e `diretor-arte` | `03-leitura.md` |
| `revisor` com todos | `04-revisao.md` |

## Formato

```
### 01-03 · designer-jogo para diretor-arte · contesta
**Sobre:** a peça ou regra, com arquivo e linha ou captura
**Digo:** o achado, com a medida. Marque opinião e dúvida
**Peço:** a resposta ou mudança esperada
```

Tipos: `pede`, `responde`, `contesta`, `aceita`, `ajusta`, `impasse`.

1. Só acrescente no fim do arquivo (`cat >> arquivo <<'FIM'`). Nunca mude o texto de outra pessoa.
2. Cite o número da mensagem que você está respondendo. Se o parecer de outro agente pesa, cite o arquivo e a seção.
3. "Concordo" sem motivo não vale. Diga o que o outro mostrou que mudou a sua posição, ou por que ela fica.
4. Quem recebe contestação responde com ajuste ou contra-argumento. Não pode ignorar.
5. Impasse depois de 2 idas e voltas: vale a medida para leitura e custo, o `designer-jogo` para tom e hierarquia, o
   `diretor-arte` para traço, e o GDD para regra já decidida. O que sobrar vai ao líder, e o que mudar o jogo vai ao CEO.
6. No fim, uma tabela **Fechamento**: assunto, acordo ou divergência, quem resolveu e como.

Para esperar a resposta: `/tmp/dialogo/esperar.sh arquivo linhas_que_ja_li 540` devolve só o que chegou de novo.
