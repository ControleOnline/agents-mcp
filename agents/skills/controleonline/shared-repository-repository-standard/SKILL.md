---
name: shared-repository-repository-standard
description: Criar ou padronizar um repositório ControleOnline com wiki própria, submódulo docs/wiki, AGENTS.md ponte, README, FUNDING, scrutinizer, LICENSE, .gitignore e workflows no padrão da organização.
---

# Padrão de repositório

## Objetivo

Todo repositório da org `ControleOnline` nasce e permanece no mesmo padrão:
público, open source, com documentação na **wiki do próprio repositório** e
arquivos de projeto compatíveis com os demais.

Use esta skill sempre que:

- criar um repositório novo na org;
- transformar uma pasta/módulo em repositório próprio;
- encontrar repositório fora do padrão (abra task; não corrija fora da task).

Referências boas para copiar estrutura: `api-platform-mcp` (PHP/composer),
`ui-crm` (JS/npm), `api-community` (aplicação PHP com wiki em submódulo).

## Regra de documentação (obrigatória)

- Documentação técnica, funcional e de regras vive **sempre** na wiki do
  próprio repositório: `https://github.com/ControleOnline/<repo>/wiki`.
- A wiki entra no repositório como **submódulo em `docs/wiki`**
  (`https://github.com/ControleOnline/<repo>.wiki.git`, branch `master`).
- Esta regra substitui a orientação antiga "não usar submódulo `docs/wiki`".
- Não crie páginas de documentação soltas no repositório principal. Exceções:
  `README.md` (apresentação curta) e `AGENTS.md` (ponte).
- Toda mudança de documentação é feita na wiki (commit no `<repo>.wiki.git`) e,
  em seguida, o ponteiro do submódulo `docs/wiki` é atualizado na branch da task.

## Checklist do repositório novo

1. Task de origem existe (`task-{id}`) e cita o repositório a criar.
2. Repositório criado na org `ControleOnline`, **público**, branch padrão `master`,
   wiki habilitada, descrição preenchida.
3. Branches `master`, `dev` e `staging` criadas a partir do commit inicial.
4. Wiki inicializada com a página `Home` (o Git da wiki só existe depois da
   primeira página). Home mínima: objetivo, instalação, configuração, links
   para a wiki principal relacionada (`app-community` ou `api-community`).
5. Submódulo `docs/wiki` adicionado (ver comandos abaixo).
6. Arquivos de raiz:
   - `README.md` (template abaixo)
   - `AGENTS.md` ponte (template abaixo)
   - `FUNDING.yml`
   - `.scrutinizer.yml` do tipo do projeto
   - `LICENSE` MIT, titular `Controle Online`
   - `.gitignore` do tipo do projeto (copiar do repo de referência)
   - `composer.json` (`controleonline/<nome>`, `license: MIT`) ou
     `package.json` (`@controleonline/<nome>`, `license: MIT`)
   - `.release/` quando o repositório participar do fluxo de RC
7. `.github/workflows/integration-source-gate.yml` copiado do repo de referência
   (`dev` só aceita `task-<n>`; `staging`/`master` só aceitam `rc/X.Y.Z-rc.N`).
   Pacotes npm: `publish-npm.yml` (OIDC, sem token clássico) como em `ui-crm`.
8. Projeto ativado no Scrutinizer (`scrutinizer-ci.com/g/controleonline/<repo>`).
9. Nenhum segredo, `.env` real, chave ou credencial versionado.
10. Verificação executada e registrada na task (seção "Como verificar").

## Submódulo da wiki

```bash
# depois que a Home existir na wiki
git submodule add -b master https://github.com/ControleOnline/<repo>.wiki.git docs/wiki
git add .gitmodules docs/wiki
git commit -m "docs: wiki como submódulo docs/wiki (#<task>)"
```

`.gitmodules` esperado:

```ini
[submodule "docs/wiki"]
	path = docs/wiki
	url = https://github.com/ControleOnline/<repo>.wiki.git
	branch = master
```

Atualizar a documentação:

```bash
cd docs/wiki && git checkout master && git pull
# editar páginas .md, commit e push na wiki
cd ../.. && git add docs/wiki && git commit -m "docs: atualiza wiki (#<task>)"
```

## Template `AGENTS.md` (ponte)

```markdown
## Ponto de entrada

- A documentação técnica, funcional e de regras deste repositório vive **sempre** na wiki: https://github.com/ControleOnline/<repo>/wiki
- A wiki está versionada aqui como submódulo em `docs/wiki`. Toda documentação nova ou alterada vai para a wiki (nunca para arquivos soltos neste repositório).
- Regras transversais de qualidade: https://github.com/ControleOnline/agents-mcp/blob/master/agents/skills/controleonline/shared-quality-code-quality/SKILL.md
- Padrão de repositório: https://github.com/ControleOnline/agents-mcp/blob/master/agents/skills/controleonline/shared-repository-repository-standard/SKILL.md
- Quando houver detalhe específico de implementação, prefira comentar no código em inglês perto da regra.
- Este arquivo deve ficar curto e servir apenas como ponte para as fontes oficiais.

## Documentação (navegação humana)

| Categoria | Destino |
| --- | --- |
| Home do módulo | https://github.com/ControleOnline/<repo>/wiki |
| Wiki principal relacionada | https://github.com/ControleOnline/<app-community ou api-community>/wiki |
```

