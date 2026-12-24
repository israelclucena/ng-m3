/**
 * Test-runner do Storybook — acessibilidade de cada história nos dois temas.
 *
 * Depois de renderizar (e de rodar o `play`), o axe audita a história no tema
 * claro e no escuro. O escuro liga a classe `dark-theme` no <html>, a mesma que
 * o ThemeService usa; os tokens estão em `preview-head.html`. Violação
 * serious/critical em qualquer um dos dois falha a história.
 *
 * Referência: https://storybook.js.org/docs/writing-tests/accessibility-testing#test-runner-axe-integration
 */
import type { TestRunnerConfig } from '@storybook/test-runner';
import { getStoryContext } from '@storybook/test-runner';
import AxeBuilder from '@axe-core/playwright';

type Page = Parameters<NonNullable<TestRunnerConfig['postVisit']>>[0];

async function setTheme(page: Page, dark: boolean): Promise<void> {
  await page.evaluate(async (on) => {
    document.documentElement.classList.toggle('dark-theme', on);
    // A troca de tema dispara transições de cor: medir antes do fim daria um tom
    // intermediário. Só transições; uma animação pausada nunca termina.
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const transitions = document.getAnimations().filter((a) => a instanceof CSSTransition);
    await Promise.allSettled(transitions.map((a) => a.finished));
  }, dark);
}

/** O painel de acessibilidade do Storybook também roda axe na página, e o axe não aceita duas execuções ao mesmo tempo. */
async function analyze(page: Page) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await new AxeBuilder({ page })
        .include('#storybook-root')
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze();
    } catch (error) {
      if (attempt === 20 || !String(error).includes('Axe is already running')) throw error;
      await page.waitForTimeout(100);
    }
  }
}

const config: TestRunnerConfig = {
  async postVisit(page, context) {
    const storyContext = await getStoryContext(page, context);
    if (storyContext.parameters?.['a11y']?.disable) return;

    // Sem a fonte de ícones carregada, o nome do ícone ("star") vira texto e o axe mede o contraste dele.
    await page.evaluate(() => document.fonts.ready.then(() => undefined));

    const problems: string[] = [];
    for (const theme of ['claro', 'escuro'] as const) {
      await setTheme(page, theme === 'escuro');
      const { violations } = await analyze(page);
      for (const v of violations) {
        if (v.impact !== 'critical' && v.impact !== 'serious') continue;
        for (const node of v.nodes) {
          const data = node.any[0]?.data;
          const colors = data?.contrastRatio
            ? ` — ${data.fgColor} sobre ${data.bgColor}, ${data.contrastRatio}:1`
            : '';
          problems.push(`  - [${theme}] ${v.id}: ${node.target.flat().join(' ')}${colors}`);
        }
      }
    }
    await setTheme(page, false);

    if (problems.length > 0) {
      throw new Error(
        `Accessibility violations in "${context.title} / ${context.name}":\n${problems.join('\n')}`,
      );
    }
  },
};

export default config;
