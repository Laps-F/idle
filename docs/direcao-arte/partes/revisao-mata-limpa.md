# Revisão da mata limpa e das portas (tarefa 26)

Do `revisor`, em 28/12/2026, resumida pelo líder. **Serve para juntar ao `main`.** Revisado: `05d83de..269d8b5`. O último conserto
(`5292240`) veio depois: foi conferido pelo líder, e os 1020 testes passam.

## O que ele achou, e como ficou

| Achado | Gravidade | Como ficou |
|---|---|---|
| O mato da sobra derrubava os quadros em tela grande ou de nitidez dupla (de 60 para 23 a 46) | média | Faixas só nos lados. 60 com nitidez 2. Em 2560 x 1440, 53 a 60, com uma rodada de 42 a 44, sem placa de vídeo |
| Chave repetida nas portas, erro do React no console | média | Consertado, sem teste que pegue a volta |
| O nome da virada sumiu para o leitor de tela | média | Voltou, em frase escondida e educada, com teste |
| Seis regras novas sem teste | média | As seis têm teste, conferido quebrando cada uma |
| Com 10 bênçãos, os botões dos detalhes saíam da tela | média | Os botões ficam sempre à vista, e só o miolo rola |
| Texto grande em 1024 x 768, barras sem valor, memória ao redimensionar, tecla 1 a 3 segurada, documentos velhos | leve | Consertados |

## O que ele conferiu

- **Regras do jogo:** nenhuma linha mudou em `src/domain`, `src/data`, salvamento, robô, `architecture.test.ts` e `invariants.test.ts`.
  Tabelas do robô iguais às de antes.
- **Testes antigos adaptados:** nenhum afrouxado sem motivo.
- **Pausa:** não achou jeito de a partida andar com a folha aberta, nem de travar.

## Ficou em aberto

- Dois consertos sem teste automático: a chave repetida das portas e a batida de Enter que fecha a janela sem entrar na porta.
- À noite, a Venda parada (24,1) chama um pouco mais que uma visagem já ferida (22,6). Com a visagem inteira, não.
- Não conferido: placa de vídeo, Firefox, Safari, toque, som, tela cheia e leitor de tela de verdade.