## Template `README.md`

```markdown
[![Scrutinizer Code Quality](https://scrutinizer-ci.com/g/controleonline/<repo>/badges/quality-score.png?b=master)](https://scrutinizer-ci.com/g/controleonline/<repo>/?branch=master)

# <Nome do projeto>

<Uma ou duas frases: o que é e para quem.>

## Escopo

- <principais capacidades>

## Instalacao

[Instalacao na wiki](https://github.com/ControleOnline/<repo>/wiki/Instalacao)

### Contact for Developers

<a href="https://chat.whatsapp.com/EjMN2VQ8jnf2J02FYtzitq" target="_blank">
  <img src="https://static.whatsapp.net/rsrc.php/yZ/r/JvsnINJ2CZv.svg" />
</a>

### Top contributors

<a href="https://github.com/ControleOnline/<repo>/graphs/contributors" target="_blank">
  <img src="https://contrib.rocks/image?repo=ControleOnline/<repo>" />
</a>

## Links obrigatorios

- [Documentacao para clientes](http://ajuda.controleonline.com/)
- [Site institucional](http://controleonline.com/)
- [Wiki tecnica](https://github.com/ControleOnline/<repo>/wiki)
```

O README é curto: detalhes vão para a wiki.

## Template `FUNDING.yml`

```yaml
github: [controleonline]
```

## Template `.scrutinizer.yml` — PHP/composer

```yaml
checks:
  php: true

build:
  nodes:
    analysis:
      environment:
        php:
          version: "8.3.0"
      dependencies:
        override:
          - composer self-update --2
          - composer install --no-interaction --no-progress --prefer-dist --no-scripts --no-security-blocking
          - composer require --dev --no-interaction --no-progress --no-scripts squizlabs/php_codesniffer:^3.11
      tests:
        override:
          - command: phpdbg -qrr vendor/bin/phpunit --coverage-clover=coverage.xml
            coverage:
              file: coverage.xml
              format: php-clover
          - command: phpcs-run
            use_website_config: true

filter:
  excluded_paths:
    - "tests/*"
    - "var/*"
    - "vendor/*"
    - "public/vendor/*"
```

## Template `.scrutinizer.yml` — JS/npm

```yaml
checks:
  javascript: true

build:
  nodes:
    analysis:
      environment:
        node: v16
      project_setup:
        override: true
      tests:
        override:
          - js-scrutinizer-run
          - command: npm run test:coverage
            coverage:
              file: coverage/clover.xml
              format: clover

filter:
  excluded_paths:
    - "build/*"
    - "coverage/*"
    - "dist/*"
    - "node_modules/*"
```

Exige script `test:coverage` gerando `coverage/clover.xml` (ex.: `c8 --reporter=clover --report-dir coverage npm test`).

Outras linguagens (Python, Java etc.): use `checks: <linguagem>: true` com
`filter.excluded_paths` equivalente e registre a escolha na task.

## Template `LICENSE`

Licença MIT com `Copyright (c) <ano> Controle Online`.

## Como verificar

```bash
R=<repo>
gh repo view ControleOnline/$R --json visibility,hasWikiEnabled,defaultBranchRef
git ls-remote https://github.com/ControleOnline/$R.wiki.git        # wiki com Home
git ls-remote --heads https://github.com/ControleOnline/$R.git master dev staging
git clone --recurse-submodules https://github.com/ControleOnline/$R.git && cd $R
grep -A3 'submodule "docs/wiki"' .gitmodules                        # path/url/branch
test -f docs/wiki/Home.md
ls README.md AGENTS.md FUNDING.yml .scrutinizer.yml LICENSE .gitignore
grep -q 'chat.whatsapp.com/EjMN2VQ8jnf2J02FYtzitq' README.md
grep -q "github.com/ControleOnline/$R/wiki" README.md AGENTS.md
grep -q "scrutinizer-ci.com/g/controleonline/$R/badges" README.md
grep -q 'github: \[controleonline\]' FUNDING.yml
```

Esperado: `PUBLIC`, wiki habilitada, `master`/`dev`/`staging` presentes, todos os
`grep`/`test` com sucesso. Registre a saída como evidência na task.

## Repositórios existentes fora do padrão

Não corrija de passagem. Abra (ou atualize) a task de padronização listando o que
falta em cada repositório e siga o fluxo normal de branch `task-{id}`.
