# MiniCity 89 - Backlog

## Objetivo
Evoluir a base atual do jogo para uma experiencia mais proxima de um city builder classico, mantendo o escopo enxuto, 2D, legivel e iteravel.

## Prioridades

### P0 - Jogabilidade Base

#### 1. Loop principal de jogo
- Definir um ciclo de progressao mais claro por tick.
- Balancear crescimento, receita, manutencao e custo de construcao.
- Criar nocoes simples de sucesso e fracasso.
- Evitar que o jogo vire apenas um sandbox sem pressao ou objetivo.
- [x] Aplicar fechamento financeiro semanal.
- [x] Permitir impostos ajustaveis por setor.
- [x] Exibir projecao de entrada e saida por categoria.
- [x] Criar janela dedicada de financas.

#### 2. Demanda R/C/I
- [x] Criar medidores de demanda para zonas residenciais, comerciais e industriais.
- [x] Fazer o crescimento das zonas depender da demanda atual.
- [x] Ajustar emprego, populacao e servicos para influenciar essas demandas.
- [x] Exibir a demanda no dashboard de forma visual.

#### 3. Crescimento condicionado
- [x] Exigir rua, energia e agua para crescimento completo.
- [x] Impedir desenvolvimento de zonas isoladas.
- [x] Definir estagios de crescimento mais previsiveis.
- [x] Diferenciar zona colocada de zona realmente desenvolvida.

#### 4. Novo mapa e controle de tempo
- [x] Adicionar botao de gerar novo mapa.
- [x] Permitir pausar o tempo.
- [x] Permitir velocidade normal, rapida e muito rapida.
- [x] Mostrar claramente o estado atual do relogio do jogo.

#### 4.1. Calendario e relogio do jogo
- [x] Exibir hora atual do jogo.
- [x] Exibir dia, mes e ano.
- [x] Definir a relacao entre ticks e passagem do tempo.
- [x] Permitir que eventos e servicos usem esse calendario como referencia.
- [x] Usar o tempo para dar nocao de evolucao da cidade e sazonalidade futura.

### P1 - Feedback e UX

#### 5. Feedback por tile
- [x] Mostrar tooltip ao passar o mouse sobre um tile.
- [x] Exibir tipo, energia, agua, populacao, emprego e status do terreno.
- [x] Indicar visualmente problemas como falta de servicos ou isolamento.
- [x] Destacar tiles invalidos antes da construcao.

#### 6. Ferramentas de construcao melhores
- [x] Melhorar arraste para criar ruas, linhas e canos.
- [x] Permitir zoneamento em area.
- [x] Permitir demolicao em area.
- [x] Adicionar ferramenta de inspecao.

#### 7. Dashboard mais informativo
- [x] Mostrar series simples por tick para populacao, caixa e emprego.
- [x] Adicionar alertas visuais para baixa energia, baixa agua ou caixa critico.
- [x] Exibir resumo de servicos publicos e gargalos.
- [x] Exibir demanda R/C/I com barras ou mini graficos.

### P2 - Infraestrutura Urbana

#### 8. Sistema de transito
- [x] Fazer zonas dependerem de acesso viario.
- [x] Calcular conectividade basica por ruas.
- [x] Criar uma metrica simples de congestionamento.
- [x] Penalizar crescimento em areas mal conectadas.
- [x] Futuramente considerar veiculos visuais ou fluxo abstrato por tile.

#### 9. Gestao de lixo
- [x] Adicionar geracao de lixo por zonas.
- [x] Criar infraestrutura de coleta e descarte.
- [x] Introduzir pelo menos um equipamento inicial, como aterro sanitario.
- [x] Fazer acumulo de lixo reduzir qualidade de vida e desenvolvimento.
- [x] Exibir cobertura e pressao do sistema de lixo no painel.

#### 10. Expansao da infraestrutura
- [x] Diferenciar capacidade e cobertura de servicos.
- [x] Criar manutencao mais significativa por rede e equipamento.
- [x] Preparar o sistema para futuras infraestruturas especiais.
- [x] Permitir servicos com footprints de tamanhos diferentes por nivel.
- [x] Permitir dois tipos de via: rua e avenida.

### P3 - Servicos Publicos

#### 11. Educacao
- [x] Adicionar escola como equipamento publico.
- [x] Criar raio ou cobertura de atendimento.
- [x] Fazer educacao influenciar qualidade residencial e comercial.
- [x] Permitir niveis e evolucao: Escola Municipal, Escola Estadual e Campus.

#### 12. Saude
- [x] Adicionar posto de saude ou hospital.
- [x] Criar cobertura territorial.
- [x] Fazer saude influenciar estabilidade populacional e produtividade.
- [x] Gerar alertas em areas sem atendimento.
- [x] Permitir evolucao: Posto de Saude, UPA e Hospital.

#### 13. Seguranca
- [x] Adicionar delegacia e cobertura policial.
- [x] Fazer seguranca reduzir risco urbano.
- [x] Relacionar baixa seguranca com queda de valor e desenvolvimento.
- [x] Permitir evolucao: Base Policial, Delegacia e Batalhao.
- [x] Considerar expansao futura para bombeiros como servico separado.

#### 13.1. Limpeza urbana por niveis
- [x] Permitir evolucao de limpeza urbana no mesmo tile.
- [x] Usar termos brasileiros: Ecoponto, Central de Coleta e Aterro Sanitario.
- [x] Escalar capacidade e manutencao por nivel.

