import type { Config } from '@docusaurus/types'
import type * as Preset from '@docusaurus/preset-classic'


const baseUrl = process.env.DOCS_BASE ?? '/prm/docs/'

const config: Config = {
  title: 'Public Resource Map',
  tagline:
    'A place-centric map of public resources and what is on at them, for Romanian cities — a proof of concept, and honest about being one.',
  url: 'https://gandolh.ro',
  baseUrl,
  trailingSlash: true,
  future: { v4: true },
  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',
  markdown: {
    // .md (the synced corpus) parses as CommonMark, .mdx (hand-authored) as MDX.
    // MDX for everything breaks on corpus prose: a bare `<` or `{` is JSX.
    format: 'detect',
    hooks: { onBrokenMarkdownLinks: 'throw' },
  },
  i18n: { defaultLocale: 'en', locales: ['en'] },
  presets: [
    [
      'classic',
      {
        docs: {
          routeBasePath: '/',
          sidebarPath: './sidebars.ts',
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      } satisfies Preset.Options,
    ],
  ],
  themes: [
    [
      '@easyops-cn/docusaurus-search-local',
      { hashed: true, docsRouteBasePath: '/', indexBlog: false, indexPages: false },
    ],
  ],
  themeConfig: {
    colorMode: { defaultMode: 'light', disableSwitch: false, respectPrefersColorScheme: true },
    navbar: {
      title: 'Public Resource Map',
      items: [
        { href: 'https://github.com/gandolh/public-resource-map', label: 'GitHub', position: 'right' },
      ],
    },
  } satisfies Preset.ThemeConfig,
}

export default config