### P4 - Simulacao e Profundidade

#### 14. Poluicao
- [x] Industrial gera poluicao.
- [x] Poluicao reduz atratividade residencial.
- [x] Poluicao impacta crescimento e valor do terreno.
- [x] Exibir indicadores de poluicao no dashboard e na inspecao.

#### 15. Valor do terreno
- [x] Criar um indice simples por tile ou regiao.
- [x] Valor subir com servicos e boa infraestrutura.
- [x] Valor cair com poluicao, lixo e inseguranca.
- [x] Usar o indice para modular crescimento e arrecadacao.

#### 16. Regras urbanas mais ricas
- [x] Diferenciar zona colocada, zona ativa e zona degradada.
- [x] Permitir decadencia urbana quando servicos falham.
- [x] Relacionar emprego, moradia e acesso urbano.
- [x] Criar estagios de densidade mais claros para zonas residenciais, comerciais e industriais.

### P5 - Persistencia e Polimento

#### 17. Salvar e carregar
- [x] Salvar estado da cidade.
- [x] Recarregar cidade depois.
- [x] Preservar terreno, redes, servicos e indicadores.

#### 18. Polimento visual
- [x] Refinar identidade visual retro da interface.
- [x] Adicionar animacoes leves em energia, agua e crescimento.
- [x] Melhorar legibilidade de overlays e alertas.
- [x] Criar consistencia visual entre ferramentas, painel e mapa.

#### 19. Som e ambientacao
- [x] Considerar efeitos sonoros de construcao.
- [x] Considerar sons ambientais simples.
- [x] Manter opcional e leve.

## Fases

### Fase 1
- [x] Novo mapa
- [x] Controle de tempo
- [x] Calendario e relogio visivel
- [x] Demanda R/C/I
- [x] Crescimento condicionado a rua, energia e agua

### Fase 2
- [x] Tooltip por tile
- [x] Alertas visuais
- [x] Dashboard com tendencia
- [x] Zoneamento e demolicao em area
- [x] Inspecao dedicada
- [x] Pan do mapa

### Fase 3
- [x] Transito simples
- [x] Gestao de lixo
- [x] Educacao
- [x] Saude
- [x] Seguranca

### Fase 4
- [x] Poluicao
- [x] Valor do terreno
- [x] Decadencia urbana
- [ ] Balanceamento geral

### Fase 5
- [x] Save/load
- [ ] Polimento visual final
- [x] Sons e ambientacao

## Estado Atual
- Mapa procedural com rios e lagos: pronto
- Camadas de zonas, ruas, energia, agua e servicos: pronto
- Dashboard com historico e alertas: pronto
- Ferramenta de inspecao fixa: pronta
- Pan do mapa por arraste: pronto
- Transito com animacao visual: pronto
- Sistema de lixo: pronto
- Sistema de educacao: pronto
- Sistema de saude: pronto
- Sistema de seguranca: pronto
- Servicos por niveis com evolucao no tile: pronto
- Servicos multi-tile por nivel: pronto
- Ruas e avenidas: pronto
- Densidades urbanas por estagio: pronto
- Poluicao: pronta
- Valor do terreno: pronto
- Financas semanais com impostos por setor: pronto
- Bombeiros e incendios: pronto
- Decadencia urbana e abandono: pronto
- Niveis de area urbana: pronto
- Save/load local: pronto
- Som leve opcional: pronto

## Proxima Leva Recomendada
- Balanceamento geral de custos, demandas e servicos
- Camadas tematicas com legenda dinamica
- Eventos urbanos mais variados por calendario
- Refino visual de incendios, abandono e equipamentos especiais

## Requisitos Transversais
- Tudo deve continuar funcionando em grid 2D simples.
- Manter codigo modular por camadas e sistemas.
- Cada novo servico deve ter indicador visual e reflexo no dashboard.
- Cada sistema novo deve afetar diretamente o crescimento urbano.
- Evitar complexidade que esconda a leitura do estado da cidade.

## Backlog Futuro - Niveis De Atendimento Em Tema Brasil

### Educacao
- [x] Escola Municipal
- [x] Escola Estadual
- [x] Campus
- [ ] Adicionar diferencas mais fortes de cobertura, custo e impacto por nivel.

### Saude
- [x] Posto de Saude
- [x] UPA
- [x] Hospital
- [ ] Separar atendimento basico, urgencia e alta complexidade.

### Seguranca
- [x] Base Policial
- [x] Delegacia
- [x] Batalhao
- [ ] Futuramente ligar seguranca a eventos e vandalismo.

### Bombeiros
- [x] Brigada Local
- [x] Posto dos Bombeiros
- [x] Estacao de Bombeiros
- [x] Comando Regional
- [x] Cobertura com risco de incendio e resposta urbana.

### Limpeza Urbana
- [x] Ecoponto
- [x] Central de Coleta
- [x] Aterro Sanitario
- [ ] Futuramente diferenciar coleta, transferencia e destinacao final.

### Niveis De Area
- [x] Criar faixas de bairro por valor do terreno: popular, consolidado, nobre.
- [x] Usar essas faixas para destravar densidade, arrecadacao e pressao por servicos.
- [x] Exibir a classificacao da area na inspecao do tile.
